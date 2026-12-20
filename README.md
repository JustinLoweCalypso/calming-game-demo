# Pi web starter

A template for building a small website with **Claude Code** and running it on a **Raspberry Pi** at home. You can open it from your phone anywhere with **Tailscale**.

```
 You ──ask──► Claude Code (claude.ai/code) ──pull request──► GitHub ──merge──► main
                                                                              │
 Your phone ◄── Tailscale ── Raspberry Pi (checks GitHub every 2 min, serves site/) ◄┘
```

## Start your own copy
1. Click **Use this template → Create a new repository**. Give it a name (e.g. `calm-dots`) and choose **Public**. Public is simplest: the Pi can download it without keys. Keep secrets out of it; there aren't any.
2. Open **claude.ai/code**, connect GitHub if asked, pick your new repo, and describe what you want. See [docs/project-ideas.md](docs/project-ideas.md) for ideas.
3. Claude Code makes the change and opens a **pull request**. Have a look, then click **Merge** on GitHub.
4. Within 2 minutes it's live on your Pi.

## Put it on a Pi (once)
Set the Pi up with [docs/pi-setup.md](docs/pi-setup.md) (flash, SSH, Tailscale, Docker). Then, on the Pi:
```bash
git clone https://github.com/<your-github-name>/<your-repo>.git && cd <your-repo> && bash pi/install.sh
```
It prints the address to open. If you made the repo **private**, the Pi needs a read-only "deploy key" to download it; ask for help with that.

## What's where
| Path | What |
|---|---|
| `site/` | The website. This is what you (and Claude) change. |
| `CLAUDE.md` | Notes that Claude Code reads first: how this project works and its rules. |
| `docker-compose.yml`, `pi/` | Keeps it running on the Pi. Leave these alone unless something's wrong. |
| `docs/` | Setup guides and ideas. |

## Handy on the Pi
```bash
tail -n 20 ~/<your-repo>/update.log          # when it last updated
cd ~/<your-repo> && docker compose ps        # is the web server running?
cd ~/<your-repo> && bash pi/update.sh        # update right now instead of waiting
```

## Open it on your Mac (optional)
Install **GitHub Desktop**, then choose **File → Clone repository** and pick your repo. Double-click `site/index.html` to open it in a browser. Use **Fetch origin / Pull** to get Claude's latest changes.
