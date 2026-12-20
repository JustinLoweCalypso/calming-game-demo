# Pi web starter

A template for building a small website with **Claude Code** and running it on a **Raspberry Pi** at home. You can open it from your phone anywhere with **Tailscale**.

```
 You ──ask──► Claude Code (claude.ai/code) ──pull request──► GitHub ──merge──► main
                                                                              │
 Your phone ◄── Tailscale ── Raspberry Pi (bash pi/update.sh, serves site/)  ◄┘
```

## Start your own copy
1. Click **Use this template → Create a new repository**. Give it a name (e.g. `calm-dots`) and choose **Public**. Public is simplest: the Pi can download it without keys. Keep secrets out of it; there aren't any.
2. Open **claude.ai/code**, connect GitHub if asked, pick your new repo, and describe what you want. See [docs/project-ideas.md](docs/project-ideas.md) for ideas.
3. Claude Code makes the change and opens a **pull request**. Have a look, then click **Merge** on GitHub.
4. On the Pi, run `bash pi/update.sh` in the repo folder. It's live straight away.

## Put it on a Pi (once)
Set the Pi up with [docs/pi-setup.md](docs/pi-setup.md) (flash, SSH, Tailscale, Docker). Then paste this into an SSH session on the Pi, with your names filled in. It downloads the project (or updates it, if it's already there) and starts it:
```bash
cd ~ && \
if [ -d <your-repo>/.git ]; then
  cd <your-repo> && bash pi/update.sh
else
  git clone https://github.com/<your-github-name>/<your-repo>.git && cd <your-repo>
fi && \
bash pi/install.sh
```
It prints the address to open.

**More than one project on the same Pi?** That's fine. Each project gets its own folder, its own name in Docker, and the first free port from 8080 up (it skips ports any other app is using). The port is saved in the project's `.env` file, so it stays the same next time. `install.sh` lists the other sites it found, and `docker ps` shows everything running.

**Updates are on demand:** the Pi doesn't check GitHub by itself. Run `bash pi/update.sh` in the project folder when you want the latest version. If you made the repo **private**, the Pi needs a read-only "deploy key" to download it; ask for help with that.

## What's where
| Path | What |
|---|---|
| `site/` | The website. This is what you (and Claude) change. |
| `CLAUDE.md` | Notes that Claude Code reads first: how this project works and its rules. |
| `docker-compose.yml`, `pi/` | Keeps it running on the Pi. Leave these alone unless something's wrong. |
| `docs/` | Setup guides and ideas. |

## Handy on the Pi
```bash
cd ~/<your-repo> && docker compose ps        # is the web server running? (shows its port)
docker ps                                    # every site and app running in Docker on this Pi
cd ~/<your-repo> && bash pi/update.sh        # get the latest version from GitHub
```

## Open it on your Mac (optional)
Install **GitHub Desktop**, then choose **File → Clone repository** and pick your repo. Double-click `site/index.html` to open it in a browser. Use **Fetch origin / Pull** to get Claude's latest changes.
