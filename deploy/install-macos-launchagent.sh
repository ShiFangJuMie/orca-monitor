#!/usr/bin/env bash
set -euo pipefail

# Install & start Orca Pixel Studio as a user-level macOS LaunchAgent
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LABEL="${ORCA_MONITOR_LABEL:-io.orca-monitor.server}"
PORT="${ORCA_MONITOR_PORT:-8742}"
HOST="${ORCA_MONITOR_HOST:-0.0.0.0}"
PYTHON_BIN="${PYTHON_BIN:-$(command -v python3)}"
PLIST_DIR="$HOME/Library/LaunchAgents"
PLIST_PATH="$PLIST_DIR/${LABEL}.plist"
LOG_DIR="$REPO_DIR/logs"

mkdir -p "$PLIST_DIR" "$LOG_DIR"

cat > "$PLIST_PATH" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${PYTHON_BIN}</string>
    <string>${REPO_DIR}/server.py</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${REPO_DIR}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>ORCA_MONITOR_HOST</key>
    <string>${HOST}</string>
    <key>ORCA_MONITOR_PORT</key>
    <string>${PORT}</string>
    <key>PATH</key>
    <string>/Applications/Orca.app/Contents/Resources/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>PYTHONUNBUFFERED</key>
    <string>1</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/stderr.log</string>
</dict>
</plist>
EOF

UID_NUM="$(id -u)"
launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
launchctl bootstrap "gui/${UID_NUM}" "$PLIST_PATH"
launchctl kickstart -k "gui/${UID_NUM}/${LABEL}"

echo "✓ Installed and started ${LABEL}"
echo "  Local URL : http://127.0.0.1:${PORT}"
echo "  Logs      : ${LOG_DIR}/stdout.log"
echo "  Plist     : ${PLIST_PATH}"
