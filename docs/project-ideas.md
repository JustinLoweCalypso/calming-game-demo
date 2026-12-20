# Project ideas

Copy a prompt into Claude Code, then keep going one small change at a time ("make it slower", "softer colours", "add a level"). Small steps are easier to check and undo.

## 1. A calming colour game (great first project)
> Replace the home page with a calming, gentle game for my phone. Soft pastel dots on a calm background. Each round shows a small target pattern of coloured dots; I tap dots on the board to match it. Rounds are short (under a minute), there's no timer pressure, and every 3 rounds it levels up a little (more dots, then more colours, then gentle movement). Keep a score and my best score in localStorage, show "Level N" and a soft animation when I complete a round. Add a quiet "Breathe" screen between levels: a dot that slowly grows and shrinks for 3 breaths. Make it work well on a phone, respect reduced-motion, and keep it all in plain HTML/CSS/JS.

**Follow-ups:**
- "Add a second game mode: sort the dots by colour, from lightest to darkest, by dragging them."
- "Add a settings button: colour themes (ocean, forest, sunset), sound on or off, animation speed."
- "Add soft sounds with the Web Audio API: a gentle chime when a round is complete."
- "Add a home screen with big buttons for each mode, and my best scores."
- "Make it installable on my iPhone home screen (a web app manifest and icon)."
- "Add an **ambient mode** for a TV (open it with `?ambient`): no tapping needed, with slowly drifting, softly changing dot patterns, like a calming screensaver." (Pairs with kiosk mode in pi-setup.md.)

## 2. Weather in three cities (the next step up: data and charts)
Compare the weather in **Brisbane, Perth and Helsinki** on charts. The page asks **Open-Meteo** (free, no sign-up) for the forecast and recent history.
> Make a page that compares the weather in Brisbane, Perth and Helsinki. Use the Open-Meteo API (no key needed) to get hourly temperature and rain for the past 7 days and next 3 days. Show a line chart per measure, with the three cities in different colours (use Chart.js from a CDN with a pinned version). Show the current temperature and a little icon for each city at the top. Times in each city's own time zone.

**Later, when you want to learn more:** keep your *own* history on the Pi in a small database and graph it with **Grafana**. That's a bigger step: a scheduled collector, a database and a dashboard, all running in Docker on the Pi. Ask Claude Code to plan it with you first ("Plan, don't code yet: how would I collect weather every hour on my Pi into a database and show it in Grafana?").

## 3. Other quick ones
- A **"what should we cook?"** picker: a list of meals, and a big button that picks one with a fun animation.
- A **countdown page** to a trip, with photos.
- A **habit tracker**: tap a day to mark it done, with streaks, saved on the phone.
