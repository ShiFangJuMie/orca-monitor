#!/usr/bin/env python3
"""Read-Only Local Standalone CLI Session Probe for Orca Pixel Studio.

Discovers `agy` (Antigravity), `claude` (Claude Code CLI / Desktop), `codex`, and
`gemini` sessions started directly outside of Orca, enriches them from their
read-only local session manifests/transcripts, and deduplicates against Orca's
managed sessions via:
  1. PPID process-tree ancestry walk (100% excludes anything under Orca.app / orca-provider-exec)
  2. Self-ancestry wrapper collapsing (collapses wrapper + binary + sub-commands into 1 root session)
  3. Native Session / Conversation UUID cross-deduplication against `orca worktree ps`
"""

from __future__ import annotations

from datetime import datetime
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import sqlite3
import subprocess
import threading
import time
from typing import Any
from urllib.parse import unquote, urlparse

HOME_DIR = Path.home()
CLAUDE_DIR = HOME_DIR / ".claude"
CLAUDE_SESSIONS_DIR = CLAUDE_DIR / "sessions"
CLAUDE_PROJECTS_DIR = CLAUDE_DIR / "projects"
AGY_DIR = HOME_DIR / ".gemini" / "antigravity-cli"
AGY_DB_FILE = AGY_DIR / "conversation_summaries.db"
AGY_BRAIN_DIR = AGY_DIR / "brain"
CODEX_SESSIONS_DIR = HOME_DIR / ".codex" / "sessions"

_probe_lock = threading.Lock()
# path_str -> (mtime, size, parsed_dict)
_tail_cache: dict[str, tuple[float, int, dict[str, Any]]] = {}
# session_uuid -> jsonl_path
_claude_jsonl_index: dict[str, Path] = {}
_claude_index_ts: float = 0.0
# file_path_str -> (mtime, session_id, cwd)
_codex_header_cache: dict[str, tuple[float, str, str]] = {}

WRAPPER_BINS = frozenset(
    {
        "env",
        "nohup",
        "nice",
        "caffeinate",
        "arch",
        "sudo",
        "npx",
        "pnpx",
        "bunx",
        "node",
        "bun",
        "deno",
        "disclaimer",
    }
)


def _parse_etime(raw: str) -> int:
    """Parse ps `etime` ([[dd-]hh:]mm:ss) into seconds."""
    s = (raw or "").strip()
    if not s:
        return 0
    days = 0
    if "-" in s:
        d_part, s = s.split("-", 1)
        try:
            days = int(d_part)
        except ValueError:
            days = 0
    parts = s.split(":")
    try:
        nums = [int(x) for x in parts]
    except ValueError:
        return 0
    if len(nums) == 3:
        return days * 86400 + nums[0] * 3600 + nums[1] * 60 + nums[2]
    if len(nums) == 2:
        return days * 86400 + nums[0] * 60 + nums[1]
    return days * 86400 + (nums[0] if nums else 0)


