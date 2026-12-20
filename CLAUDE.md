# About this project (read me first, Claude)

A small website that runs on a Raspberry Pi at home. The person working on it is **new to coding**: explain what you changed in plain words, keep changes small, and suggest one next idea at the end.

## How it works
- Everything visible is in **`site/`**: plain HTML, CSS and JavaScript. No build step, no frameworks, no npm. `site/index.html` is the home page; more files (e.g. `site/game.js`, `site/style.css`) are fine.
- The Pi serves `site/` with nginx (see `docker-compose.yml`) and pulls new commits from GitHub **only when the person runs `bash pi/update.sh` on the Pi** (there is no automatic check). So merging to `main` and then running that command publishes the change.
- Several projects made from this starter can share one Pi: `pi/install.sh` gives each its own Docker name (from its folder) and a free port, saved in `.env` on the Pi. Don't hard-code port 8080 in the site or docs.
- People mostly open it **on a phone**: design mobile-first, use big touch targets, and make sure it works with touch as well as a mouse.

## Rules
- Keep it **static**: no server code, no database, no secrets or API keys in the repo. To save data (scores, settings), use `localStorage` in the browser.
- Only use libraries if really needed, and then from a CDN with a pinned version (e.g. `https://cdn.jsdelivr.net/npm/<lib>@<exact version>/...`).
- Respect `prefers-reduced-motion` and keep colours readable in light and dark mode.
- **Don't change `pi/` or `docker-compose.yml`** unless asked: they keep the Pi running.
- Before finishing: open the page in a headless browser if you can (or at least check the HTML is valid and there are no JavaScript errors), and describe what the person should see.
- Commit with a short, friendly message. Work on a branch and open a pull request so the person can review and merge it.
