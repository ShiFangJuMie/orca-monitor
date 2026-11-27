# 🛠️ 部署与运维指南 (Deployment Guide)

本文档详细介绍如何在 **macOS（Mac mini / Mac Studio）**、**Linux 服务器**、**局域网 / Tailscale 异地组网** 以及 **反向代理鉴权环境** 中部署与维护 `orca-monitor`（Orca Pixel Studio）。

---

## 1. 环境要求

| 组件 | 要求说明 |
| :--- | :--- |
| **操作系统** | macOS 12+ 或 Linux（Ubuntu / Debian / Arch / CentOS 等） |
| **Python** | Python `3.9` 及以上（仅使用标准库，**零 `pip` 依赖**） |
| **Orca CLI** | 已安装 [Orca](https://github.com/stablyai/orca) 并能执行 `orca worktree ps --json`（若仅体验演示模式 `?mock15=1` 则非必需） |
| **现代浏览器** | Chrome / Safari / Edge / Firefox（支持桌面端、iPad 与手机端全屏触控） |

`server.py` 启动时会自动按以下顺序查找 `orca` 可执行文件：
1. 环境变量 `ORCA_BIN` 或命令行参数 `--orca-bin`
2. 系统 `PATH` 中的 `orca`（`which orca`）
3. `/Applications/Orca.app/Contents/Resources/bin/orca`
4. `~/Applications/Orca.app/Contents/Resources/bin/orca`

---

## 2. 快速验证运行（前台模式）

```bash
git clone https://github.com/ShiFangJuMie/orca-monitor.git
cd orca-monitor

# 默认监听 0.0.0.0:8742
python3 server.py

# 或自定义端口与仅本机监听
python3 server.py --host 127.0.0.1 --port 8742 --debug
```

健康检查接口：
```bash
curl -s http://127.0.0.1:8742/health
# 返回: {"ok": true, "ts": ...}
```

---

## 3. 配置项与环境变量参考

### 3.1 环境变量与启动参数

| 环境变量 | CLI 参数 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `ORCA_MONITOR_HOST` | `--host` | `0.0.0.0` | 监听地址；仅本机访问或配合本机反代时建议设为 `127.0.0.1` |
| `ORCA_MONITOR_PORT` | `--port` | `8742` | HTTP 监听端口 |
| `ORCA_BIN` | `--orca-bin` | 自动探测 | 指定 `orca` CLI 的绝对路径 |
| `ORCA_MONITOR_SETTINGS` | `--settings` | `./settings.json` | 监控阈值持久化文件路径 |
| `ORCA_MONITOR_CACHE_TTL` | — | `2.0` | 多客户端并发请求合并缓存秒数（防止高频调用 CLI） |
| `ORCA_MONITOR_DEBUG` | `--debug` | 未开启 | 设为 `1` 时输出每次 HTTP 请求日志 |

### 3.2 监控策略配置（`settings.json`）

首次启动会自动生成 `settings.json`（已被 `.gitignore` 忽略，不会污染 Git 工作区，参考模板 [`settings.example.json`](./settings.example.json)），也可直接在网页右上角 **⚙️ 总控机房设置** 中可视化修改并跨设备同步：

```json
{
  "maxConcurrentPerEngine": 5,
  "refreshIntervalSec": 5,
  "showDone": true,
  "doneLimit": 12,
  "showUnavailableQuotas": false
}
```
> **注**：界面语言、昼夜光影模式、地板材质、经典英雄/职场特工外观、仓库钦点本命英雄等属于**个人视图偏好**，保存在各浏览器的 `localStorage` 中，不同设备互不干扰。

---

## 4. macOS 常驻后台部署（Mac mini 推荐 `launchd`）

项目内置了一键安装与卸载脚本，无需手动编写路径：

### 安装并启动开机自启
```bash
chmod +x deploy/install-macos-launchagent.sh deploy/uninstall-macos-launchagent.sh
./deploy/install-macos-launchagent.sh
```
如需自定义端口：
```bash
ORCA_MONITOR_PORT=9000 ./deploy/install-macos-launchagent.sh
```

### 常用运维命令（macOS）
```bash
# 查看运行状态
launchctl print gui/$(id -u)/io.orca-monitor.server | head -n 25

# 代码更新后平滑重启
launchctl kickstart -k gui/$(id -u)/io.orca-monitor.server

# 查看日志
tail -f logs/stdout.log logs/stderr.log

# 停止并卸载开机自启
./deploy/uninstall-macos-launchagent.sh
```

---

## 5. Linux 常驻后台部署（`systemd`）

1. 将仓库克隆至目标路径（例如 `/opt/orca-monitor`）：
   ```bash
   sudo git clone https://github.com/ShiFangJuMie/orca-monitor.git /opt/orca-monitor
   sudo chown -R $USER:$USER /opt/orca-monitor
   ```
2. 复制并编辑 `systemd` 服务单元：
   ```bash
   sudo cp /opt/orca-monitor/deploy/orca-monitor.service /etc/systemd/system/orca-monitor.service
   sudo sed -i "s/<YOUR_USER>/$USER/g" /etc/systemd/system/orca-monitor.service
   ```
3. 启动并设为开机自启：
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now orca-monitor
   sudo systemctl status orca-monitor
   ```

---

## 6. 远程访问与网络安全最佳实践

> ⚠️ **安全提示**：`/api/status` 会返回工作区名称、分支名与近期任务标题预览，且默认不带账号密码鉴权。**请勿将 `0.0.0.0:8742` 直接裸露在公网云服务器防火墙上！**

### 方案 A：Tailscale / WireGuard 异地组网（最推荐 · 零配置最安全）
在你的 Mac mini 与手机/笔记本上登录同一个 [Tailscale](https://tailscale.com/) 账号，即可在外网直接通过 Tailscale 内网 IP（如 `http://100.x.y.z:8742`）安全加密访问。

### 方案 B：Caddy 反向代理 + HTTPS + 密码鉴权（适合自有域名）
1. 将服务改为仅监听本机回环地址：
   ```bash
   ORCA_MONITOR_HOST=127.0.0.1 ./deploy/install-macos-launchagent.sh
   ```
2. 生成加密密码（`caddy hash-password`），并在 `Caddyfile` 中配置：
   ```caddyfile
   studio.example.com {
       basicauth /* {
           admin $2a$14$REPLACE_WITH_YOUR_BCRYPT_HASH
       }
       reverse_proxy 127.0.0.1:8742
   }
   ```

---

## 7. 常见故障排查 (Troubleshooting)

1. **配额终端提示 `failed to run orca`**：
   - 检查终端运行 `which orca` 是否存在；若安装在自定义路径，启动时指定 `ORCA_BIN=/path/to/orca`。
2. **局域网手机打不开 `http://<LAN-IP>:8742`**：
   - 确认启动时 `ORCA_MONITOR_HOST` 为 `0.0.0.0`（而非 `127.0.0.1`）。
   - 检查 macOS「系统设置 → 网络 → 防火墙」是否允许 Python 接收传入连接，且手机与主机处于同一 Wi-Fi 子网（未开启 AP 隔离）。
3. **端口 `8742` 被占用（`Address already in use`）**：
   - 运行 `lsof -i :8742` 查看占用进程，或通过 `--port 8743` 更换端口。
