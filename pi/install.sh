#!/usr/bin/env bash
# One-time setup on the Pi, run from inside the cloned repo:  bash pi/install.sh
# Starts the web server. Updates are on demand: run  bash pi/update.sh  when you want the latest version.
# Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=$(pwd)

command -v docker >/dev/null || { echo "Docker isn't installed. See 'Docker' in docs/pi-setup.md."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Can't talk to Docker. Did you log out and back in after adding yourself to the docker group?"; exit 1; }

chmod +x pi/update.sh
docker compose up -d

# Older versions of this script checked GitHub every 2 minutes with a cron job. Remove it if it's there,
# and keep any other jobs. (A brand-new Pi has no crontab yet: "crontab -l" fails, which is fine.)
current=$(crontab -l 2>/dev/null || true)
if grep -q "pi/update.sh" <<<"$current"; then
    { grep -v "pi/update.sh" <<<"$current" || true; } | crontab -
    echo "Turned off the automatic 2-minute update check."
fi

port=$(grep -E '^WEB_PORT=' .env 2>/dev/null | cut -d= -f2 || true)
port=${port:-8080}
ts_ip=$(tailscale ip -4 2>/dev/null | head -1 || true)
echo
echo "Done. The site is at:"
echo "  http://$(hostname).local:$port   (same Wi-Fi)"
[ -n "$ts_ip" ] && echo "  http://$ts_ip:$port   (anywhere, with Tailscale on)"
echo "To get the latest version from GitHub:  cd $repo && bash pi/update.sh"
