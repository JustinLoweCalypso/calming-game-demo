# Raspberry Pi from zero (headless)

_Generic guide, 18 Dec 2026. Placeholders: `<hostname>`, `<user>`._

**You'll need:** a Raspberry Pi 4 (2 GB+ RAM) and its power supply, a microSD card (16 GB+; 32 GB "A1/A2" class is ideal), a card reader, and an Ethernet cable or Wi-Fi details.

## 0. Reusing a Pi that was used for something else
Wipe it completely (or use a fresh SD card and keep the old one as a backup); don't repurpose the old install. Old configs, saved Wi-Fi networks, keys and Tailscale identity all go with the card.
1. **Tailscale admin → Machines:** find the old machine (e.g. `cal-pi-lab1`) → **⋯ → Remove**. That revokes its access to your tailnet.
2. Re-flash the card (step 1). This erases everything on it.

## 1. Flash the card (on a PC or Mac)
1. Install **Raspberry Pi Imager** from raspberrypi.com/software.
2. **Device:** Raspberry Pi 4. **OS:** either
   - **Raspberry Pi OS (64-bit)** (with desktop). Choose this if it might ever drive a TV or monitor, e.g. kiosk mode (see "Kiosk" below). It still works headless over SSH exactly the same. Or:
   - *Raspberry Pi OS (other)* → **Raspberry Pi OS Lite (64-bit)**: no desktop, lightest, for headless-only use.

   **Storage:** the microSD card.
3. **Customise** (a wizard step in newer Imager versions; "Edit settings" in older ones):
   - **Hostname:** `<hostname>` (e.g. `madison-pi`). Lowercase, no spaces.
   - **Username and password:** `<user>` and a strong password. Store it in a password manager.
   - **Wi-Fi:** SSID and password for where it will run first. Set **Wi-Fi country** to `AU` (or `IE` in Ireland). Skip this if using Ethernet.
   - **Locale:** time zone (e.g. `Australia/Brisbane`, `Europe/Dublin`) and keyboard.
   - **Services / remote access:** **enable SSH** (password authentication is fine to start).
4. Write the card, put it in the Pi, power on, and wait **2–3 minutes** for the first boot.

## 2. Connect to it
From a Mac (Terminal) or Windows (PowerShell):
```bash
ssh <user>@<hostname>.local
```
Type `yes` to trust it the first time. If `.local` doesn't resolve, find the Pi's IP address in the router's device list and use `ssh <user>@<ip>` instead.

## 3. Update, and check it's 64-bit
```bash
sudo apt update && sudo apt full-upgrade -y && sudo reboot
```
Reconnect after a minute, then:
```bash
uname -m && free -h && df -h /
```
`uname -m` must print **`aarch64`**. If it prints `armv7l`, the 32-bit OS was flashed; re-flash with the 64-bit Lite image.

## 4. Extra Wi-Fi networks (e.g. the Pi will move to another house)
While it's still reachable, add the destination's Wi-Fi so it connects there by itself:
```bash
sudo nmcli connection add type wifi con-name home-wifi ssid "<their-SSID>" wifi-sec.key-mgmt wpa-psk wifi-sec.psk "<their-password>"
```
```bash
nmcli connection show
```
Raspberry Pi OS (Bookworm or later) keeps every saved network and joins whichever one is in range. Taking an Ethernet cable as a backup is a good idea.