def _parse_iso_ms(val: Any) -> int:
    if isinstance(val, (int, float)):
        return int(val * 1000) if val < 10_000_000_000 else int(val)
    if not isinstance(val, str) or not val.strip():
        return 0
    txt = val.strip()
    if txt.endswith("Z"):
        txt = txt[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(txt)
        return int(dt.timestamp() * 1000)
    except ValueError:
        return 0


def _clean_preview(text: Any, limit: int = 160) -> str:
    if not isinstance(text, str):
        return ""
    # Strip XML-like system tags if present at start
    cleaned = re.sub(r"<system-reminder>.*?</system-reminder>", " ", text, flags=re.S)
    cleaned = re.sub(r"<USER_REQUEST>|</USER_REQUEST>", " ", cleaned)
    cleaned = " ".join(cleaned.strip().split())
    if not cleaned:
        return ""
    return cleaned[:limit] + ("…" if len(cleaned) > limit else "")


def resolve_git_repo_and_branch(cwd_str: str) -> tuple[str, str, str]:
    """Pure read-only `.git/HEAD` inspection (0 subprocesses, 0 git index locks)."""
    if not cwd_str:
        return "cli-session", "", "cli-session"
    if "scratch-workspaces" in cwd_str:
        return "claude-scratch", "", "claude-scratch"

    try:
        cur = Path(cwd_str).resolve()
    except OSError:
        name = Path(cwd_str).name or "cli-session"
        return name, "", name

    leaf_name = cur.name or "workspace"
    for candidate in (cur, *cur.parents):
        git_entry = candidate / ".git"
        try:
            if git_entry.is_dir():
                git_dir = git_entry
                repo_name = candidate.name or leaf_name
            elif git_entry.is_file():
                first = git_entry.read_text(encoding="utf-8", errors="ignore").splitlines()[0]
                if not first.startswith("gitdir:"):
                    continue
                raw_gdir = first.split(":", 1)[1].strip()
                git_dir = (candidate / raw_gdir).resolve()
                repo_name = candidate.name or leaf_name
                commondir_file = git_dir / "commondir"
                if commondir_file.is_file():
                    rel_common = commondir_file.read_text(encoding="utf-8", errors="ignore").strip()
                    common_dir = (git_dir / rel_common).resolve()
                    if common_dir.name == ".git" and common_dir.parent.name:
                        repo_name = common_dir.parent.name
            else:
                continue

            head_file = git_dir / "HEAD"
            branch = ""
            if head_file.is_file():
                head_txt = head_file.read_text(encoding="utf-8", errors="ignore").strip()
                if head_txt.startswith("ref: refs/heads/"):
                    branch = head_txt[len("ref: refs/heads/") :].strip()
                elif head_txt.startswith("ref: "):
                    branch = head_txt.split("/")[-1].strip()
                else:
                    branch = head_txt[:7]
            return repo_name, branch, leaf_name
        except OSError:
            continue

    return leaf_name, "", leaf_name


_LEADING_ENV_RE = re.compile(r"^(?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)+")
_DISCLAIMER_PREFIX_RE = re.compile(
    r"^(?:\S*/)?disclaimer(?:\s+--?[A-Za-z0-9_-]+)*\s+--\s+", re.IGNORECASE
)
_WRAPPER_PREFIX_RE = re.compile(
    r"^(?:\S*/)?(?:env|nohup|nice|caffeinate|arch|sudo|npx|pnpx|bunx|node|bun|deno)\b(?:\s+-\S+)*\s+",
    re.IGNORECASE,
)
_ABS_BIN_RE = re.compile(
    r"^(/.*?(?:/)(claude-code|claude|agy|antigravity-cli|antigravity|codex(?:-[a-z0-9._-]+)?|gemini-cli|gemini))(?:\s+(.*))?$",
    re.IGNORECASE,
)
_BARE_BIN_RE = re.compile(
    r"^(?:(?:\S*/))?(claude-code|claude|agy|antigravity-cli|antigravity|codex(?:-[a-z0-9._-]+)?|gemini-cli|gemini)(?:\s+(.*))?$",
    re.IGNORECASE,
)


def _split_rest(rest_str: str) -> list[str]:
    if not rest_str:
        return []
    try:
        return shlex.split(rest_str)
    except ValueError:
        return rest_str.split()


_SHELL_CMD_RE = re.compile(
    r"^(?:\S*/)?(?:zsh|bash|sh|fish)\s+-(?:[a-z]*c[a-z]*)\b", re.IGNORECASE
)
_SIDECAR_PROC_RE = re.compile(
    r"(?:\bmcp[-_]|mcp-server|modelcontextprotocol|stdio_bridge|cua_node/bin/node_repl|\bcrashpad\b|\bcaffeinate\b|--type=)",
    re.IGNORECASE,
)
_BG_SHELL_ID_RE = re.compile(r"Command running in background with ID:\s*([A-Za-z0-9_-]+)")
_BG_AGENT_ID_RE = re.compile(r"Async agent launched successfully.*?agentId:\s*([A-Za-z0-9_-]+)", re.S)
_TASK_NOTIF_ID_RE = re.compile(r"<task-id>\s*([^<\s]+)\s*</task-id>")
_TASK_NOTIF_STATUS_RE = re.compile(r"<status>\s*([^<\s]+)\s*</status>", re.IGNORECASE)
_EVAL_CMD_RE = re.compile(r"\beval\s+'([^']+)'")


def _extract_bg_proc_hint(args_str: str) -> str:
    """Extract a concise human-readable command hint from a background shell/worker process."""
    if not args_str:
        return ""
    m = _EVAL_CMD_RE.search(args_str)
    if m:
        body = m.group(1).strip()
        parts = [p.strip() for p in body.split("&&") if p.strip()]
        for p in reversed(parts):
            if not p.startswith(("cd ", "ls ", "echo ", "tail ", "head ")):
                return _clean_preview(p, 120)
        return _clean_preview(body, 120)
    return _clean_preview(args_str, 120)


def _detect_cli_engine(args_str: str) -> tuple[str | None, list[str]]:
    low_all = args_str.lower()
    if (
        "--type=" in low_all
        or "crashpad" in low_all
        or "claude helper" in low_all
    ):
        return None, []

    rem = args_str.strip()
    # Skip `disclaimer` launcher wrapper itself so its child `claude` PID (which owns `<pid>.json` & cwd) is selected
    if _DISCLAIMER_PREFIX_RE.match(rem):
        return None, []
    # Skip shell `-c` wrappers (e.g. Claude's `/bin/zsh -c source .../.claude/shell-snapshots/...`);
    # any real CLI binary spawned inside them appears as its own child process.
    if _SHELL_CMD_RE.match(rem):
        return None, []

    # Peel leading ENV=VAL and node/npx/env wrappers
    for _ in range(4):
        prev = rem
        rem = _LEADING_ENV_RE.sub("", rem).strip()
        rem = _WRAPPER_PREFIX_RE.sub("", rem).strip()
        if rem == prev:
            break

    cmd_path = ""
    bin_name = ""
    rest_str = ""

    m_abs = _ABS_BIN_RE.match(rem) if rem.startswith("/") else None
    if m_abs:
        cmd_path = m_abs.group(1)
        bin_name = m_abs.group(2).lower()
        rest_str = m_abs.group(3) or ""
    else:
        m_bare = _BARE_BIN_RE.match(rem)
        if m_bare:
            cmd_path = rem.split(None, 1)[0]
            bin_name = m_bare.group(1).lower()
            rest_str = m_bare.group(2) or ""
        elif "@anthropic-ai/claude-code" in low_all:
            cmd_path = "@anthropic-ai/claude-code"
            bin_name = "claude"
            rest_str = rem.split("claude-code", 1)[-1].strip()
        elif "@openai/codex" in low_all:
            cmd_path = "@openai/codex"
            bin_name = "codex"
            rest_str = rem.split("codex", 1)[-1].strip()
        elif "@google/gemini-cli" in low_all:
            cmd_path = "@google/gemini-cli"
            bin_name = "gemini"
            rest_str = rem.split("gemini-cli", 1)[-1].strip()
        else:
            return None, []

    low_cmd = cmd_path.lower()
    rest = _split_rest(rest_str)
    first_sub = rest[0].lower() if rest else ""

    # 1. Claude Code CLI / Claude Desktop Code session
    if bin_name in ("claude", "claude-code"):
        if "/claude.app/contents/macos/claude" in low_cmd and "claude-code" not in low_cmd:
            return None, []
        if first_sub in (
            "mcp",
            "auth",
            "config",
            "update",
            "doctor",
            "install",
            "migrate-installer",
            "--version",
            "-v",
            "--help",
            "-h",
        ):
            return None, []
        return "claude", rest

    # 2. Antigravity CLI (`agy`)
    if bin_name in ("agy", "antigravity", "antigravity-cli"):
        if "/antigravity.app/contents/" in low_cmd:
            return None, []
        if first_sub in (
            "daemon",
            "server",
            "updater",
            "mcp",
            "mcp-server",
            "login",
            "logout",
            "version",
            "--version",
            "-v",
            "help",
            "--help",
            "-h",
            "doctor",
        ):
            return None, []
        return "antigravity", rest

    # 3. OpenAI Codex CLI (`codex`)
    if bin_name == "codex" or bin_name.startswith("codex-"):
        if first_sub in (
            "login",
            "logout",
            "completion",
            "mcp",
            "mcp-server",
            "--version",
            "-v",
            "--help",
            "-h",
        ):
            return None, []
        return "codex", rest

    # 4. Gemini CLI (`gemini`)
    if bin_name in ("gemini", "gemini-cli"):
        if first_sub in ("mcp", "--version", "-v", "--help", "-h"):
            return None, []
        return "gemini", rest

    return None, []


def _resolve_sys_bin(name: str, fallbacks: tuple[str, ...]) -> str:
    found = shutil.which(name)
    if found:
        return found
    for fb in fallbacks:
        if os.path.isfile(fb) and os.access(fb, os.X_OK):
            return fb
    return name


LSOF_BIN = _resolve_sys_bin("lsof", ("/usr/sbin/lsof", "/usr/bin/lsof"))
PS_BIN = _resolve_sys_bin("ps", ("/bin/ps", "/usr/bin/ps"))


def _batch_resolve_cwds(pids: list[int]) -> dict[int, str]:
    if not pids:
        return {}
    pid_arg = ",".join(str(p) for p in pids)
    try:
        proc = subprocess.run(
            [LSOF_BIN, "-a", "-d", "cwd", "-Fn", "-p", pid_arg],
            capture_output=True,
            text=True,
            timeout=2.5,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return {}

    cwds: dict[int, str] = {}
    cur_pid: int | None = None
    for line in (proc.stdout or "").splitlines():
        if line.startswith("p"):
            try:
                cur_pid = int(line[1:])
            except ValueError:
                cur_pid = None
        elif line.startswith("n") and cur_pid is not None:
            cwds[cur_pid] = line[1:].strip()
    return cwds


def _read_head_and_tail_lines(path: Path, head_bytes: int = 8192, tail_bytes: int = 49152) -> tuple[list[str], list[str]]:
    try:
        size = path.stat().st_size
        with path.open("rb") as fh:
            head_raw = fh.read(min(size, head_bytes))
            if size <= tail_bytes:
                fh.seek(0)
                tail_raw = fh.read()
            else:
                fh.seek(max(0, size - tail_bytes))
                tail_raw = fh.read()
    except OSError:
        return [], []

    head_lines = head_raw.decode("utf-8", errors="ignore").splitlines()
    tail_lines = tail_raw.decode("utf-8", errors="ignore").splitlines()
    if size > tail_bytes and tail_lines:
        # First line in seeked chunk may be mid-line partial
        tail_lines = tail_lines[1:]
    return head_lines, tail_lines


def _refresh_claude_jsonl_index() -> None:
    global _claude_index_ts
    now = time.time()
    if (now - _claude_index_ts) < 5.0 or not CLAUDE_PROJECTS_DIR.is_dir():
        return
    _claude_index_ts = now
    try:
        for proj_dir in CLAUDE_PROJECTS_DIR.iterdir():
            if not proj_dir.is_dir():
                continue
            for jf in proj_dir.glob("*.jsonl"):
                _claude_jsonl_index[jf.stem] = jf
    except OSError:
        pass


def _is_claude_subagent_stopped(sf: Path, st_mtime: float, st_size: int) -> bool:
    """Return True if a Claude subagent JSONL clearly ended (SubagentStop / end_turn)."""
    cache_key = f"substop:{sf}"
    cached = _tail_cache.get(cache_key)
    if cached and cached[0] == st_mtime and cached[1] == st_size:
        return bool(cached[2].get("stopped"))

    _, tail_lines = _read_head_and_tail_lines(sf, head_bytes=0, tail_bytes=8192)
    stopped = False
    for ln in tail_lines:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        tp = obj.get("type")
        if tp == "attachment":
            att = obj.get("attachment")
            if isinstance(att, dict) and (
                att.get("hookEvent") == "SubagentStop" or att.get("hookName") == "SubagentStop"
            ):
                stopped = True
        elif tp == "system":
            if obj.get("stopReason") == "end_turn" or obj.get("subtype") == "turn_duration":
                stopped = True
        elif tp == "assistant":
            msg = obj.get("message") or {}
            stopped = msg.get("stop_reason") == "end_turn"
        elif tp in ("user", "api-request"):
            stopped = False

    _tail_cache[cache_key] = (st_mtime, st_size, {"stopped": stopped})
    return stopped


def _scan_claude_subagents(jf: Path, completed_bg_ids: set[str]) -> list[dict[str, Any]]:
    """Freshly scan `<proj_dir>/<session_id>/subagents/*.jsonl` + `.meta.json` (never stale-cached by main JSONL)."""
    subagents: list[dict[str, Any]] = []
    sub_dir = jf.parent / jf.stem / "subagents"
    if not sub_dir.is_dir():
        return subagents

    now_s = time.time()
    try:
        sub_files = sorted(sub_dir.glob("*.jsonl"), key=lambda p: p.stat().st_mtime, reverse=True)[:8]
    except OSError:
        return subagents

    for sf in sub_files:
        try:
            sst = sf.stat()
        except OSError:
            continue
        age_s = max(0.0, now_s - sst.st_mtime)
        title = sf.stem[:32]
        meta_exists = False
        meta_finished: bool | None = None
        meta_path = sf.with_suffix(".meta.json")
        if meta_path.is_file():
            try:
                mraw = json.loads(meta_path.read_text(encoding="utf-8", errors="ignore"))
                if isinstance(mraw, dict):
                    meta_exists = True
                    if mraw.get("description"):
                        title = _clean_preview(mraw["description"], 80) or title
                    if "finished" in mraw:
                        meta_finished = bool(mraw["finished"])
            except (OSError, json.JSONDecodeError):
                pass

        agent_id = sf.stem[len("agent-") :] if sf.stem.startswith("agent-") else sf.stem
        if meta_finished is True:
            is_act = False
        elif _is_claude_subagent_stopped(sf, sst.st_mtime, sst.st_size):
            is_act = False
        elif meta_exists:
            # `.meta.json` exists and `finished` is not True: allow up to 5 min for long LLM/tool steps
            is_act = age_s <= 300.0 and agent_id not in completed_bg_ids
        else:
            is_act = age_s <= 180.0 and agent_id not in completed_bg_ids

        subagents.append(
            {
                "id": sf.stem,
                "agent": "claude",
                "state": "working" if is_act else "done",
                "rawState": "working" if is_act else "done",
                "title": title,
                "toolName": None,
                "updatedAt": int(sst.st_mtime * 1000),
            }
        )
    return subagents


def _parse_claude_jsonl(jf: Path) -> dict[str, Any]:
    key = str(jf)
    try:
        st = jf.stat()
    except OSError:
        return {}

    cached = _tail_cache.get(key)
    if cached and cached[0] == st.st_mtime and cached[1] == st.st_size:
        base = cached[2]
        return {
            **base,
            "subagents": _scan_claude_subagents(jf, set(base.get("completedBgIds") or ())),
        }

    head_lines, tail_lines = _read_head_and_tail_lines(jf, head_bytes=8192, tail_bytes=131072)
    cwd = ""
    branch = ""
    session_id = jf.stem
    custom_title = ""
    first_prompt = ""
    last_prompt = ""
    last_reply = ""
    last_tool_name: str | None = None
    last_tool_input: str | None = None
    turn_ended = False
    pending_tool = False
    is_sidechain = False
    updated_at_ms = int(st.st_mtime * 1000)
    pending_bg_agents: set[str] = set()
    completed_bg_ids: set[str] = set()

    for ln in head_lines[:15]:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        if obj.get("isSidechain"):
            is_sidechain = True
        if not cwd and isinstance(obj.get("cwd"), str):
            cwd = obj["cwd"]
        if not branch and isinstance(obj.get("gitBranch"), str):
            branch = obj["gitBranch"]
        if obj.get("type") == "custom-title" and obj.get("customTitle"):
            custom_title = _clean_preview(obj["customTitle"], 120)
        if not first_prompt and obj.get("type") == "user":
            msg = obj.get("message") or {}
            content = msg.get("content")
            if isinstance(content, str):
                first_prompt = _clean_preview(content, 140)
            elif isinstance(content, list):
                for part in content:
                    if isinstance(part, dict) and part.get("type") == "text" and part.get("text"):
                        first_prompt = _clean_preview(part["text"], 140)
                        if first_prompt:
                            break

    for ln in tail_lines:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        tp = obj.get("type")
        if obj.get("isSidechain"):
            is_sidechain = True
        if isinstance(obj.get("cwd"), str) and obj["cwd"]:
            cwd = obj["cwd"]
        if isinstance(obj.get("relocatedCwd"), str) and obj["relocatedCwd"]:
            cwd = obj["relocatedCwd"]
        if isinstance(obj.get("gitBranch"), str) and obj["gitBranch"]:
            branch = obj["gitBranch"]
        if isinstance(obj.get("sessionId"), str) and obj["sessionId"]:
            session_id = obj["sessionId"]

        ts_ms = _parse_iso_ms(obj.get("timestamp"))
        if ts_ms > 0:
            updated_at_ms = max(updated_at_ms, ts_ms)

        if tp == "custom-title" and obj.get("customTitle"):
            custom_title = _clean_preview(obj["customTitle"], 120)
        elif tp == "last-prompt" and obj.get("lastPrompt"):
            last_prompt = _clean_preview(obj["lastPrompt"], 160)
        elif tp == "user":
            msg = obj.get("message") or {}
            content = msg.get("content")
            has_tool_result = False
            if isinstance(content, str):
                if "<task-notification>" in content:
                    m_tid = _TASK_NOTIF_ID_RE.search(content)
                    m_st = _TASK_NOTIF_STATUS_RE.search(content)
                    if m_tid and (not m_st or m_st.group(1).lower() in ("completed", "failed", "killed", "stopped")):
                        tid = m_tid.group(1)
                        completed_bg_ids.add(tid)
                        pending_bg_agents.discard(tid)
                cleaned = _clean_preview(content, 160)
                if cleaned:
                    last_prompt = cleaned
            elif isinstance(content, list):
                for part in content:
                    if not isinstance(part, dict):
                        continue
                    if part.get("type") == "tool_result":
                        has_tool_result = True
                        tr_c = part.get("content")
                        tr_texts: list[str] = []
                        if isinstance(tr_c, str):
                            tr_texts.append(tr_c)
                        elif isinstance(tr_c, list):
                            for sub_p in tr_c:
                                if isinstance(sub_p, dict) and isinstance(sub_p.get("text"), str):
                                    tr_texts.append(sub_p["text"])
                        for txt in tr_texts:
                            m_ag = _BG_AGENT_ID_RE.search(txt)
                            if m_ag:
                                aid = m_ag.group(1)
                                pending_bg_agents.add(aid)
                                completed_bg_ids.discard(aid)
                    elif part.get("type") == "text" and part.get("text"):
                        txt = part["text"]
                        if "<task-notification>" in txt:
                            m_tid = _TASK_NOTIF_ID_RE.search(txt)
                            m_st = _TASK_NOTIF_STATUS_RE.search(txt)
                            if m_tid and (not m_st or m_st.group(1).lower() in ("completed", "failed", "killed", "stopped")):
                                tid = m_tid.group(1)
                                completed_bg_ids.add(tid)
                                pending_bg_agents.discard(tid)
                        cleaned = _clean_preview(txt, 160)
                        if cleaned:
                            last_prompt = cleaned
            turn_ended = False
            if has_tool_result:
                pending_tool = False
        elif tp == "api-request":
            turn_ended = False
        elif tp in ("assistant", "api-request-blob"):
            msg = obj.get("message") or {}
            stop_reason = msg.get("stop_reason")
            content = msg.get("content")
            if isinstance(content, list):
                for part in content:
                    if not isinstance(part, dict):
                        continue
                    ptype = part.get("type")
                    if ptype == "text" and part.get("text"):
                        cleaned = _clean_preview(part["text"], 180)
                        if cleaned:
                            last_reply = cleaned
                    elif ptype == "tool_use":
                        last_tool_name = part.get("name")
                        inp = part.get("input")
                        if isinstance(inp, dict):
                            hint = (
                                inp.get("file_path")
                                or inp.get("path")
                                or inp.get("command")
                                or inp.get("pattern")
                                or inp.get("description")
                                or ""
                            )
                            last_tool_input = _clean_preview(str(hint), 120) if hint else ""
                        pending_tool = True
                        turn_ended = False
            if stop_reason == "end_turn":
                turn_ended = True
                pending_tool = False
                last_tool_name = None
                last_tool_input = None
            elif stop_reason == "tool_use":
                turn_ended = False
                pending_tool = True
        elif tp == "system":
            if obj.get("stopReason") == "end_turn" or obj.get("subtype") == "turn_duration":
                turn_ended = True
                pending_tool = False
                last_tool_name = None
                last_tool_input = None

    parsed_base = {
        "sessionId": session_id,
        "cwd": cwd,
        "branch": branch,
        "isSidechain": is_sidechain,
        "title": custom_title or first_prompt or last_prompt,
        "prompt": last_prompt or first_prompt,
        "lastReply": last_reply,
        "toolName": last_tool_name,
        "toolInput": last_tool_input,
        "turnEnded": turn_ended,
        "pendingTool": pending_tool,
        "pendingBgAgents": sorted(pending_bg_agents),
        "completedBgIds": sorted(completed_bg_ids),
        "updatedAt": updated_at_ms,
    }
    _tail_cache[key] = (st.st_mtime, st.st_size, parsed_base)
    return {
        **parsed_base,
        "subagents": _scan_claude_subagents(jf, completed_bg_ids),
    }


def _enrich_claude_proc(
    pid: int,
    cwd: str,
    rest_args: list[str],
    raw_args: str,
    subtree_cpu: float,
    elapsed_sec: int,
    child_cli_procs: list[dict[str, Any]],
    active_bg_procs: list[dict[str, Any]],
    claimed_ids: set[str],
) -> dict[str, Any] | None:
    _refresh_claude_jsonl_index()
    now_ms = int(time.time() * 1000)
    is_oneshot, oneshot_prompt = _extract_oneshot_prompt(rest_args, raw_args)

    manifest: dict[str, Any] = {}
    manifest_file = CLAUDE_SESSIONS_DIR / f"{pid}.json"
    if manifest_file.is_file():
        try:
            raw = json.loads(manifest_file.read_text(encoding="utf-8", errors="ignore"))
            if isinstance(raw, dict):
                manifest = raw
        except (OSError, json.JSONDecodeError):
            pass

    eff_cwd = str(manifest.get("cwd") or cwd or "")
    # Ignore pre-warmed unassigned Claude Desktop spare processes
    if "/.claude/spares/" in eff_cwd and not manifest.get("name"):
        return None

    session_id = str(manifest.get("sessionId") or "")
    if not session_id:
        for i, tok in enumerate(rest_args):
            if tok in ("--resume", "-r", "--session-id") and i + 1 < len(rest_args):
                cand_id = rest_args[i + 1].strip()
                if len(cand_id) >= 8 and not cand_id.startswith("-"):
                    session_id = cand_id
                    break

    if session_id and session_id in claimed_ids:
        return None

    jf: Path | None = _claude_jsonl_index.get(session_id) if session_id else None
    jmeta: dict[str, Any] = {}

    if jf is None and eff_cwd and CLAUDE_PROJECTS_DIR.is_dir():
        # Fallback: scan most recently modified Claude project logs matching eff_cwd
        try:
            recent_dirs = sorted(
                (d for d in CLAUDE_PROJECTS_DIR.iterdir() if d.is_dir()),
                key=lambda d: d.stat().st_mtime,
                reverse=True,
            )[:12]
            candidates: list[tuple[float, Path]] = []
            for d in recent_dirs:
                for f in d.glob("*.jsonl"):
                    if f.stem in claimed_ids:
                        continue
                    candidates.append((f.stat().st_mtime, f))
            candidates.sort(key=lambda x: x[0], reverse=True)
            for _, cand_f in candidates[:16]:
                meta = _parse_claude_jsonl(cand_f)
                if meta.get("isSidechain"):
                    continue
                if meta.get("cwd") == eff_cwd and meta.get("sessionId") not in claimed_ids:
                    jf = cand_f
                    jmeta = meta
                    session_id = meta.get("sessionId") or cand_f.stem
                    break
        except OSError:
            pass
    elif jf is not None:
        jmeta = _parse_claude_jsonl(jf)

    if session_id and session_id in claimed_ids:
        return None

    repo, branch, ws_name = resolve_git_repo_and_branch(eff_cwd)
    if not branch and jmeta.get("branch") and jmeta.get("branch") != "HEAD":
        branch = str(jmeta["branch"])

    m_status = str(manifest.get("status") or "").lower()
    tool_name = jmeta.get("toolName")
    tool_input = jmeta.get("toolInput")
    updated_at = max(
        int(manifest.get("updatedAt") or 0),
        int(manifest.get("statusUpdatedAt") or 0),
        int(jmeta.get("updatedAt") or 0),
    ) or now_ms
    started_at = int(manifest.get("statusUpdatedAt") or manifest.get("startedAt") or (now_ms - elapsed_sec * 1000))

    # Build combined subagents list BEFORE deciding state so active subagents/child workers keep the session working!
    subagents: list[dict[str, Any]] = list(jmeta.get("subagents") or [])
    real_child_workers: list[dict[str, Any]] = []
    for cp in child_cli_procs:
        cp_args = cp.get("args") or ""
        if _SHELL_CMD_RE.match(cp_args.strip()):
            continue
        _, cp_prompt = _extract_oneshot_prompt(cp.get("rest_args") or [], cp_args)
        cp_entry = {
            "id": f"pid-{cp['pid']}",
            "agent": cp["engine"],
            "state": "working",
            "rawState": "working",
            "title": cp_prompt or _extract_bg_proc_hint(cp_args) or f"{cp['engine']} PID {cp['pid']}",
            "toolName": None,
            "updatedAt": now_ms,
        }
        real_child_workers.append(cp_entry)
        subagents.append(cp_entry)

    active_subs = sum(1 for s in subagents if s["state"] in ("working", "waiting"))
    pending_bg_agents = jmeta.get("pendingBgAgents") or []
    has_recent_pending_bg_agent = bool(pending_bg_agents) and (now_ms - updated_at) <= 180_000
    has_active_bg = bool(active_bg_procs) or bool(real_child_workers)
    has_active_work = has_active_bg or active_subs > 0 or has_recent_pending_bg_agent

    # 3-state machine: working / waiting / done(idle at prompt)
    ask_tools = ("askuserquestion", "ask_question", "exitplanmode")
    if m_status == "waiting" or (tool_name and tool_name.lower() in ask_tools and jmeta.get("pendingTool")):
        state = "waiting"
    elif is_oneshot:
        state = "working"
        updated_at = max(updated_at, now_ms - 1000)
    elif has_active_work:
        state = "working"
        updated_at = max(updated_at, now_ms - 1000)
        if not tool_name:
            if active_subs > 0 or has_recent_pending_bg_agent:
                tool_name = "Agent"
                first_act = next((s["title"] for s in subagents if s["state"] == "working" and s.get("title")), "")
                if first_act:
                    tool_input = _clean_preview(first_act, 120)
            elif active_bg_procs:
                tool_name = "Bash"
                tool_input = _extract_bg_proc_hint(active_bg_procs[0].get("args") or "")
    elif m_status == "idle":
        state = "working" if subtree_cpu >= 2.0 else "done"
        if state == "done":
            tool_name = None
            tool_input = None
    elif m_status == "busy":
        # Manifest explicitly reports `busy` (Claude Desktop reports `waiting` when awaiting approval)
        state = "working"
    else:
        age_ms = now_ms - updated_at
        if jmeta.get("turnEnded") and subtree_cpu < 1.5:
            state = "done"
            tool_name = None
            tool_input = None
        elif jmeta.get("pendingTool") and age_ms > 30_000 and subtree_cpu < 0.8:
            state = "waiting"
        elif age_ms <= 90_000 or subtree_cpu >= 1.5:
            state = "working"
        else:
            state = "done"

    title = (
        _clean_preview(manifest.get("name"), 120)
        or jmeta.get("title")
        or oneshot_prompt
        or repo
    )
    if state != "working":
        active_subs = 0

    raw_state = (
        "bg_running"
        if (state == "working" and m_status == "idle" and has_active_work)
        else (m_status or state)
    )
    final_id = session_id or f"cli-claude-{pid}"
    claimed_ids.add(final_id)
    return {
        "id": f"cli-{final_id}",
        "sessionId": session_id or str(pid),
        "nativeId": session_id,
        "source": "cli",
        "engine": "claude",
        "state": state,
        "rawState": raw_state,
        "repo": repo,
        "workspace": ws_name,
        "branch": branch,
        "path": eff_cwd,
        "title": title,
        "prompt": jmeta.get("prompt") or "",
        "lastReply": jmeta.get("lastReply") or "",
        "toolName": tool_name,
        "toolInput": tool_input,
        "stateStartedAt": started_at,
        "updatedAt": updated_at,
        "subagents": subagents,
        "subagentCount": len(subagents),
        "activeSubagentCount": active_subs,
    }


def _parse_agy_transcript_tail(conv_id: str) -> dict[str, Any]:
    tf = AGY_BRAIN_DIR / conv_id / ".system_generated" / "logs" / "transcript.jsonl"
    if not tf.is_file():
        return {}
    key = str(tf)
    try:
        st = tf.stat()
    except OSError:
        return {}
    cached = _tail_cache.get(key)
    if cached and cached[0] == st.st_mtime and cached[1] == st.st_size:
        return cached[2]

    _, tail_lines = _read_head_and_tail_lines(tf, head_bytes=0, tail_bytes=32768)
    tool_name: str | None = None
    tool_input: str | None = None
    last_reply = ""

    for ln in tail_lines[-30:]:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        src = str(obj.get("source") or "").upper()
        typ = str(obj.get("type") or "").upper()
        tcs = obj.get("tool_calls")
        if isinstance(tcs, list) and tcs:
            last_tc = tcs[-1]
            if isinstance(last_tc, dict):
                tool_name = last_tc.get("name") or last_tc.get("tool_name")
                args_raw = last_tc.get("arguments") or last_tc.get("args") or {}
                if isinstance(args_raw, str):
                    try:
                        args_raw = json.loads(args_raw)
                    except json.JSONDecodeError:
                        args_raw = {"raw": args_raw}
                if isinstance(args_raw, dict):
                    hint = (
                        args_raw.get("Path")
                        or args_raw.get("path")
                        or args_raw.get("CommandLine")
                        or args_raw.get("toolSummary")
                        or args_raw.get("query")
                        or ""
                    )
                    hint_str = str(hint).strip().strip('"')
                    tool_input = _clean_preview(hint_str, 120) if hint_str else ""
            if obj.get("thinking") and not obj.get("content"):
                th = _clean_preview(str(obj["thinking"]), 180)
                if th:
                    last_reply = th
        elif src == "MODEL" and typ != "GENERIC":
            if obj.get("content"):
                cleaned = _clean_preview(str(obj["content"]), 180)
                if cleaned:
                    last_reply = cleaned
                    if str(obj.get("status") or "").upper() == "DONE":
                        tool_name = None
                        tool_input = None
            elif obj.get("thinking"):
                th = _clean_preview(str(obj["thinking"]), 180)
                if th:
                    last_reply = th

    parsed = {"toolName": tool_name, "toolInput": tool_input, "lastReply": last_reply}
    _tail_cache[key] = (st.st_mtime, st.st_size, parsed)
    return parsed


_ONESHOT_RAW_RE = re.compile(
    r"(?:^|\s)(?:-p|--prompt|--print)(?:=|\s+)(.+?)"
    r"(?=\s+--(model|mode|sandbox|settings|print-timeout|log-file|conversation|add-dir|dangerously-skip-permissions|output-format|allowedTools|disallowedTools)\b|$)",
    re.S,
)


def _extract_oneshot_prompt(rest_args: list[str], raw_args: str = "") -> tuple[bool, str]:
    """Detect non-interactive one-shot CLI mode (`-p`, `--prompt`, `exec`, `run`) and extract prompt preview."""
    if raw_args:
        m = _ONESHOT_RAW_RE.search(raw_args)
        if m:
            chunk = m.group(1).strip().strip("'\"")
            first_line = re.split(r"\\012|\\n|\n", chunk, maxsplit=1)[0].strip()
            best = first_line if len(first_line) >= 8 else chunk.replace("\\012", " ").replace("\\n", " ")
            return True, _clean_preview(best, 120)
    for i, tok in enumerate(rest_args):
        low = tok.lower()
        if low in ("-p", "--prompt", "--print"):
            val = rest_args[i + 1] if i + 1 < len(rest_args) else ""
            val = val.replace("\\012", " ").replace("\\n", " ")
            return True, _clean_preview(val, 120)
        if low.startswith("--prompt="):
            val = tok.split("=", 1)[1].replace("\\012", " ").replace("\\n", " ")
            return True, _clean_preview(val, 120)
        if i == 0 and low in ("exec", "run"):
            val = " ".join(rest_args[1:6]).replace("\\012", " ")
            return True, _clean_preview(val, 120)
    if " -p " in raw_args or " --prompt " in raw_args:
        return True, ""
    return False, ""


def _enrich_agy_proc(
    pid: int,
    cwd: str,
    rest_args: list[str],
    raw_args: str,
    subtree_cpu: float,
    elapsed_sec: int,
    child_cli_procs: list[dict[str, Any]],
    active_bg_procs: list[dict[str, Any]],
    claimed_ids: set[str],
) -> dict[str, Any] | None:
    now_ms = int(time.time() * 1000)
    repo, branch, ws_name = resolve_git_repo_and_branch(cwd)
    is_oneshot, oneshot_prompt = _extract_oneshot_prompt(rest_args, raw_args)

    conv_id = ""
    title = ""
    preview = ""
    db_status = ""
    not_idle = False
    updated_ms = now_ms
    started_ms = now_ms - elapsed_sec * 1000
    subagents: list[dict[str, Any]] = []

    if AGY_DB_FILE.is_file():
        try:
            con = sqlite3.connect(f"file:{AGY_DB_FILE}?mode=ro", uri=True, timeout=1.0)
            try:
                rows = con.execute(
                    """
                    SELECT conversation_id, title, preview, workspace_uris, status,
                           not_fully_idle, last_modified_time, last_user_input_time
                    FROM conversation_summaries
                    WHERE parent_conversation_id = '' AND killed = 0
                    ORDER BY last_modified_time DESC
                    LIMIT 40
                    """
                ).fetchall()
                for r in rows:
                    cid = str(r[0] or "")
                    if not cid or cid in claimed_ids:
                        continue
                    uris_raw = str(r[3] or "")
                    matched_ws = False
                    if cwd:
                        try:
                            uris = json.loads(uris_raw)
                            if isinstance(uris, list):
                                for u in uris:
                                    p_u = unquote(urlparse(str(u)).path).rstrip("/")
                                    if p_u and (cwd.rstrip("/") == p_u or cwd.startswith(p_u + "/")):
                                        matched_ws = True
                                        break
                        except json.JSONDecodeError:
                            if cwd in uris_raw:
                                matched_ws = True
                    if matched_ws:
                        conv_id = cid
                        title = _clean_preview(r[1], 120)
                        preview = _clean_preview(r[2], 160)
                        db_status = str(r[4] or "").upper()
                        not_idle = bool(r[5])
                        updated_ms = _parse_iso_ms(r[6]) or now_ms
                        started_ms = _parse_iso_ms(r[7]) or started_ms
                        break

                if conv_id:
                    c_rows = con.execute(
                        """
                        SELECT conversation_id, title, status, not_fully_idle, last_modified_time
                        FROM conversation_summaries
                        WHERE parent_conversation_id = ?
                        ORDER BY last_modified_time DESC
                        LIMIT 12
                        """,
                        (conv_id,),
                    ).fetchall()
                    for cr in c_rows:
                        c_st = str(cr[2] or "").upper()
                        c_act = "RUNNING" in c_st or bool(cr[3])
                        subagents.append(
                            {
                                "id": str(cr[0]),
                                "agent": "antigravity",
                                "state": "working" if c_act else "done",
                                "rawState": c_st.lower() or "done",
                                "title": _clean_preview(cr[1], 80) or "Subagent",
                                "toolName": None,
                                "updatedAt": _parse_iso_ms(cr[4]) or updated_ms,
                            }
                        )
            finally:
                con.close()
        except sqlite3.Error:
            pass

    if conv_id and conv_id in claimed_ids:
        return None

    # Include any live spawned child CLI worker processes (e.g. orchestrator `agy -p` spawning worker `agy -p`!)
    real_child_workers = 0
    for cp in child_cli_procs:
        cp_oneshot, cp_prompt = _extract_oneshot_prompt(cp.get("rest_args") or [], cp.get("args") or "")
        if not cp_oneshot or (oneshot_prompt and cp_prompt == oneshot_prompt):
            continue
        real_child_workers += 1
        subagents.append(
            {
                "id": f"pid-{cp['pid']}",
                "agent": cp["engine"],
                "state": "working",
                "rawState": "working",
                "title": cp_prompt or f"Worker PID {cp['pid']}",
                "toolName": None,
                "updatedAt": now_ms,
            }
        )

    tmeta = _parse_agy_transcript_tail(conv_id) if conv_id else {}
    tool_name = tmeta.get("toolName")
    tool_input = tmeta.get("toolInput")

    # One-shot `agy -p` exits immediately upon completion; while the OS process is alive, it IS actively working!
    if "WAIT" in db_status or (tool_name and tool_name.lower() == "ask_question"):
        state = "waiting"
    elif (
        is_oneshot
        or real_child_workers > 0
        or bool(active_bg_procs)
        or "RUNNING" in db_status
        or not_idle
        or subtree_cpu >= 1.5
    ):
        state = "working"
        updated_ms = max(updated_ms, now_ms - 1000)
        if not started_ms:
            started_ms = now_ms - elapsed_sec * 1000
    else:
        state = "done"
        tool_name = None
        tool_input = None

    active_subs = sum(1 for s in subagents if s["state"] in ("working", "waiting")) if state == "working" else 0
    final_id = conv_id or f"cli-agy-{pid}"
    claimed_ids.add(final_id)
    return {
        "id": f"cli-{final_id}",
        "sessionId": conv_id or str(pid),
        "nativeId": conv_id,
        "source": "cli",
        "engine": "antigravity",
        "state": state,
        "rawState": "oneshot_running" if is_oneshot and state == "working" else (db_status.lower() or state),
        "repo": repo,
        "workspace": ws_name,
        "branch": branch,
        "path": cwd,
        "title": title or oneshot_prompt or preview or repo,
        "prompt": oneshot_prompt or preview,
        "lastReply": tmeta.get("lastReply") or "",
        "toolName": tool_name,
        "toolInput": tool_input,
        "stateStartedAt": now_ms - elapsed_sec * 1000 if is_oneshot else started_ms,
        "updatedAt": updated_ms,
        "subagents": subagents,
        "subagentCount": len(subagents),
        "activeSubagentCount": active_subs,
    }


def _parse_codex_jsonl(xf: Path) -> dict[str, Any]:
    key = str(xf)
    try:
        st = xf.stat()
    except OSError:
        return {}
    cached = _tail_cache.get(key)
    if cached and cached[0] == st.st_mtime and cached[1] == st.st_size:
        return cached[2]

    head_lines, tail_lines = _read_head_and_tail_lines(xf)
    session_id = xf.stem
    cwd = ""
    first_prompt = ""
    last_prompt = ""
    last_reply = ""
    tool_name: str | None = None
    tool_input: str | None = None
    task_complete = False
    pending_call = False
    updated_ms = int(st.st_mtime * 1000)

    for ln in head_lines[:8]:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        pl = obj.get("payload") if isinstance(obj.get("payload"), dict) else {}
        if obj.get("type") == "session_meta":
            session_id = str(pl.get("id") or session_id)
            cwd = str(pl.get("cwd") or cwd)
        elif obj.get("type") == "turn_context" and not cwd:
            cwd = str(pl.get("cwd") or "")

    for ln in tail_lines:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        tp = obj.get("type")
        pl = obj.get("payload") if isinstance(obj.get("payload"), dict) else {}
        ptp = pl.get("type")

        if tp == "event_msg" and ptp == "task_started":
            task_complete = False
            ts = _parse_iso_ms(pl.get("started_at"))
            if ts:
                updated_ms = max(updated_ms, ts)
        elif tp == "event_msg" and ptp == "task_complete":
            task_complete = True
            pending_call = False
            tool_name = None
            tool_input = None
            if pl.get("last_agent_message"):
                last_reply = _clean_preview(pl["last_agent_message"], 180)
        elif tp == "response_item" and ptp == "message":
            role = pl.get("role")
            content = pl.get("content") or []
            if isinstance(content, list):
                for c in content:
                    if isinstance(c, dict) and c.get("text"):
                        cleaned = _clean_preview(c["text"], 160)
                        if not cleaned:
                            continue
                        if role == "user":
                            if not first_prompt:
                                first_prompt = cleaned
                            last_prompt = cleaned
                            task_complete = False
                        elif role == "assistant":
                            last_reply = cleaned
        elif tp == "response_item" and ptp == "function_call":
            tool_name = str(pl.get("name") or "shell")
            raw_args = pl.get("arguments") or ""
            if isinstance(raw_args, str):
                try:
                    parsed_a = json.loads(raw_args)
                    if isinstance(parsed_a, dict):
                        cmd_val = parsed_a.get("command") or parsed_a.get("cmd") or parsed_a.get("path") or ""
                        if isinstance(cmd_val, list):
                            cmd_val = " ".join(str(x) for x in cmd_val)
                        tool_input = _clean_preview(str(cmd_val), 120)
                    else:
                        tool_input = _clean_preview(raw_args, 120)
                except json.JSONDecodeError:
                    tool_input = _clean_preview(raw_args, 120)
            pending_call = True
            task_complete = False
        elif tp == "response_item" and ptp == "function_call_output":
            pending_call = False

    parsed = {
        "sessionId": session_id,
        "cwd": cwd,
        "title": first_prompt or last_prompt,
        "prompt": last_prompt or first_prompt,
        "lastReply": last_reply,
        "toolName": tool_name,
        "toolInput": tool_input,
        "taskComplete": task_complete,
        "pendingCall": pending_call,
        "updatedAt": updated_ms,
    }
    _tail_cache[key] = (st.st_mtime, st.st_size, parsed)
    return parsed


def _enrich_codex_proc(
    pid: int,
    cwd: str,
    rest_args: list[str],
    raw_args: str,
    subtree_cpu: float,
    elapsed_sec: int,
    child_cli_procs: list[dict[str, Any]],
    active_bg_procs: list[dict[str, Any]],
    claimed_ids: set[str],
) -> dict[str, Any] | None:
    now_ms = int(time.time() * 1000)
    repo, branch, ws_name = resolve_git_repo_and_branch(cwd)
    is_oneshot, oneshot_prompt = _extract_oneshot_prompt(rest_args, raw_args)
    cmeta: dict[str, Any] = {}

    if CODEX_SESSIONS_DIR.is_dir() and cwd:
        try:
            recent_files = sorted(
                CODEX_SESSIONS_DIR.rglob("*.jsonl"),
                key=lambda f: f.stat().st_mtime,
                reverse=True,
            )[:18]
            for xf in recent_files:
                meta = _parse_codex_jsonl(xf)
                sid = meta.get("sessionId") or xf.stem
                if sid in claimed_ids:
                    continue
                if meta.get("cwd") == cwd:
                    cmeta = meta
                    break
        except OSError:
            pass

    sid = str(cmeta.get("sessionId") or "")
    if sid and sid in claimed_ids:
        return None

    updated_ms = int(cmeta.get("updatedAt") or now_ms)
    age_ms = now_ms - updated_ms
    tool_name = cmeta.get("toolName")
    tool_input = cmeta.get("toolInput")

    has_active_bg = bool(active_bg_procs) or bool(child_cli_procs)
    if is_oneshot or has_active_bg:
        state = "working"
        updated_ms = max(updated_ms, now_ms - 1000)
    elif cmeta.get("taskComplete") and subtree_cpu < 1.5:
        state = "done"
    elif cmeta.get("pendingCall") and age_ms > 30_000 and subtree_cpu < 0.8:
        state = "waiting"
    elif age_ms <= 90_000 or subtree_cpu >= 1.5:
        state = "working"
    else:
        state = "done"

    final_id = sid or f"cli-codex-{pid}"
    claimed_ids.add(final_id)
    return {
        "id": f"cli-{final_id}",
        "sessionId": sid or str(pid),
        "nativeId": sid,
        "source": "cli",
        "engine": "codex",
        "state": state,
        "rawState": "oneshot_running" if is_oneshot else state,
        "repo": repo,
        "workspace": ws_name,
        "branch": branch,
        "path": cwd,
        "title": cmeta.get("title") or oneshot_prompt or repo,
        "prompt": cmeta.get("prompt") or oneshot_prompt or "",
        "lastReply": cmeta.get("lastReply") or "",
        "toolName": tool_name if state != "done" else None,
        "toolInput": tool_input if state != "done" else None,
        "stateStartedAt": now_ms - elapsed_sec * 1000,
        "updatedAt": updated_ms,
        "subagents": [],
        "subagentCount": 0,
        "activeSubagentCount": 0,
    }


def _enrich_generic_proc(
    engine: str,
    pid: int,
    cwd: str,
    rest_args: list[str],
    raw_args: str,
    subtree_cpu: float,
    elapsed_sec: int,
    claimed_ids: set[str],
) -> dict[str, Any]:
    now_ms = int(time.time() * 1000)
    repo, branch, ws_name = resolve_git_repo_and_branch(cwd)
    is_oneshot, prompt_arg = _extract_oneshot_prompt(rest_args, raw_args)
    state = "working" if (is_oneshot or subtree_cpu >= 1.5 or elapsed_sec <= 20) else "done"
    final_id = f"cli-{engine}-{pid}"
    claimed_ids.add(final_id)
    return {
        "id": final_id,
        "sessionId": str(pid),
        "nativeId": "",
        "source": "cli",
        "engine": engine,
        "state": state,
        "rawState": "oneshot_running" if is_oneshot else state,
        "repo": repo,
        "workspace": ws_name,
        "branch": branch,
        "path": cwd,
        "title": prompt_arg or f"{repo} (CLI)",
        "prompt": prompt_arg,
        "lastReply": "",
        "toolName": None,
        "toolInput": None,
        "stateStartedAt": now_ms - elapsed_sec * 1000,
        "updatedAt": now_ms,
        "subagents": [],
        "subagentCount": 0,
        "activeSubagentCount": 0,
    }


def discover_standalone_cli_raw() -> list[dict[str, Any]]:
    """Run process-tree scan + 3-layer Orca/wrapper deduplication + batch CWD lookup."""
    try:
        proc = subprocess.run(
            [PS_BIN, "-axo", "pid=,ppid=,%cpu=,etime=,tty=,args="],
            capture_output=True,
            text=True,
            timeout=3.0,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return []

    procs: dict[int, dict[str, Any]] = {}
    children_map: dict[int, list[int]] = {}

    for line in (proc.stdout or "").splitlines():
        parts = line.strip().split(None, 5)
        if len(parts) < 6:
            continue
        try:
            pid = int(parts[0])
            ppid = int(parts[1])
            cpu = float(parts[2])
        except ValueError:
            continue
        elapsed_sec = _parse_etime(parts[3])
        tty = parts[4]
        args_str = parts[5]
        procs[pid] = {
            "pid": pid,
            "ppid": ppid,
            "cpu": cpu,
            "elapsed_sec": elapsed_sec,
            "tty": tty,
            "args": args_str,
        }
        children_map.setdefault(ppid, []).append(pid)

    def has_orca_ancestor(start_pid: int) -> bool:
        visited: set[int] = set()
        cur = start_pid
        while cur in procs and cur not in visited:
            visited.add(cur)
            low_a = procs[cur]["args"].lower()
            if (
                "/orca.app/" in low_a
                or "orca-provider-exec" in low_a
                or "orca-daemon" in low_a
                or "orca-pty" in low_a
                or "/bin/orca " in low_a
            ):
                return True
            cur = procs[cur]["ppid"]
        return False

    def calc_subtree_cpu(root_pid: int) -> float:
        total = 0.0
        stack = [root_pid]
        seen: set[int] = set()
        while stack:
            cur = stack.pop()
            if cur in seen or cur not in procs:
                continue
            seen.add(cur)
            total += procs[cur]["cpu"]
            stack.extend(children_map.get(cur, ()))
        return total

    def collect_active_bg_procs(root_pid: int) -> list[dict[str, Any]]:
        """Collect active tool/background shell commands running under `root_pid` (excluding idle MCP/sidecar daemons)."""
        bg: list[dict[str, Any]] = []
        stack = list(children_map.get(root_pid, ()))
        seen: set[int] = set()
        while stack:
            cur = stack.pop()
            if cur in seen or cur not in procs:
                continue
            seen.add(cur)
            pinfo = procs[cur]
            pargs = pinfo["args"].strip()
            if _SHELL_CMD_RE.match(pargs) and not _SIDECAR_PROC_RE.search(pargs):
                bg.append(
                    {
                        "pid": cur,
                        "cpu": pinfo["cpu"],
                        "elapsed_sec": pinfo["elapsed_sec"],
                        "args": pargs,
                    }
                )
            stack.extend(children_map.get(cur, ()))
        return bg

    # Layer 1: Filter out all Orca-spawned processes
    candidates: dict[int, tuple[str, list[str]]] = {}
    for pid, info in procs.items():
        if has_orca_ancestor(pid):
            continue
        eng, rest = _detect_cli_engine(info["args"])
        if eng:
            candidates[pid] = (eng, rest)

    if not candidates:
        return []

    # Layer 2: Collapse wrapper/child CLI processes whose ancestor is already a candidate
    root_pids: list[int] = []
    child_procs_by_root: dict[int, list[dict[str, Any]]] = {}
    for pid in sorted(candidates.keys()):
        cur = procs[pid]["ppid"]
        visited: set[int] = set()
        root_cand: int | None = None
        while cur in procs and cur not in visited:
            visited.add(cur)
            if cur in candidates:
                root_cand = cur
            cur = procs[cur]["ppid"]
        if root_cand is None:
            root_pids.append(pid)
        else:
            c_eng, c_rest = candidates[pid]
            child_procs_by_root.setdefault(root_cand, []).append(
                {
                    "pid": pid,
                    "engine": c_eng,
                    "rest_args": c_rest,
                    "args": procs[pid]["args"],
                }
            )

    cwds = _batch_resolve_cwds(root_pids)
    results: list[dict[str, Any]] = []
    for pid in root_pids:
        eng, rest = candidates[pid]
        info = procs[pid]
        results.append(
            {
                "pid": pid,
                "engine": eng,
                "rest_args": rest,
                "args": info["args"],
                "cwd": cwds.get(pid, ""),
                "tty": info["tty"],
                "elapsed_sec": info["elapsed_sec"],
                "subtree_cpu": round(calc_subtree_cpu(pid), 2),
                "child_cli_procs": child_procs_by_root.get(pid, []),
                "active_bg_procs": collect_active_bg_procs(pid),
            }
        )
    return results


def build_standalone_cli_tasks(
    raw_procs: list[dict[str, Any]],
    orca_claimed_ids: set[str],
    classify_pose_fn: Any,
) -> list[dict[str, Any]]:
    """Enrich standalone CLI processes and cross-deduplicate against Orca session IDs."""
    if not raw_procs:
        return []

    with _probe_lock:
        claimed = set(orca_claimed_ids)
        tasks: list[dict[str, Any]] = []

        # Process active / higher-CPU / newer processes first so active sessions claim shared cwd logs first
        ordered = sorted(
            raw_procs,
            key=lambda p: (
                bool(p.get("active_bg_procs") or p.get("child_cli_procs")) or p["subtree_cpu"] >= 1.0,
                -p["elapsed_sec"],
            ),
            reverse=True,
        )

        for item in ordered:
            eng = item["engine"]
            pid = item["pid"]
            cwd = item["cwd"]
            rest = item["rest_args"]
            raw_args = item.get("args") or ""
            cpu = item["subtree_cpu"]
            elapsed = item["elapsed_sec"]
            child_procs = item.get("child_cli_procs") or []
            bg_procs = item.get("active_bg_procs") or []

            enriched: dict[str, Any] | None
            if eng == "claude":
                enriched = _enrich_claude_proc(pid, cwd, rest, raw_args, cpu, elapsed, child_procs, bg_procs, claimed)
            elif eng == "antigravity":
                enriched = _enrich_agy_proc(pid, cwd, rest, raw_args, cpu, elapsed, child_procs, bg_procs, claimed)
            elif eng == "codex":
                enriched = _enrich_codex_proc(pid, cwd, rest, raw_args, cpu, elapsed, child_procs, bg_procs, claimed)
            else:
                enriched = _enrich_generic_proc(eng, pid, cwd, rest, raw_args, cpu, elapsed, claimed)

            if not enriched:
                continue

            pose = classify_pose_fn(
                enriched["state"],
                enriched.get("toolName"),
                enriched.get("activeSubagentCount", 0),
            )
            tasks.append(
                {
                    "id": enriched["id"],
                    "sessionId": enriched["sessionId"],
                    "nativeId": enriched.get("nativeId") or "",
                    "source": "cli",
                    "tty": item["tty"] if item["tty"] != "??" else "",
                    "engine": enriched["engine"],
                    "state": enriched["state"],
                    "rawState": enriched["rawState"],
                    "pose": pose,
                    "repo": enriched["repo"],
                    "workspace": enriched["workspace"],
                    "workspaceKind": "cli",
                    "branch": enriched["branch"],
                    "path": enriched["path"],
                    "title": enriched["title"],
                    "prompt": enriched["prompt"],
                    "lastReply": enriched["lastReply"],
                    "toolName": enriched["toolName"],
                    "toolInput": enriched["toolInput"],
                    "toolLatched": False,
                    "linkBadge": {"label": "CLI", "url": ""},
                    "interrupted": False,
                    "unread": False,
                    "stateStartedAt": enriched["stateStartedAt"],
                    "updatedAt": enriched["updatedAt"],
                    "subagentObservation": "local_probe",
                    "subagents": enriched["subagents"],
                    "subagentCount": enriched["subagentCount"],
                    "activeSubagentCount": enriched["activeSubagentCount"],
                    "hasSubagents": enriched["subagentCount"] > 0,
                }
            )

        return tasks


if __name__ == "__main__":
    sample_raw = discover_standalone_cli_raw()
    sample_tasks = build_standalone_cli_tasks(sample_raw, set(), lambda s, t, sub: s)
    print(f"Discovered {len(sample_tasks)} standalone CLI session(s):")
    for tk in sample_tasks:
        print(
            f"  [{tk['engine']}] state={tk['state']} repo={tk['repo']} branch={tk['branch']} "
            f"tool={tk['toolName']} title={tk['title']}"
        )
