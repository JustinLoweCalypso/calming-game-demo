#!/usr/bin/env bash
# Gets the latest version from GitHub and applies it. Run it by hand when you want an update:  bash pi/update.sh
# A change to the site/ folder shows up straight away (it's served straight from disk);
# a change to how the server runs (docker-compose.yml, pi/nginx.conf, pi/install.sh) re-runs the setup.
set -euo pipefail
cd "$(dirname "$0")/.."

branch=$(git rev-parse --abbrev-ref HEAD)
git fetch --quiet origin "$branch"
local_rev=$(git rev-parse HEAD)
remote_rev=$(git rev-parse "origin/$branch")
if [ "$local_rev" = "$remote_rev" ]; then
    echo "Already up to date ($branch, ${local_rev:0:7})."
    exit 0
fi

changed=$(git diff --name-only "$local_rev" "$remote_rev")
if ! git merge --ff-only --quiet "origin/$branch"; then
    echo "$(date '+%F %T') local changes block the update; run 'git status' on the Pi" >&2
    exit 1
fi
echo "$(date '+%F %T') updated ${local_rev:0:7} -> ${remote_rev:0:7}"

if echo "$changed" | grep -qE '^(docker-compose\.yml|pi/nginx\.conf|pi/install\.sh)$'; then
    bash pi/install.sh
    docker compose restart web
    echo "$(date '+%F %T') web server restarted"
fi
