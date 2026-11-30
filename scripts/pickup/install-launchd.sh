#!/usr/bin/env bash
# Install (or remove) the launchd agent that runs pickup.py every 10 minutes.
# The plist points at the repo script directly, so there is no copy to keep in sync.
#
#   ./scripts/pickup/install-launchd.sh [--cap N]   install/replace (cap 1..3, default 1)
#   ./scripts/pickup/install-launchd.sh --uninstall  remove
#
# This starts AUTONOMOUS sessions that merge to main. Run only when you want that.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LABEL="com.ayurisich.buffyverse-pickup"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
STATE="$HOME/.local/state/buffyverse-pickup"
DOMAIN="gui/$(id -u)"

if [ "${1:-}" = "--uninstall" ]; then
  launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
  rm -f "$PLIST"
  echo "uninstalled $LABEL"
  exit 0
fi

CAP=1
[ "${1:-}" = "--cap" ] && CAP="${2:?--cap needs a number}"
case "$CAP" in 1|2|3) ;; *) echo "cap must be 1, 2 or 3" >&2; exit 2;; esac

NODE_DIR="$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | tail -1 || true)"
mkdir -p "$STATE" "$(dirname "$PLIST")"
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array>
    <string>/usr/bin/python3</string><string>$ROOT/scripts/pickup/pickup.py</string>
  </array>
  <key>StartInterval</key><integer>600</integer>
  <key>RunAtLoad</key><true/>
  <key>WorkingDirectory</key><string>$ROOT</string>
  <key>EnvironmentVariables</key><dict>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:${NODE_DIR:+$NODE_DIR:}/usr/bin:/bin</string>
    <key>BUFFY_PICKUP_CAP</key><string>$CAP</string>
  </dict>
  <key>StandardOutPath</key><string>$STATE/pickup.log</string>
  <key>StandardErrorPath</key><string>$STATE/pickup.log</string>
</dict></plist>
EOF
launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
launchctl bootstrap "$DOMAIN" "$PLIST"
echo "installed $LABEL (cap $CAP, every 600s); log: $STATE/pickup.log"
