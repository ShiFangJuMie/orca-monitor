# 🎮 Orca Pixel Studio (`orca-monitor`)

**English** | **[简体中文](./README.zh-CN.md)** | **[Deployment Guide](./DEPLOY.md)**

![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B%20Stdlib%20Only-3776AB?logo=python&logoColor=white)
![100% Read-Only](https://img.shields.io/badge/Safety-100%25%20Read--Only-10B981)
![8 Languages](https://img.shields.io/badge/i18n-8%20Languages-6366F1)
![0% Background CPU](https://img.shields.io/badge/Idle%20CPU-0%25%20When%20Hidden-F59E0B)
![License: MIT](https://img.shields.io/badge/License-MIT-F43F5E)

Turn your headless Mac mini / dev server's **Orca multi-agent sessions & account rate limits** into a living, ultra-low-power **16-Bit Kairosoft-Style Game Dev Studio** — accessible from any desktop, tablet, or phone on your LAN / Tailscale network.

![Orca Pixel Studio Overview](./docs/images/studio-overview.png)

---

## ✨ Why Orca Pixel Studio?

When running dozens of parallel AI coding sessions (**Antigravity**, **Claude Code**, **Codex**, **Gemini CLI**) on a local Mac mini or remote workstation via [Orca](https://github.com/stablyai/orca), two pain points hit fast:
1. **Silent Blocking**: An agent pauses in a worktree waiting for human confirmation/input while you're away from that terminal.
2. **429 Rate-Limit Collisions**: Spawning one too many concurrent sessions or subagents pushes your 5-hour or weekly quota over the cliff.

**Orca Pixel Studio** solves both at a glance — without adding background load to your machine:
- 🔒 **100% Read-Only & Safe**: Only reads `orca worktree ps --json` and `orca account list --json`. Never mutates git worktrees, terminals, or agent sessions.
- 🪶 **Zero External Dependencies**: Pure Python 3 standard library backend (`server.py`) + vanilla HTML5 Canvas frontend. No `pip install`, no Node build step, no database.
- 🔋 **0% Idle / Background CPU**: On-demand backend snapshot coalescing (`2s` TTL) + offscreen static room baking + `6 FPS` pixel animation loop that **completely halts (`0% CPU`)** whenever the browser tab is hidden.

---

## 🕹️ Studio Features

### 1. Living 16-Bit R&D Floor (Zero Clutter)
- **Modesty-Panel Desk LEDs**: Each active desk integrates a front pixel LED progress strip showing the live R&D phase without noisy text banners:
  - 琥珀 **Amber (`34%`)** — Reading & Architecture Planning
  - 青蓝 **Cyan (`66%`)** — Writing / Editing Code
  - 亮紫 **Violet (`86%`)** — Running Commands & Verification
  - 翠绿 **Emerald (`96%`)** — Orchestrating Subagent Swarms
- **Kairosoft 4-Tier Aura Flames**: Heroes ignite `💙 Blue` → `❤️ Red` → `🤍 Silver` → `🌈 Rainbow` pixel auras based on session focus duration and active subagent count, accompanied by orbiting fairy companions.
- **Floating R&D Orbs & Bug Mallet**: Coding spawns `💾+1` Tech orbs, research spawns `💡+1` Design orbs, purple `🐛 Bug` orbs get squashed by a golden pixel mallet (`BUG-1`), and multiple heroes working on the same repository trigger golden **`COMBO!`** synergy arcs (swipe/click floating orbs for `BONUS +2`!).
- **Waiting & Break Zones**: Sessions waiting for your approval/input walk to the Pantry Cafe or Reading Lounge with a bouncing golden RPG **`[ ! ]`** alert bubble.

### 2. Interactive North & West Wall Stations
Click furniture directly in the studio to open pixel-art terminals:
- 📺 **CRT Quota & Concurrency Terminal**: Live per-engine concurrency pips (`AGY`, `CC`, `CDX`, `GEM`), 5-hour / weekly rate-limit bars, reset countdowns, and anti-429 warnings.
- 📋 **Kanban War-Room Board**: 3-column filterable board (`Waiting` / `Running` / `Completed`) with search, one-click studio locator, and Session ID copy.
- 🏆 **Trophy Cabinet & Hall of Fame**: Unlocks 4 tiers of Kairosoft trophies on the west wall (up to the **Solid-Gold Kairo-kun Statue**) and scores completed tasks in *Weekly Orca Famitsu* style.
- 🕹️ **All-Star 20-Hero Arcade Roster**: Pin a signature pixel hero (or switch between **Classic Heroes** and **Tech Office Agents**) per repository.
- 🖼️ **Pixel Art Museum Gallery**: Click the 3 wall paintings to inspect animated high-res 16-bit tributes (*Starry Night*, *The Great Wave*, *Pixel Sunrise*).
- 🐾 **Interactive Studio Life**: Day / Dusk / Night smart window sky & zone lighting, patrolling **Morino Bear** supervisor, 3 pettable cats & golden retriever, LiDAR robot vacuum, swaying potted plants, espresso bar, and floor lamp.

| 🏆 Kairosoft Hall of Fame & Trophies | 🌐 8-Language Control Room |
| :---: | :---: |
| ![Hall of Fame](./docs/images/hall-and-trophies.png) | ![Multilingual Settings](./docs/images/multilingual-settings.png) |

### 3. Built-in 8 Mainstream Languages (Auto-Detected)
Automatically matches your browser's preferred language (`navigator.languages` / W3C BCP-47, including strict `zh-CN` vs `zh-TW`/`zh-HK` script separation) and supports instant zero-reload switching in **⚙️ Settings**:
- `简体中文` · `繁體中文` · `English` · `日本語` · `한국어` · `Español` · `Français` · `Deutsch`

---

## 🚀 Quick Start (30 Seconds)

### Prerequisites
- **Python 3.9+** (pre-installed on macOS & modern Linux)
- **[Orca](https://github.com/stablyai/orca)** installed (optional if you just want to try Demo Mode!)

### Run Locally
```bash
git clone https://github.com/ShiFangJuMie/orca-monitor.git
cd orca-monitor
python3 server.py
```

Open in your browser:
- **Live Monitor**: `http://127.0.0.1:8742` (or `http://<LAN-IP>:8742` from your phone/tablet)
- **Interactive Demo Mode (works even without Orca installed!)**:
  `http://127.0.0.1:8742/?mock15=1`
- **Language Preview Override**:
  `http://127.0.0.1:8742/?lang=en` (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`, `es`, `fr`, `de`)

### Install as Always-On macOS Background Service (`launchd`)
```bash
chmod +x deploy/install-macos-launchagent.sh
./deploy/install-macos-launchagent.sh
```
For Linux `systemd`, Tailscale, reverse-proxy authentication (Caddy / Nginx), and full environment variables, see **[DEPLOY.md](./DEPLOY.md)**.

---

## ⚙️ CLI Flags & Environment Variables

| Flag | Env Var | Default | Description |
| :--- | :--- | :--- | :--- |
| `--host` | `ORCA_MONITOR_HOST` | `0.0.0.0` | Bind address (`127.0.0.1` for local-only) |
| `--port` | `ORCA_MONITOR_PORT` | `8742` | HTTP listen port |
| `--orca-bin` | `ORCA_BIN` | Auto-detected | Path to `orca` CLI binary |
| `--settings` | `ORCA_MONITOR_SETTINGS` | `./settings.json` | Path to persisted monitor settings |
| — | `ORCA_MONITOR_CACHE_TTL` | `2.0` | Coalesce cache TTL in seconds |
| `--debug` | `ORCA_MONITOR_DEBUG` | `0` | Enable HTTP request logging |

---

## 🗂️ Project Structure

```text
orca-monitor/
├── server.py                 # Zero-dependency read-only HTTP + Gzip/ETag server
├── settings.example.json     # Example synchronized monitor configuration
├── static/
│   ├── index.html            # Fullscreen studio shell, pixel modals & controllers
│   ├── office.js             # 16-bit offscreen-baked Canvas engine, lighting & AI props
│   ├── heroes.js             # 20 procedural hero sprite sheets & 3 animated masterpieces
│   ├── i18n.js               # 8-language dictionary & BCP-47 locale engine
│   ├── sprites-bundle.js     # Pre-packed base64 pixel furniture & wardrobe bundle
│   └── assets/               # Raw pixel PNG assets & upstream MIT attribution
└── deploy/
    ├── install-macos-launchagent.sh
    ├── uninstall-macos-launchagent.sh
    └── orca-monitor.service  # Linux systemd service template
```

---

## 🙏 Credits & License

Released under the **[MIT License](./LICENSE)**.
- Office furniture, character wardrobe layers, and pet sprites courtesy of **[Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents)** (MIT, © Pablo De Lucca) and **[MetroCity Free Top-Down Character Pack](https://jik-a-4.itch.io/metrocity-free-topdown-character-pack)** (JIK-A-4).
- Studio simulation mechanics are a loving fan homage to classic 16-bit pixel management games.