### Fallback: the phone-hotspot trick (Wi-Fi details unknown in advance)
Before the Pi leaves, give it a "setup" network that the owner's phone can imitate later:
```bash
sudo nmcli connection add type wifi con-name phone-setup ssid "<hostname>-setup" wifi-sec.key-mgmt wpa-psk wifi-sec.psk "<setup-password>" connection.autoconnect-priority -10
```
(Low priority: real home networks win whenever they're in range.)

At the new place:
1. **On an iPhone:** Settings → General → About → **Name** → set it to `<hostname>-setup`. An iPhone's hotspot uses the phone's name as the Wi-Fi name. Then go to Settings → **Personal Hotspot**: set the Wi-Fi password to `<setup-password>`, turn on **Maximize Compatibility**, and turn **Allow Others to Join** on. (Android: Settings → Hotspot → set the name and password directly.)
2. Power on the Pi near the phone and wait 2–3 minutes. It joins the hotspot, and Tailscale connects over the phone's data.
3. From a laptop (on the hotspot or anywhere with Tailscale): `ssh <user>@<hostname>` → `sudo nmtui` → **Activate a connection** → pick the home Wi-Fi → enter its password.
4. Turn the hotspot off, rename the phone back, and power-cycle the Pi. It now joins the home Wi-Fi by itself.

Gotcha: an iPhone's default name like "Madison's iPhone" uses a curly apostrophe (’), which is easy to get wrong when typed into the Pi. That's why we rename the phone to something plain.

## 5. Tailscale (reach it from anywhere)
```bash
curl -fsSL https://tailscale.com/install.sh | sh
```
```bash
sudo tailscale up
```
Open the printed link and sign in **with the account whose tailnet the Pi should join** (the owner's own account, unless agreed otherwise). Then:
```bash
tailscale ip -4
```
In the Tailscale admin console you can **disable key expiry** for the Pi (Machines → ⋯), so it doesn't drop off after 180 days.

## 6. Docker (for projects that run in containers)
```bash
curl -fsSL https://get.docker.com | sh
```
```bash
sudo usermod -aG docker $USER
```
Log out and back in (`exit`, then `ssh` again), then test:
```bash
docker run --rm hello-world
```

## 7. Git
```bash
sudo apt install -y git && git config --global user.name "<Name>" && git config --global user.email "<email>"
```

## 8. Good habits
- **Automatic security updates:** `sudo apt install -y unattended-upgrades`
- **Shut down properly** before unplugging: `sudo poweroff`. Pulling the power mid-write can corrupt an SD card.
- **Back up** anything you care about off the card. SD cards wear out.

## Kiosk: show a page full-screen on a TV (desktop edition only)
Plug in HDMI (use the port next to the power socket, HDMI0). Then on the Pi:
1. `sudo raspi-config` → **System Options → Boot / Auto Login → Desktop Autologin**. Then **Display Options → Screen Blanking → No**.
2. Make the browser open the page full-screen at login. Use your project's port if it isn't 8080 (`install.sh` prints it):
   ```bash
   mkdir -p ~/.config/labwc && echo 'chromium --kiosk --noerrdialogs --disable-infobars --disable-session-crashed-bubble http://localhost:8080 &' >> ~/.config/labwc/autostart
   ```
3. `sudo reboot`. The page should fill the screen. To leave kiosk mode, press **Alt+F4** (with a keyboard), or remove that line from `~/.config/labwc/autostart`.
4. **No TV attached?** Booting to text only saves memory: `sudo raspi-config` → **System Options → Boot / Auto Login → Console Autologin**.

_Checked against Raspberry Pi OS with the labwc desktop. If the browser command is `chromium-browser` on your image, use that name instead._

## Known gotchas
| Symptom | Cause / fix |
|---|---|
| `ssh: Could not resolve hostname <hostname>.local` | Some networks block mDNS. Use the IP from the router, or the Tailscale IP. |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` after re-flashing | Expected, because the Pi has a new identity. Run `ssh-keygen -R <hostname>.local` (and `-R <ip>`) on your computer, then connect again. |
| `permission denied ... docker.sock` | You haven't logged out and back in since `usermod -aG docker`. |
| Pi not on Wi-Fi at the new location | Its network wasn't added (step 4). Plug in Ethernet, SSH in, and add it. |
| Shared Pi unreachable for a friend on Tailscale | Tailscale knows people by their **login identity** (e.g. `Name@github`), not their email. Use the identity shown in the Share dialog. |
