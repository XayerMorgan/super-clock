# SUPER CLOCK — User Guide & Help

Welcome to **SUPER CLOCK**, a precision horological clock, multi-timer, stopwatch, world-map solar tracker, and real-time night sky planisphere built for Windows, macOS, and the web.

---

## 1. Quick Start

### Windows Desktop App (`.exe`)
- Double-click **`SuperClock-Windows-Portable.exe`** (available from the GitHub **Releases** tab or `dist/` after building with `npm run build:win`). No installation required.
- Drag the top-left **SUPER CLOCK** title area (or the entire bar in **Micro Pill** mode) to move the window anywhere on your desktop.
- Resize any corner or edge freely, or press **`M`** to snap between the four built-in size modes.

### macOS Desktop App (`.dmg` / `.app`)
- Download **`SuperClock-macOS-universal.dmg`** (or `.zip`) from GitHub **Releases** (or build locally on macOS with `npm run build:mac`).
- Drag **Super Clock.app** into your **Applications** folder.
- **First Launch (Gatekeeper):** Because the app is open-source and not notarized with a paid Apple Developer ID, right-click (Control-click) **Super Clock.app** → **Open** → **Open** on first run (or run `xattr -cr "/Applications/Super Clock.app"` in Terminal).
- Drag the top-left **SUPER CLOCK** title area (or the entire bar in **Micro Pill** mode) to move the window, and press **`P`** to pin it above all other apps and across macOS Spaces.

### Browser / HTML Mode
- Open [`app/index.html`](app/index.html) directly in any modern browser, or serve `app/` locally (e.g., `python -m http.server 8765 -d app`).
- All settings, timers, cities, and custom background photos are stored locally in your browser/app `localStorage`.

---

## 2. Modes (`1` – `5`)

| Key | Mode | What It Does |
| --- | --- | --- |
| **`1`** | **Clock** | Displays your chosen clock face plus the 6-card telemetry dock (Weather, Today, Solar Sunrise/Sunset, Lunar Cycle, Season, and Allergy/AQI/UV). |
| **`2`** | **Timers** | Run multiple named countdown timers simultaneously. Pick a quick preset (`1m`–`1h`, Pomodoro) or create a custom `H:M:S` timer. Active timers automatically appear in the **Micro Pill** overlay. |
| **`3`** | **Stopwatch** | High-precision millisecond stopwatch with Lap/Split recording, automatic fastest (green) and slowest (red) lap highlighting, and one-click **Copy Laps**. |
| **`4`** | **World** | Live World Map with an astronomical **Follow-the-Sun** arc, curved **Day/Night Terminator** shadow, non-overlapping city pins with leader lines, and an interactive **Time Scrubber** (`-12h` to `+12h`). |
| **`5`** | **Sky** | Real-time **Night Sky Planisphere** calculated for your weather location's exact latitude & longitude and **Local Sidereal Time (LST)**. Includes 65 bright stars, 14 constellations, live Sun/Moon altitude, cloud cover viewing rating, and a Sky Time Scrubber. |

---

## 3. Clock Faces (`F` to cycle)

1. **Chronograph** — Luxury Swiss-style analog dial with 60fps Hi-Beat sweep (or 1Hz quartz tick), luminous indices, date aperture, and a live Day-Progress subdial.
2. **Kinetic Flip** — Mechanical split-flap flip cards with animated digit transitions.
3. **Orbital Solar** — Concentric glowing arcs for hours, minutes, and seconds.
4. **Editorial** — High-contrast architectural typography with date, ISO week number, and live seconds progress bar.
5. **Word Matrix** — Illuminated 11×10 typographic word clock.

---

## 4. Appearance, Themes & Custom Photo Background (`S` for Settings)

