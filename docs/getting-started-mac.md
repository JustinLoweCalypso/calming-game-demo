# Getting started (Mac + iPhone)

Things to set up once, in this order. About 20 minutes.

## 1. GitHub account
1. Go to **github.com** → **Sign up**. Use your personal email and choose a username you're happy for others to see.
2. Turn on two-factor authentication when asked (Settings → Password and authentication). An authenticator app or a passkey is best.

## 2. Claude Code (included with Claude Pro)
1. Open **claude.ai/code** in your browser and sign in with your Claude account.
2. When asked, **connect GitHub**. This lets Claude Code read and change the repositories you choose, and nothing else.
3. In Claude Code, pick a repository and type what you want, in plain English. Claude makes the change on a separate branch and opens a **pull request** (a "proposed change") on GitHub for you to look at and merge.

## 3. Your own copy of the starter
1. Open the starter repository (the link Justin sends) → **Use this template → Create a new repository**.
2. Name it (e.g. `calm-dots`), choose **Public**, and click **Create**.

## 4. Tailscale (reach your Pi from your phone, anywhere)
1. Install **Tailscale** on your **iPhone** (App Store) and **Mac** (Mac App Store or tailscale.com/download).
2. Sign in with **GitHub** (the account from step 1), so it's one login for both.
3. Your Pi joins the same account during setup. It then shows up in the Tailscale app, and its `http://100.x.y.z:8080` address (or the port `install.sh` printed) works from your phone even on mobile data.
4. Optional: in the Tailscale admin console, **share** your Pi with Justin so he can help remotely.

## 5. GitHub Desktop (optional, to see files on your Mac)
1. Install it from **desktop.github.com** and sign in with GitHub.
2. **File → Clone repository** → pick your repo.
3. Click **Fetch origin**, then **Pull**, to get the latest changes.
4. Open `site/index.html` in a browser to try it on the Mac.

## Words you'll hear
| Word | Means |
|---|---|
| **Repository (repo)** | A project folder on GitHub, with its full history. |
| **Commit** | A saved change, with a short note. |
| **Branch** | A separate line of work, so changes don't touch the real thing until you're ready. |
| **Pull request (PR)** | "Here's my change. Have a look and merge it if you're happy." |
| **Merge** | Accept the change into `main`. Your Pi picks it up when you run `bash pi/update.sh` on it. |
| **Tailscale / tailnet** | A private network between your own devices, wherever they are. |
