# 🎮 Orca Pixel Studio (`orca-monitor`)

**[English](./README.md)** | **简体中文** | **[部署与运维文档](./DEPLOY.md)**

![Python 3.9+](https://img.shields.io/badge/Python-3.9%2B%20标准库零依赖-3776AB?logo=python&logoColor=white)
![100% 只读安全](https://img.shields.io/badge/安全模式-100%25%20纯只读-10B981)
![8 国语言](https://img.shields.io/badge/多语种-8%20大主流语言-6366F1)
![后台 0% CPU](https://img.shields.io/badge/超低功耗-切后台%200%25%20CPU-F59E0B)
![License: MIT](https://img.shields.io/badge/开源协议-MIT-F43F5E)

把 Mac mini / 开发机上的 **[Orca](https://github.com/stablyai/orca) 多 Agent 并发任务与账号 5H / 周限额水位**，化身为一座全屏沉浸、超低功耗的 **16-Bit 开罗风像素游戏工作室**——在局域网或 Tailscale 内的电脑、iPad、手机上随时一眼掌控全局。

![Orca Pixel Studio 全景预览](./docs/images/studio-overview.png)

---

## ✨ 为什么做这个项目？

当你在 Mac mini 或主力开发机上同时并行跑十几个 AI 编码会话（**Antigravity**、**Claude Code**、**Codex**、**Gemini CLI**）时，最常遇到两个痛点：
1. **审批卡住没人发现**：某个会话正在等你拍板确认或输入，结果默默停在后台白白浪费时间。
2. **并发过高触发 429**：多引擎主会话叠加子 Agent 随从把 5 小时窗口或周限额打满，瞬间触发限流。

**Orca Pixel Studio** 用最直观、最治愈的方式同时解决这两个问题：
- 🔒 **100% 纯只读零侵入**：仅按需调用 `orca worktree ps --json` 与 `orca account list --json`，绝不修改任何代码仓库、分支或会话状态。
- 🪶 **零第三方依赖**：后端仅使用 Python 3 标准库单文件 [`server.py`](./server.py)，前端原生 Canvas 像素引擎，无需 `pip install`、无需 Node 打包构建、无需数据库。
- 🔋 **极致低功耗（后台 0% CPU）**：无客户端访问时后端零轮询；前端采用静态房间离屏烘焙（Offscreen Baking）+ `6 FPS` 节拍渲染，页面切到后台或锁屏时**自动彻底停帧（0% CPU）**。

---

## 🕹️ 核心玩法与监控能力

### 1. 零字条干扰的 16-Bit 研发大厅
- **桌前 LED 研发阶段灯槽**：摒弃遮挡画面的浮空文字框，将实时工作状态直接融入办公桌前挡板的像素流光灯带：
  - 琥珀橙 **`34%`**：阅读代码 / 架构构思
  - 青蓝色 **`66%`**：编写 / 修改代码
  - 亮紫色 **`86%`**：执行命令 / 测试验证
  - 翠绿色 **`96%`**：多子 Agent 集群协同
- **开罗四阶爆肝气场火焰**：随专注时长与子 Agent 数量自动进阶 `💙 蓝火` → `❤️ 红火` → `🤍 白火` → `🌈 彩火`，子 Agent 化身为绕身飞舞的像素随从精灵。
- **研发点数飘球与黄金锤消虫**：写码飘出 `💾+1` 技术球、调研飘出 `💡+1` 研究球、紫色 `🐛 Bug` 球会被像素黄金锤当场砸扁（`BUG-1`），同一仓库多角色并肩作战还会触发金色 **`COMBO!`** 连携电弧（鼠标划过飘球可收获双倍点数！）。
- **休息区金色 `[ ! ]` 待命提醒**：需要人工输入或审批的角色会自动起身走到茶水咖啡间或阅读休息室，头顶弹跳经典 RPG 金色感叹号气泡。

### 2. 点击家具直达六大像素终端
- 📺 **北墙 CRT 电视 · 5H / 周限额与并发监控终端**：屏幕内直接绘制实时像素百分比；点击查看各引擎并发席位灯、5H/周配额进度条、重置倒计时与防 429 告警。
- 📋 **任务作战看板**：`等待输入` / `正在运行` / `已完成` 三栏过滤搜索，支持一键在画布中聚光定位角色与复制 Session ID。
- 🏆 **左墙荣誉奖杯柜 · 研发殿堂**：随累计完工自动解锁四阶奖杯并陈列上柜（最高解锁**纯金开罗君圣像**），附《周刊 Orca 通信》四维评分名录。
- 🕹️ **全明星 20 英雄街机图鉴**：支持为指定 Git 仓库固定钦点本命角色，或一键切换「🌟 经典英雄 / 👔 职场特工」外观。
- 🖼️ **工作室艺术画廊**：点击墙上三幅像素挂画，鉴赏高精动态名画（《星月夜》《神奈川冲浪里》《日出·印象》）。
- 🐾 **鲜活办公室生态**：跟随真实时间的昼/昏/夜窗景与智能分区照明、巡视督导**森野熊**、3 只可撸萌宠（金毛/橘白猫/布偶猫）、激光雷达扫地机器人、点击会轻柔摇晃复位的盆栽绿植、意式咖啡吧与落地阅读灯。

| 🏆 开罗荣誉奖杯柜与研发殿堂 | 🌐 8 国语言自动识别与总控机房 |
| :---: | :---: |
| ![研发殿堂预览](./docs/images/hall-and-trophies.png) | ![多语种设置预览](./docs/images/multilingual-settings.png) |

### 3. 原生支持 8 大主流语言（浏览器自动识别 + 零刷新切换）
遵循 W3C BCP-47 标准自动识别浏览器语言（严格区分简中 `zh-CN`/`zh-Hans` 与繁中 `zh-TW`/`zh-HK`/`zh-Hant`），并在 **⚙️ 总控设置** 中支持 `3×3` 母语网格即时切换：
- `简体中文` · `繁體中文` · `English` · `日本語` · `한국어` · `Español` · `Français` · `Deutsch`

---

## 🚀 30 秒快速启动

### 环境要求
- **Python 3.9+**（macOS / 主流 Linux 系统自带，无需安装任何第三方库）
- **[Orca](https://github.com/stablyai/orca)**（若仅体验像素工作室演示模式，未安装 Orca 也可直接运行！）

### 本地启动
```bash
git clone https://github.com/ShiFangJuMie/orca-monitor.git
cd orca-monitor
python3 server.py
```

浏览器打开：
- **实时监控模式**：`http://127.0.0.1:8742`（局域网手机/平板访问 `http://<本机局域网IP>:8742`）
- **全功能演示模式（无需安装 Orca 即可体验 15 角色同屏、四阶火焰与萌宠互动）**：
  `http://127.0.0.1:8742/?mock15=1`
- **URL 临时预览指定语言**：
  `http://127.0.0.1:8742/?lang=ja`（支持 `zh-CN`、`zh-TW`、`en`、`ja`、`ko`、`es`、`fr`、`de`）

### 安装为 macOS 开机自启后台服务（Mac mini 推荐）
```bash
chmod +x deploy/install-macos-launchagent.sh
./deploy/install-macos-launchagent.sh
```
更多关于 **Linux `systemd` 部署、Tailscale 异地组网、Caddy/Nginx 反向代理密码保护、环境变量与故障排查**，请阅读 **[《部署与运维指南》(DEPLOY.md)](./DEPLOY.md)**。

---

## 🙏 致谢与开源协议

本项目基于 **[MIT License](./LICENSE)** 开源。
- 办公室基础家具、职场服饰图层与萌宠精灵图源自 **[Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents)**（MIT 协议，© Pablo De Lucca）及 **[MetroCity Free Top-Down Character Pack](https://jik-a-4.itch.io/metrocity-free-topdown-character-pack)**（JIK-A-4）。
- 工作室经营互动机制致敬经典 16-Bit 模拟经营像素游戏。