- **8 Studio-Grade Local Chimes (Cross-Platform macOS & Windows):** Powered by bundled offline MP3 audio (zero runtime network calls). Choose **Warm Parlor Westminster (Soft)**, **Soft Cathedral Winchester (Mellow)**, **Winchester Grandfather (Bold)**, **Westminster Big Ben (Bold)**, **Zen Singing Bowl**, **Crystal Chime**, **Horological Bell**, or **Modern Pulse** in Settings (`S`). Enable **Hourly Chime**, **Quarter-Hour Chimes (`:15`, `:30`, `:45`)**, **Grandfather Hour Strikes (1–12 Bongs)**, **Quiet Hours (10 PM – 7 AM)**, and adjust **Chime Volume** with live **Test Quarter** and **Test Hour + Bong** buttons.
- **5 Built-in Themes (`T` to cycle):** `Obsidian`, `Braun`, `Cyber HUD`, `Solaris VFD`, and `Arctic`.
- **Custom Photo Background (100% Local):**
  - Open **Settings** (`S` or gear icon) → **Choose Photo…**, or **drag and drop any image file** (`.jpg`, `.png`, `.webp`, `.avif`) directly onto the Super Clock window.
  - Fine-tune legibility with the **Backdrop Dim** (`0%`–`85%`) and **Backdrop Blur** (`0px`–`24px`) sliders.
  - Click **Remove** anytime to return to the theme's ambient background.

---

## 5. Window, Startup & System Tray Controls

| Control | Shortcut | Behavior |
| --- | --- | --- |
| **Always on Top** (Pin icon) | **`P`** | Locks Super Clock above all other applications (`screen-saver` z-order in the desktop app, plus all macOS Spaces). |
| **Keep Awake** (Sun icon) | **`K`** | Prevents display sleep/screensaver (`powerSaveBlocker` in the desktop app, Screen Wake Lock API in browser). |
| **Size Modes** (Layout icon) | **`M`** | Cycles between **Micro Pill** (clean capsule-clipped `336×76` floating HUD bar with active timer + live weather), **Compact** (`390×480` widget), **Standard** (`1040×720`), and **Zen Fullscreen**. |
| **Overlay Opacity** | Settings slider | Smoothly fades window transparency from `100%` down to `35%`. |
| **Run on Startup** | Settings → Desktop & Startup | Automatically launches Super Clock when you sign in to Windows or macOS (supports persistent Windows portable `.exe` paths). |
| **Keep in System Tray** | Settings → Desktop & Startup | Shows a tray icon with left-click show/hide and a right-click menu (Size Modes, Always on Top, Keep Awake, Run on Startup, Quit). Closing or minimizing hides to the tray instead of quitting. |

---

## 6. Keyboard Shortcuts Reference

- **`1`–`5`**: Switch between Clock, Timers, Stopwatch, World, and Sky
- **`F`**: Cycle Clock Face
- **`T`**: Cycle Theme Palette
- **`M`**: Cycle Window Size Mode (`Micro` → `Compact` → `Standard` → `Zen`)
- **`I`**: Collapse / Expand the bottom Telemetry Info Cards to maximize clock size
- **`P`**: Toggle Always on Top
- **`K`**: Toggle Keep Screen Awake
- **`S`**: Open / Close Settings Drawer
- **`H`** / **`?`** / **`F1`**: Open / Close built-in searchable Help Center
- **`Space`**: Start / Pause active Timer or Stopwatch
- **`Esc`**: Dismiss active Alarm, close Help/Settings, or exit Zen Fullscreen

---

## 7. Weather, Allergy & Sky Data (Privacy-First)

- **Zero API keys & zero tracking**: Weather, sunrise/sunset, cloud cover, US AQI, UV index, and pollen levels (Grass, Ragweed, Birch, Alder, Mugwort, Olive) are fetched directly from the public, privacy-friendly [Open-Meteo](https://open-meteo.com/) APIs.
- **Set Any City**: Click the map-pin icon on the Weather card (or open Settings → **Weather Location**) and type any city name. Both the Weather/Allergy cards and the **Night Sky Planisphere** immediately update to that city's coordinates.
- **Offline Support**: All clock faces, timers, stopwatch, chimes, world timezones, solar terminator math, lunar phases, seasons, and star calculations run **100% locally** even without an internet connection.

---

## 8. Troubleshooting

- **Alarm sound didn't play in browser?** Browsers require one click/interaction before playing Web Audio. Click **Test Chime** in the Timers tab to preview and unlock audio.
- **Weather shows "Local" or wrong city?** Open Settings (`S`) → **Weather Location**, enter your city name, and click **Set**.
- **Want to reset all preferences?** Clear site data / `localStorage` key `super_clock_state_v1` and reload.
