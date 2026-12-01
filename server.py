#!/usr/bin/env python3
"""Orca Task & Rate-Limit Studio Monitor (On-Demand, Read-Only).

Serves the 16-Bit Pixel Studio + Classic Kanban dual-view monitor for this Mac mini's Orca instance:
- Zero background polling: only queries `orca` CLI when a client actually
  requests `/api/status`, with a short coalesce cache to avoid duplicate work.
- 100% read-only: invokes `orca worktree ps --json` and `orca account list --json`.
- ETag + Gzip support for static sprite bundles and JSON snapshots to keep LAN & browser overhead tiny.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import mimetypes
import os
import shutil
import socket
import subprocess
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

from cli_probe import build_standalone_cli_tasks, discover_standalone_cli_raw

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = (BASE_DIR / "static").resolve()
SETTINGS_FILE = Path(os.environ.get("ORCA_MONITOR_SETTINGS", str(BASE_DIR / "settings.json")))


def resolve_orca_bin() -> str:
    env_bin = os.environ.get("ORCA_BIN", "").strip()
    if env_bin:
        return env_bin
    which_bin = shutil.which("orca")
    if which_bin:
        return which_bin
    candidates = (
        Path("/Applications/Orca.app/Contents/Resources/bin/orca"),
        Path.home() / "Applications/Orca.app/Contents/Resources/bin/orca",
        Path("/usr/local/bin/orca"),
    )
    for cand in candidates:
        if cand.is_file() and os.access(cand, os.X_OK):
            return str(cand)
    return "orca"


ORCA_BIN = resolve_orca_bin()
PORT = int(os.environ.get("ORCA_MONITOR_PORT", "8742"))
BIND_HOST = os.environ.get("ORCA_MONITOR_HOST", "0.0.0.0")
CACHE_TTL_SECONDS = float(os.environ.get("ORCA_MONITOR_CACHE_TTL", "2.0"))
TOOL_LATCH_SECONDS = 25.0
CLI_TIMEOUT_SECONDS = 15

DEFAULT_SETTINGS: dict[str, Any] = {
    "maxConcurrentPerEngine": 5,
    "refreshIntervalSec": 5,
    "showDone": True,
    "doneLimit": 12,
    "showUnavailableQuotas": False,
    "includeStandaloneCli": True,
}

_settings_lock = threading.Lock()
_cache_lock = threading.Lock()
_cache_data: dict[str, Any] | None = None
_cache_ts: float = 0.0
_tool_latch: dict[str, dict[str, Any]] = {}
_static_etag_cache: dict[str, tuple[float, str, bytes, bytes]] = {}
_executor = ThreadPoolExecutor(max_workers=3)

READ_TOOLS = frozenset(
    {
        "read_file",
        "read",
        "grep",
        "glob",
        "search_web",
        "webfetch",
        "websearch",
        "list_resources",
        "read_resource",
        "view_file",
        "find_by_name",
        "grep_search",
    }
)
CODE_TOOLS = frozenset(
    {
        "edit_file",
        "write_file",
        "edit",
        "write",
        "multiedit",
        "notebookedit",
        "replace_file_content",
        "multi_replace_file_content",
    }
)
CMD_TOOLS = frozenset(
    {
        "run_command",
        "execute",
        "bash",
        "manage_task",
    }
)
ORCH_TOOLS = frozenset(
    {
        "invoke_subagent",
        "define_subagent",
        "manage_subagents",
        "task",
        "agent",
        "run_workflow",
        "swarm",
        "send_message",
    }
)


def get_lan_ip() -> str:
    for iface in ("en0", "en1"):
        try:
            proc = subprocess.run(
                ["/usr/sbin/ipconfig", "getifaddr", iface],
                capture_output=True,
                text=True,
                timeout=2,
                check=False,
            )
            ip = (proc.stdout or "").strip()
            if ip and not ip.startswith("198.18.") and not ip.startswith("127."):
                return ip
        except OSError:
            pass
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.0.2.1", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def load_settings() -> dict[str, Any]:
    with _settings_lock:
        merged = dict(DEFAULT_SETTINGS)
        if SETTINGS_FILE.exists():
            try:
                raw = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    merged.update(raw)
            except (OSError, json.JSONDecodeError):
                pass
        return sanitize_settings(merged)


def sanitize_settings(data: dict[str, Any]) -> dict[str, Any]:
    def clamp_int(val: Any, default: int, lo: int, hi: int) -> int:
        try:
            n = int(val)
        except (TypeError, ValueError):
            return default
        return max(lo, min(hi, n))

    return {
        "maxConcurrentPerEngine": clamp_int(
            data.get("maxConcurrentPerEngine"), DEFAULT_SETTINGS["maxConcurrentPerEngine"], 1, 50
        ),
        "refreshIntervalSec": clamp_int(
            data.get("refreshIntervalSec"), DEFAULT_SETTINGS["refreshIntervalSec"], 0, 120
        ),
        "showDone": bool(data.get("showDone", DEFAULT_SETTINGS["showDone"])),
        "doneLimit": clamp_int(data.get("doneLimit"), DEFAULT_SETTINGS["doneLimit"], 0, 200),
        "showUnavailableQuotas": bool(
            data.get("showUnavailableQuotas", DEFAULT_SETTINGS["showUnavailableQuotas"])
        ),
        "includeStandaloneCli": bool(
            data.get("includeStandaloneCli", DEFAULT_SETTINGS["includeStandaloneCli"])
        ),
    }


def save_settings(patch: dict[str, Any]) -> dict[str, Any]:
    with _settings_lock:
        current = dict(DEFAULT_SETTINGS)
        if SETTINGS_FILE.exists():
            try:
                raw = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    current.update(raw)
            except (OSError, json.JSONDecodeError):
                pass
        current.update(patch)
        cleaned = sanitize_settings(current)
        tmp = SETTINGS_FILE.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(cleaned, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        tmp.replace(SETTINGS_FILE)
        return cleaned


def run_orca_json(args: list[str]) -> tuple[dict[str, Any] | None, str | None]:
    try:
        proc = subprocess.run(
            [ORCA_BIN, *args],
            capture_output=True,
            text=True,
            timeout=CLI_TIMEOUT_SECONDS,
            check=False,
        )
    except subprocess.TimeoutExpired:
        return None, f"orca {' '.join(args[:2])} timed out"
    except OSError as exc:
        return None, f"failed to run orca: {exc}"

    stdout = (proc.stdout or "").strip()
    if not stdout:
        err = (proc.stderr or "").strip() or f"exit code {proc.returncode}"
        return None, err

    try:
        parsed = json.loads(stdout)
    except json.JSONDecodeError as exc:
        return None, f"invalid JSON from orca: {exc}"

    if not parsed.get("ok", True):
        err_obj = parsed.get("error") or {}
        return None, err_obj.get("message") or str(err_obj)

    return parsed.get("result") or {}, None


def normalize_engine(raw: str | None) -> str:
    val = (raw or "unknown").strip().lower()
    if val in ("antigravity", "agy"):
        return "antigravity"
    if val in ("claude", "claude-code", "claude code"):
        return "claude"
    if val in ("codex", "openai-codex", "openai codex"):
        return "codex"
    if val in ("gemini", "gemini-cli", "gemini cli"):
        return "gemini"
    return val or "unknown"


def normalize_state(raw: str | None) -> str:
    val = (raw or "done").strip().lower()
    if val in ("waiting", "blocked", "needs_input", "needs-input", "approval"):
        return "waiting"
    if val in ("working", "running", "active", "in_progress"):
        return "working"
    return "done"


def clean_branch(branch: str | None) -> str:
    if not branch:
        return ""
    for prefix in ("refs/heads/", "refs/remotes/"):
        if branch.startswith(prefix):
            return branch[len(prefix) :]
    return branch


def pick_title(agent: dict[str, Any], wt: dict[str, Any]) -> str:
    for key in ("taskTitle", "displayName", "conversationName", "prompt"):
        val = agent.get(key)
        if isinstance(val, str) and val.strip():
            text = " ".join(val.strip().split())
            return text[:140] + ("…" if len(text) > 140 else "")
    return wt.get("displayName") or wt.get("repo") or wt.get("name") or "未命名会话"


def extract_link_badge(wt: dict[str, Any]) -> dict[str, str] | None:
    for field, prefix in (
        ("linkedPR", "PR"),
        ("linkedGitLabMR", "MR"),
        ("linkedLinearIssue", "Issue"),
        ("linkedIssue", "Issue"),
        ("linkedGitLabIssue", "Issue"),
    ):
        val = wt.get(field)
        if not val:
            continue
        if isinstance(val, dict):
            num = val.get("number") or val.get("key") or val.get("id") or ""
            url = val.get("url") or val.get("webUrl") or ""
            label = f"{prefix} #{num}" if str(num).isdigit() else (str(num) or prefix)
            return {"label": label[:24], "url": str(url) if str(url).startswith("http") else ""}
        if isinstance(val, (int, str)):
            s = str(val).strip()
            if s.startswith("http"):
                tail = s.rstrip("/").split("/")[-1]
                label = f"{prefix} #{tail}" if tail.isdigit() else prefix
                return {"label": label[:24], "url": s}
            return {"label": f"{prefix} #{s}" if s.isdigit() else s[:24], "url": ""}

    items = wt.get("linkedItems")
    if isinstance(items, list) and items:
        first = items[0]
        if isinstance(first, dict):
            key = first.get("key") or first.get("number") or first.get("title") or "Link"
            url = first.get("url") or ""
            return {"label": str(key)[:24], "url": str(url) if str(url).startswith("http") else ""}
    return None


def classify_pose(state: str, effective_tool: str | None, active_subagents: int) -> str:
    if state == "waiting":
        return "wait"
    if state == "done":
        return "relax"
    if active_subagents > 0:
        return "orchestrate"
    if not effective_tool:
        return "work"
    t = effective_tool.strip().lower()
    if t in ORCH_TOOLS:
        return "orchestrate"
    if t in READ_TOOLS:
        return "read"
    if t in CMD_TOOLS:
        return "command"
    if t in CODE_TOOLS:
        return "code"
    return "work"


def parse_subagent_item(child: dict[str, Any]) -> dict[str, Any]:
    state = normalize_state(child.get("state"))
    title = (
        child.get("taskTitle")
        or child.get("displayName")
        or child.get("role")
        or child.get("conversationName")
        or child.get("name")
        or child.get("prompt")
        or "子 Agent"
    )
    if isinstance(title, str):
        title = " ".join(title.strip().split())[:100]
    return {
        "id": child.get("orcaSessionId") or child.get("paneKey") or child.get("id") or "",
        "agent": normalize_engine(child.get("agentType") or child.get("agent")),
        "state": state,
        "rawState": child.get("state") or state,
        "title": title,
        "toolName": child.get("toolName"),
        "updatedAt": child.get("updatedAt") or child.get("stateStartedAt") or 0,
    }


def extract_tasks(ps_result: dict[str, Any]) -> list[dict[str, Any]]:
    now = time.time()
    # Prune old tool latch records (>5 min)
    stale_keys = [k for k, v in _tool_latch.items() if now - v.get("seenAt", 0) > 300.0]
    for k in stale_keys:
        _tool_latch.pop(k, None)

    worktrees = ps_result.get("worktrees") or []
    raw_entries: list[tuple[dict[str, Any], dict[str, Any]]] = []
    for wt in worktrees:
        for ag in wt.get("agents") or []:
            if isinstance(ag, dict):
                raw_entries.append((wt, ag))

    pane_keys = {ag.get("paneKey") for _, ag in raw_entries if ag.get("paneKey")}
    children_by_parent: dict[str, list[dict[str, Any]]] = {}
    top_entries: list[tuple[dict[str, Any], dict[str, Any]]] = []

    for wt, ag in raw_entries:
        parent_key = ag.get("parentPaneKey")
        if parent_key and parent_key in pane_keys:
            children_by_parent.setdefault(parent_key, []).append(parse_subagent_item(ag))
        else:
            top_entries.append((wt, ag))

    tasks: list[dict[str, Any]] = []
    for wt, ag in top_entries:
        pane_key = ag.get("paneKey") or ""
        inline_children = [
            parse_subagent_item(c) for c in (ag.get("children") or []) if isinstance(c, dict)
        ]
        linked_children = children_by_parent.get(pane_key, [])

        subagents: list[dict[str, Any]] = []
        seen_sub_ids: set[str] = set()
        for sub in [*inline_children, *linked_children]:
            sid = sub["id"]
            if sid and sid in seen_sub_ids:
                continue
            if sid:
                seen_sub_ids.add(sid)
            subagents.append(sub)

        active_subagents = sum(1 for s in subagents if s["state"] in ("working", "waiting"))
        state = normalize_state(ag.get("state"))
        raw_state = (ag.get("state") or state).lower()
        engine = normalize_engine(ag.get("agentType") or ag.get("agent"))

        repo = wt.get("repo") or wt.get("displayName") or wt.get("name") or "Workspace"
        branch = clean_branch(wt.get("branch"))
        ws_name = wt.get("displayName") or wt.get("name") or branch or repo
        task_id = ag.get("orcaSessionId") or pane_key or f"{repo}-{len(tasks)}"

        prompt_raw = ag.get("prompt")
        prompt_preview = (
            " ".join(prompt_raw.strip().split())[:200]
            if isinstance(prompt_raw, str) and prompt_raw.strip()
            else ""
        )
        reply_raw = ag.get("lastAssistantMessage")
        reply_preview = (
            " ".join(reply_raw.strip().split())[:220]
            if isinstance(reply_raw, str) and reply_raw.strip()
            else ""
        )
        tool_input = ag.get("toolInput")
        if isinstance(tool_input, str):
            tool_input = " ".join(tool_input.strip().split())[:140]
        elif tool_input is not None:
            tool_input = json.dumps(tool_input, ensure_ascii=False)[:140]

        live_tool = ag.get("toolName")
        effective_tool = live_tool
        effective_input = tool_input
        tool_latched = False

        if state == "working":
            if live_tool:
                _tool_latch[task_id] = {
                    "toolName": live_tool,
                    "toolInput": tool_input,
                    "seenAt": now,
                }
            else:
                prev = _tool_latch.get(task_id)
                if prev and (now - prev["seenAt"]) <= TOOL_LATCH_SECONDS:
                    effective_tool = prev["toolName"]
                    effective_input = prev["toolInput"]
                    tool_latched = True
        else:
            _tool_latch.pop(task_id, None)

        link_badge = extract_link_badge(wt)
        pose = classify_pose(state, effective_tool, active_subagents)

        native_id = pane_key.split(":")[-1] if ":" in pane_key else ""
        tasks.append(
            {
                "id": task_id,
                "sessionId": ag.get("orcaSessionId") or "",
                "nativeId": native_id,
                "source": "orca",
                "engine": engine,
                "state": state,
                "rawState": raw_state,
                "pose": pose,
                "repo": repo,
                "workspace": ws_name,
                "workspaceKind": wt.get("workspaceKind") or "git",
                "branch": branch,
                "path": wt.get("path") or "",
                "title": pick_title(ag, wt),
                "prompt": prompt_preview,
                "lastReply": reply_preview,
                "toolName": effective_tool,
                "toolInput": effective_input,
                "toolLatched": tool_latched,
                "linkBadge": link_badge,
                "interrupted": bool(ag.get("interrupted", False)),
                "unread": bool(wt.get("unread", False)),
                "stateStartedAt": ag.get("stateStartedAt") or ag.get("updatedAt") or 0,
                "updatedAt": ag.get("updatedAt") or ag.get("stateStartedAt") or 0,
                "subagentObservation": ag.get("subagentObservation") or "unknown",
                "subagents": subagents,
                "subagentCount": len(subagents),
                "activeSubagentCount": active_subagents,
                "hasSubagents": len(subagents) > 0,
            }
        )

    return tasks


PROVIDER_META: dict[str, dict[str, str]] = {
    "claude": {"label": "CC", "engine": "claude"},
    "antigravity": {"label": "Antigravity", "engine": "antigravity"},
    "codex": {"label": "Codex", "engine": "codex"},
    "gemini": {"label": "Gemini CLI", "engine": "gemini"},
    "cursor": {"label": "Cursor", "engine": "cursor"},
    "kimi": {"label": "Kimi Code", "engine": "kimi"},
    "opencodeGo": {"label": "OpenCode Go", "engine": "opencode"},
    "minimax": {"label": "MiniMax", "engine": "minimax"},
    "grok": {"label": "Grok", "engine": "grok"},
    "zcode": {"label": "ZCode", "engine": "zcode"},
    "muse": {"label": "Muse", "engine": "muse"},
}

PRIMARY_PROVIDERS = ("antigravity", "claude", "codex", "gemini")


def extract_quotas(acct_result: dict[str, Any], active_engines: set[str]) -> list[dict[str, Any]]:
    rate_limits = acct_result.get("rateLimits") or {}
    quotas: list[dict[str, Any]] = []

    ordered_keys = list(PRIMARY_PROVIDERS) + [
        k for k in PROVIDER_META.keys() if k not in PRIMARY_PROVIDERS
    ]
    for key in ordered_keys:
        entry = rate_limits.get(key)
        if not isinstance(entry, dict):
            continue
        meta = PROVIDER_META.get(key, {"label": key, "engine": key.lower()})
        status = (entry.get("status") or "unknown").lower()
        session = entry.get("session") if isinstance(entry.get("session"), dict) else None
        weekly = entry.get("weekly") if isinstance(entry.get("weekly"), dict) else None
        fable_weekly = (
            entry.get("fableWeekly") if isinstance(entry.get("fableWeekly"), dict) else None
        )
        monthly = entry.get("monthly") if isinstance(entry.get("monthly"), dict) else None

        has_data = any(x is not None for x in (session, weekly, fable_weekly, monthly))
        is_primary = key in PRIMARY_PROVIDERS or meta["engine"] in active_engines
        available = status in ("ok", "fetching", "stale") or has_data

        quotas.append(
            {
                "key": key,
                "label": meta["label"],
                "engine": meta["engine"],
                "status": status,
                "available": available,
                "isPrimary": is_primary,
                "planType": entry.get("planType"),
                "error": entry.get("error"),
                "updatedAt": entry.get("updatedAt") or 0,
                "session": session,
                "weekly": weekly,
                "extraWeekly": fable_weekly,
                "monthly": monthly,
            }
        )

    return quotas


def build_snapshot(force: bool = False) -> dict[str, Any]:
    global _cache_data, _cache_ts

    settings = load_settings()
    now = time.time()

    with _cache_lock:
        if not force and _cache_data is not None and (now - _cache_ts) < CACHE_TTL_SECONDS:
            cached = dict(_cache_data)
            cached["cacheHit"] = True
            return apply_view_settings(cached, settings)

        fut_ps = _executor.submit(run_orca_json, ["worktree", "ps", "--limit", "200", "--json"])
        fut_acct = _executor.submit(run_orca_json, ["account", "list", "--json"])
        fut_cli = _executor.submit(discover_standalone_cli_raw)

        ps_result, ps_err = fut_ps.result()
        acct_result, acct_err = fut_acct.result()
        cli_raw_procs = fut_cli.result()

        errors: list[str] = []
        if ps_err:
            errors.append(f"worktree ps: {ps_err}")
        if acct_err:
            errors.append(f"account list: {acct_err}")

        orca_tasks = extract_tasks(ps_result or {})
        orca_claimed_ids: set[str] = set()
        for ot in orca_tasks:
            for key in ("id", "sessionId", "nativeId"):
                val = ot.get(key)
                if val:
                    orca_claimed_ids.add(str(val))
            for sub in ot.get("subagents") or []:
                if sub.get("id"):
                    orca_claimed_ids.add(str(sub["id"]))

        cli_tasks = build_standalone_cli_tasks(cli_raw_procs, orca_claimed_ids, classify_pose)
        all_tasks = [*orca_tasks, *cli_tasks]
        active_engines = {t["engine"] for t in all_tasks}
        quotas = extract_quotas(acct_result or {}, active_engines)

        raw_snapshot = {
            "generatedAt": int(time.time() * 1000),
            "hostName": socket.gethostname(),
            "lanIp": get_lan_ip(),
            "port": PORT,
            "cacheHit": False,
            "errors": errors,
            "allTasks": all_tasks,
            "quotas": quotas,
        }
        _cache_data = raw_snapshot
        _cache_ts = time.time()
        return apply_view_settings(dict(raw_snapshot), settings)


def apply_view_settings(raw: dict[str, Any], settings: dict[str, Any]) -> dict[str, Any]:
    include_cli = settings.get("includeStandaloneCli", True)
    tasks = [
        t for t in (raw.get("allTasks") or []) if include_cli or t.get("source") != "cli"
    ]

    waiting = sorted(
        [t for t in tasks if t["state"] == "waiting"],
        key=lambda x: x["stateStartedAt"] or x["updatedAt"],
    )
    working = sorted(
        [t for t in tasks if t["state"] == "working"],
        key=lambda x: x["updatedAt"],
        reverse=True,
    )
    done_all = sorted(
        [t for t in tasks if t["state"] == "done"],
        key=lambda x: x["updatedAt"],
        reverse=True,
    )

    active_engines = {t["engine"] for t in tasks}
    engine_names = sorted(
        active_engines | {"antigravity", "claude", "codex"},
        key=lambda e: (
            0 if e == "antigravity" else 1 if e == "claude" else 2 if e == "codex" else 9,
            e,
        ),
    )
    by_engine: dict[str, dict[str, int]] = {}
    for eng in engine_names:
        eng_tasks = [t for t in tasks if t["engine"] == eng]
        w_cnt = sum(1 for t in eng_tasks if t["state"] == "working")
        wait_cnt = sum(1 for t in eng_tasks if t["state"] == "waiting")
        sub_cnt = sum(t["activeSubagentCount"] for t in eng_tasks)
        done_cnt = sum(1 for t in eng_tasks if t["state"] == "done")
        by_engine[eng] = {
            "working": w_cnt,
            "waiting": wait_cnt,
            "activeSubagents": sub_cnt,
            "effectiveConcurrency": w_cnt + sub_cnt,
            "done": done_cnt,
        }

    limit_per_engine = settings["maxConcurrentPerEngine"]
    done_limit = settings["doneLimit"]
    show_done = settings["showDone"]

    done_visible = (
        []
        if not show_done
        else (done_all if done_limit == 0 else done_all[:done_limit])
    )

    eng_labels = {"antigravity": "AGY", "claude": "CC", "codex": "CDX", "gemini": "GEM"}
    alerts: list[dict[str, Any]] = []
    for eng, stats in by_engine.items():
        eff = stats["effectiveConcurrency"]
        eng_disp = eng_labels.get(eng, eng.upper())
        if eff >= limit_per_engine:
            alerts.append(
                {
                    "level": "danger",
                    "code": "concurrency_max",
                    "engine": eng_disp,
                    "eff": eff,
                    "limit": limit_per_engine,
                    "text": f"{eng_disp} 当前并发 {eff}/{limit_per_engine}，已达上限，建议暂缓新开会话以防 429",
                }
            )
        elif eff >= max(1, int(limit_per_engine * 0.8)):
            alerts.append(
                {
                    "level": "warning",
                    "code": "concurrency_near",
                    "engine": eng_disp,
                    "eff": eff,
                    "limit": limit_per_engine,
                    "text": f"{eng_disp} 当前并发 {eff}/{limit_per_engine}，接近设定的并发上限",
                }
            )

    for q in raw["quotas"]:
        if not q["available"]:
            continue
        for win_code, label_win, win in (("5h", "5H", q.get("session")), ("weekly", "周", q.get("weekly"))):
            if isinstance(win, dict) and isinstance(win.get("usedPercent"), (int, float)):
                pct = win["usedPercent"]
                if pct >= 90:
                    alerts.append(
                        {
                            "level": "danger",
                            "code": "quota_danger",
                            "provider": q["label"],
                            "window": win_code,
                            "pct": pct,
                            "text": f"{q['label']} {label_win}限额已用 {pct}%，极易触发 429",
                        }
                    )
                elif pct >= 80:
                    alerts.append(
                        {
                            "level": "warning",
                            "code": "quota_warn",
                            "provider": q["label"],
                            "window": win_code,
                            "pct": pct,
                            "text": f"{q['label']} {label_win}限额已用 {pct}%，请注意控制并发",
                        }
                    )

    active_subagents_total = sum(t["activeSubagentCount"] for t in working + waiting)
    now_ms = int(time.time() * 1000)
    today_done_count = sum(
        1 for t in done_all if t.get("updatedAt") and (now_ms - int(t["updatedAt"])) <= 86_400_000
    )
    hall_of_fame = [
        {
            "id": t["id"],
            "sessionId": t["sessionId"],
            "engine": t["engine"],
            "repo": t["repo"],
            "branch": t["branch"],
            "title": t["title"],
            "updatedAt": t["updatedAt"],
            "stateStartedAt": t["stateStartedAt"],
            "subagentCount": t["subagentCount"],
        }
        for t in done_all[:20]
    ]
    return {
        "generatedAt": raw["generatedAt"],
        "hostName": raw["hostName"],
        "lanIp": raw["lanIp"],
        "port": raw["port"],
        "cacheHit": raw["cacheHit"],
        "errors": raw["errors"],
        "settings": settings,
        "summary": {
            "waitingCount": len(waiting),
            "workingCount": len(working),
            "activeSubagentCount": active_subagents_total,
            "doneTotalCount": len(done_all),
            "todayDoneCount": today_done_count,
            "doneShownCount": len(done_visible),
            "byEngine": by_engine,
            "alerts": alerts,
        },
        "hallOfFame": hall_of_fame,
        "columns": {
            "waiting": waiting,
            "working": working,
            "done": done_visible,
        },
        "quotas": raw["quotas"],
    }


class MonitorHandler(BaseHTTPRequestHandler):
    server_version = "OrcaMonitor/2.0"

    def log_message(self, format: str, *args: Any) -> None:
        if os.environ.get("ORCA_MONITOR_DEBUG"):
            super().log_message(format, *args)

    def _accepts_gzip(self) -> bool:
        enc = self.headers.get("Accept-Encoding", "")
        return "gzip" in enc.lower()

    def send_json(self, payload: Any, status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        use_gz = self._accepts_gzip() and len(raw) > 1024
        body = gzip.compress(raw, compresslevel=5) if use_gz else raw
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        if use_gz:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_static_file(self, path: Path) -> None:
        try:
            resolved = path.resolve()
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        if not resolved.is_relative_to(STATIC_DIR) or not resolved.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        st = resolved.stat()
        key = str(resolved)
        cached = _static_etag_cache.get(key)
        if cached and cached[0] == st.st_mtime:
            _, etag, raw_bytes, gz_bytes = cached
        else:
            raw_bytes = resolved.read_bytes()
            etag = f'"{hashlib.md5(raw_bytes).hexdigest()[:16]}"'
            compressible = resolved.suffix.lower() in (".html", ".js", ".css", ".json", ".svg")
            gz_bytes = gzip.compress(raw_bytes, compresslevel=6) if compressible else b""
            _static_etag_cache[key] = (st.st_mtime, etag, raw_bytes, gz_bytes)

        if self.headers.get("If-None-Match") == etag:
            self.send_response(HTTPStatus.NOT_MODIFIED)
            self.send_header("ETag", etag)
            self.end_headers()
            return

        ctype, _ = mimetypes.guess_type(resolved.name)
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype = f"{ctype}; charset=utf-8"

        use_gz = bool(gz_bytes) and self._accepts_gzip()
        body = gz_bytes if use_gz else raw_bytes
        cache_hdr = (
            "public, max-age=86400"
            if resolved.suffix.lower() in (".png", ".ico")
            else "no-cache"
        )

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", cache_hdr)
        self.send_header("ETag", etag)
        if use_gz:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_HEAD(self) -> None:
        self.do_GET()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path in ("/", "/index.html"):
            self.send_static_file(STATIC_DIR / "index.html")
            return

        if path.startswith("/static/"):
            rel = path[len("/static/") :]
            self.send_static_file(STATIC_DIR / rel)
            return

        if path in ("/office.js", "/heroes.js", "/i18n.js", "/sprites-bundle.js"):
            self.send_static_file(STATIC_DIR / path.lstrip("/"))
            return

        if path.startswith("/assets/"):
            self.send_static_file(STATIC_DIR / path.lstrip("/"))
            return

        if path == "/api/status":
            qs = parse_qs(parsed.query)
            force = qs.get("force", ["0"])[0] in ("1", "true", "yes")
            snapshot = build_snapshot(force=force)
            self.send_json(snapshot)
            return

        if path == "/api/settings":
            self.send_json(load_settings())
            return

        if path == "/health":
            self.send_json({"ok": True, "ts": int(time.time() * 1000)})
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Not Found")

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/settings":
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json({"error": "Invalid Content-Length"}, HTTPStatus.BAD_REQUEST)
            return

        if length <= 0 or length > 65536:
            self.send_json({"error": "Invalid payload size"}, HTTPStatus.BAD_REQUEST)
            return

        raw_body = self.rfile.read(length)
        try:
            patch = json.loads(raw_body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json({"error": "Invalid JSON body"}, HTTPStatus.BAD_REQUEST)
            return

        if not isinstance(patch, dict):
            self.send_json({"error": "Body must be a JSON object"}, HTTPStatus.BAD_REQUEST)
            return

        updated = save_settings(patch)
        self.send_json(updated)


def main() -> None:
    global BIND_HOST, PORT, ORCA_BIN, SETTINGS_FILE

    parser = argparse.ArgumentParser(
        description="Orca Pixel Studio — Read-only 16-bit studio & rate-limit monitor for Orca"
    )
    parser.add_argument("--host", default=BIND_HOST, help=f"Bind address (default: {BIND_HOST})")
    parser.add_argument("--port", type=int, default=PORT, help=f"HTTP port (default: {PORT})")
    parser.add_argument("--orca-bin", default=ORCA_BIN, help=f"Path to orca CLI (default: {ORCA_BIN})")
    parser.add_argument(
        "--settings",
        default=str(SETTINGS_FILE),
        help="Path to settings.json file",
    )
    parser.add_argument("--debug", action="store_true", help="Enable HTTP access logging")
    args = parser.parse_args()

    BIND_HOST = args.host
    PORT = args.port
    ORCA_BIN = args.orca_bin
    SETTINGS_FILE = Path(args.settings).expanduser().resolve()
    if args.debug:
        os.environ["ORCA_MONITOR_DEBUG"] = "1"

    if not SETTINGS_FILE.exists():
        save_settings(DEFAULT_SETTINGS)
    server = ThreadingHTTPServer((BIND_HOST, PORT), MonitorHandler)
    lan = get_lan_ip()
    print(
        f"Orca Studio Monitor listening on http://{BIND_HOST}:{PORT} (LAN: http://{lan}:{PORT})",
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
