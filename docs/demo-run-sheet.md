# Demo run sheet (presenter's notes)

About 90 minutes, with a Mac, an iPhone, a prepared Pi, and Wi-Fi.

## Before the day (presenter)
- [ ] Mark this repository as a template: GitHub → **Settings → General → tick "Template repository"**.
- [ ] Flash and prepare the Pi with [pi-setup.md](pi-setup.md) **steps 0–4 and 6–7**:
  - hostname e.g. `madison-pi`, her own username, time zone `Australia/Brisbane`
  - Wi-Fi for *this* house for the demo
  - her Brisbane Wi-Fi added if she knows it (step 4), **plus** the phone-hotspot fallback
- [ ] **Leave Tailscale (step 5) for the day.** The Pi should join *her* tailnet, so she signs in.
- [ ] Check `docker run --rm hello-world` works on the Pi.
- [ ] Ask her to bring her Mac and iPhone, and her Claude Pro login.

## Rehearsal (presenter, on your own)
Run the whole "On the day" section with **your own** accounts, timing each step and noting anything unexpected.
- **Repo:** "Use this template" into your account as e.g. `rehearsal-calm-dots` (Public).
- **Claude Code:** your own claude.ai/code. You're already connected to GitHub, so you won't see the first-time "connect GitHub" screens Madison will. Watch for them on the day, and give the Claude GitHub app access to her new repo.
- **Tailscale:** join the Pi to *your* tailnet for the rehearsal.
- **Not rehearsable with your accounts:** GitHub sign-up and two-factor, first-time Tailscale sign-in on her iPhone and Mac. Allow 5 extra minutes for these.

**Reset afterwards** (so the Pi is clean for her tailnet and repo). On the Pi:
```bash
cd ~/rehearsal-calm-dots && docker compose down && crontab -l | grep -v pi/update.sh | crontab - ; cd ~ && rm -rf ~/rehearsal-calm-dots
```
```bash
sudo tailscale logout
```
Then: in your Tailscale admin, remove the Pi from **Machines**, and on GitHub delete `rehearsal-calm-dots` (Settings → Danger zone). Re-flashing the card from scratch is the alternative if you'd rather start completely fresh.

## On the day
1. **Accounts (15 min):** follow [getting-started-mac.md](getting-started-mac.md) steps 1–2 and 4 on her Mac and iPhone: GitHub, Claude Code connected to GitHub, Tailscale on both.
2. **Her repo (5 min):** **Use this template**, name it e.g. `calm-dots`, Public.
3. **Pi joins her tailnet (5 min):** on the Pi, run `sudo tailscale up` and open the link on her Mac, signed in with her GitHub. Then disable key expiry for the Pi in her admin console.
4. **Deploy (5 min):** on the Pi:
   ```bash
   git clone https://github.com/<her-username>/calm-dots.git && cd calm-dots && bash pi/install.sh
   ```
   Then open the printed `100.x` address **on her iPhone**. She should see the "Hello from my Raspberry Pi" page.
5. **The fun part (30–45 min):** claude.ai/code → her repo → paste the calming-game prompt from [project-ideas.md](project-ideas.md).
   - Claude opens a pull request. Show her: the PR page → **Files changed** (no need to read it all) → **Merge**.
   - Count to 120, then refresh on her phone. 🎉
   - Do two or three follow-up prompts, so she feels the loop: ask, merge, see.
6. **GitHub Desktop (10 min, optional):** clone, Fetch/Pull, open `site/index.html` locally.
7. **Hand-over (5 min):**
   - Share the Pi with you (Tailscale admin → Machines → her Pi → Share).
   - Practise the phone-hotspot trick once: rename the phone, turn on the hotspot, watch the Pi appear.
   - Before boxing it up: `sudo poweroff`.

## If something goes wrong
| Problem | Try |
|---|---|
| Phone can't open the Pi's address | Is Tailscale **on** on the phone? Use the `100.x` address with the project's port (`install.sh` prints it; usually `:8080`). |
| Merged, but the page didn't change | On the Pi, run `bash pi/update.sh` in the repo folder. On the phone: pull to refresh. |
| `install.sh` says it can't talk to Docker | Log out and back in to the Pi (docker group). |
| Claude Code doesn't list her repo | In Claude Code's GitHub connection settings, give the Claude GitHub app access to that repo. |
| Page is blank after a change | Ask Claude Code: "The page is blank on my iPhone. Please find and fix the error." |
