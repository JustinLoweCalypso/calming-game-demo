#!/usr/bin/env bash
# One-time setup on the Pi, run from inside the cloned repo:  bash pi/install.sh
# Starts the web server and adds a cron job that pulls updates from GitHub every 2 minutes.
# Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=$(pwd)

command -v docker >/dev/null || { echo "Docker isn't installed. See 'Docker' in docs/pi-setup.md."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Can't talk to Docker. Did you log out and back in after adding yourself to the docker group?"; exit 1; }

chmod +x pi/update.sh
docker compose up -d

line="*/2 * * * * $repo/pi/update.sh >> $repo/update.log 2>&1"
# Keep any other jobs, replace ours. (A brand-new Pi has no crontab yet: "crontab -l" fails, which is fine.)
existing=$(crontab -l 2>/dev/null | grep -v "pi/update.sh" || true)
printf '%s\n%s\n' "$existing" "$line" | sed '/^$/d' | crontab -

port=$(grep -E '^WEB_PORT=' .env 2>/dev/null | cut -d= -f2 || true)
port=${port:-8080}
ts_ip=$(tailscale ip -4 2>/dev/null | head -1 || true)
echo
echo "Done. The site is at:"
echo "  http://$(hostname).local:$port   (same Wi-Fi)"
[ -n "$ts_ip" ] && echo "  http://$ts_ip:$port   (anywhere, with Tailscale on)"
echo "Updates from GitHub are checked every 2 minutes. Log: $repo/update.log"
