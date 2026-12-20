#!/usr/bin/env bash
# Sets up (or re-starts) this project's web server on the Pi. Run from inside the cloned repo:  bash pi/install.sh
# - Picks a free port, so several projects can live on one Pi without clashing. The choice is kept in .env.
# - Gives each project its own name in Docker (from its folder name), so one never replaces another.
# - Doesn't check GitHub by itself: run  bash pi/update.sh  when you want the latest version.
# Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=$(pwd)

command -v docker >/dev/null || { echo "Docker isn't installed. See 'Docker' in docs/pi-setup.md."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Can't talk to Docker. Did you log out and back in after adding yourself to the docker group?"; exit 1; }
chmod +x pi/update.sh

# Save a setting in .env (Docker reads it), keeping any other lines.
set_env() {
    { grep -vE "^$1=" .env 2>/dev/null || true; echo "$1=$2"; } > .env.new && mv .env.new .env
}

# Docker's name for this project: the folder name, in lower case (Docker only allows a-z, 0-9, - and _).
project=$(basename "$repo" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9_-]/-/g')
set_env COMPOSE_PROJECT_NAME "$project"

# Older copies of this starter all used the name "pi-web-starter". If that one is *this* folder, retire the old name.
old_dir=$(docker ps -a --filter label=com.docker.compose.project=pi-web-starter \
          --format '{{.Label "com.docker.compose.project.working_dir"}}' | head -1)
if [ "$project" != "pi-web-starter" ] && [ "$old_dir" = "$repo" ]; then
    echo "Moving this project from the old shared name 'pi-web-starter' to '$project'."
    docker compose -p pi-web-starter down
fi

# Is something already listening on this TCP port (any app, Docker or not)?
port_in_use() {
    local hex
    hex=$(printf '%04X' "$1")
    if grep -qiE "^ *[0-9]+: [0-9A-F]+:$hex [0-9A-F]+:[0-9A-F]+ 0A " /proc/net/tcp /proc/net/tcp6 2>/dev/null; then return 0; fi
    docker ps --format '{{.Ports}}' | grep -q ":$1->"
}

saved=$(grep -E '^WEB_PORT=' .env 2>/dev/null | tail -1 | cut -d= -f2 || true)
running=$(docker compose port web 80 2>/dev/null | sed 's/.*://' || true)   # our own port, if we're already running

if [ -n "$saved" ] && { [ "$saved" = "$running" ] || ! port_in_use "$saved"; }; then
    port=$saved
elif [ -z "$saved" ] && [ -n "$running" ]; then
    port=$running
else
    [ -n "$saved" ] && echo "Port $saved is now used by something else, so this project needs a new one."
    port=""
    for p in $(seq 8080 8180); do
        if ! port_in_use "$p"; then port=$p; break; fi
    done
    [ -n "$port" ] || { echo "Couldn't find a free port between 8080 and 8180."; exit 1; }
fi

set_env WEB_PORT "$port"
# Always build the web server fresh, so nothing half-made from an earlier try can hang around.
docker compose up -d --remove-orphans --force-recreate

# Older versions of this script checked GitHub every 2 minutes with a cron job. Remove this project's one if it's
# there, and keep every other job. (A brand-new Pi has no crontab yet: "crontab -l" fails, which is fine.)
current=$(crontab -l 2>/dev/null || true)
if grep -qF "$repo/pi/update.sh" <<<"$current"; then
    { grep -vF "$repo/pi/update.sh" <<<"$current" || true; } | crontab -
    echo "Turned off the automatic 2-minute update check."
fi

ts_ip=$(tailscale ip -4 2>/dev/null | head -1 || true)
echo
echo "Done. '$project' is at:"
echo "  http://$(hostname).local:$port   (same Wi-Fi)"
[ -n "$ts_ip" ] && echo "  http://$ts_ip:$port   (anywhere, with Tailscale on)"

others=$(docker ps --format '{{.Label "com.docker.compose.project"}}|{{.Names}}|{{.Ports}}' \
         | awk -F'|' -v me="$project" '$1 != me { print "  " $2 "  " $3 }')
if [ -n "$others" ]; then
    echo
    echo "Other things running in Docker on this Pi (this project avoided their ports):"
    echo "$others"
fi
echo
echo "To get the latest version from GitHub:  cd $repo && bash pi/update.sh"
