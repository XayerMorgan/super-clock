<p align="center">
  <img src="app/icon.png" alt="SUPER CLOCK Icon" width="110" />
</p>

<h1 align="center">SUPER CLOCK</h1>

<p align="center">
  <strong>A flagship horological clock, multi-timer, stopwatch, live Follow-the-Sun world map, and real-time location-based night sky planisphere for Windows, macOS &amp; Web.</strong><br/>
  <em>Local-first · Privacy-preserving · Zero API keys · Zero accounts · MIT Licensed</em>
</p>

<p align="center">
  <a href="https://github.com/XayerMorgan/super-clock/releases"><img src="https://img.shields.io/badge/Download-Windows%20Portable%20.EXE-f59e0b?style=for-the-badge&logo=windows" alt="Download Windows Portable EXE" /></a>
  <a href="https://github.com/XayerMorgan/super-clock/releases"><img src="https://img.shields.io/badge/Download-macOS%20Universal%20.DMG-38bdf8?style=for-the-badge&logo=apple" alt="Download macOS Universal DMG" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge" alt="MIT License" /></a>
  <a href="HELP.md"><img src="https://img.shields.io/badge/Docs-User%20Guide-22c55e?style=for-the-badge" alt="User Guide" /></a>
  <a href="FAQ.md"><img src="https://img.shields.io/badge/Docs-FAQ-a78bfa?style=for-the-badge" alt="FAQ" /></a>
</p>

---

![SUPER CLOCK — Obsidian Chronograph & Live Telemetry Dock](docs/screenshot-clock.png)

---

## Why SUPER CLOCK?

Most desktop clocks are ugly, barebones, ad-ridden, or locked behind cloud accounts. **SUPER CLOCK** was built from the ground up to feel like a luxury horological instrument fused with a futuristic desktop HUD:

- **Zero clutter when you want focus:** Press **`I`** (or click **Hide Info**) to collapse all 6 telemetry cards into a sleek single-line summary pill and maximize the clock dial.
- **Float it anywhere:** Pin it **Always on Top** (`P`), prevent display sleep with **Keep Awake** (`K`), fade opacity (`35%`–`100%`), shrink it to a crisp capsule-clipped **Micro Pill** floating HUD that automatically shows active countdown timers + live weather, or keep it tucked in the **System Tray** with **Run on Startup**.
- **100% local & private:** Everything runs locally in your browser or portable Windows `.exe`. Custom photo backgrounds never leave your device. Live weather, cloud cover, AQI, UV, and pollen come straight from [Open-Meteo](https://open-meteo.com/) with zero API keys.

---

## Visual Gallery

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-clock-collapsed.png" alt="Collapsed Info Dock — Maximized Chronograph Dial" /><br/>
      <strong>Maximized Dial (Collapsed Info Dock — <code>I</code>)</strong><br/>
      <sub>Collapses all 6 info cards into a slim bottom summary pill</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-braun-flip.png" alt="Braun Theme — Kinetic Flip Clock" /><br/>
      <strong>Braun Theme &amp; Kinetic Flip Face (<code>T</code> / <code>F</code>)</strong><br/>
      <sub>5 luxury themes + 5 precision clock faces</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-world.png" alt="World Map with Live Follow-the-Sun Solar Terminator" /><br/>
      <strong>World Map &amp; Follow-the-Sun Arc (<code>4</code>)</strong><br/>
      <sub>Real-time curved night terminator, zero-overlap pins &amp; ±12h Time Scrubber</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-sky.png" alt="Location-Based Night Sky Planisphere" /><br/>
      <strong>Night Sky Planisphere (<code>5</code>)</strong><br/>
      <sub>Live Local Sidereal Time star dome, 14 constellations, Moon/Sun &amp; cloud cover</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-settings.png" alt="Appearance, Desktop Startup, System Tray & Grandfather Clock Chimes" /><br/>
      <strong>Desktop Startup, System Tray &amp; Grandfather Chimes (<code>S</code>)</strong><br/>
      <sub>Run on Startup, Keep in System Tray, 8 local chimes, quarter-hour melodies &amp; quiet hours</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-timers.png" alt="Multi-Timer View with Local Chimes" /><br/>
      <strong>Multi-Timers &amp; Local Chimes (<code>2</code>)</strong><br/>
      <sub>Run multiple named timers simultaneously with instant presets &amp; Micro Pill sync</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <br/>
      <img src="docs/screenshot-micro-pill.png" alt="Micro Pill Floating Desktop HUD" width="336" /><br/>
      <strong>Micro Pill Floating HUD (<code>M</code>)</strong><br/>
      <sub>True capsule-clipped transparent pill with live timer countdown, synced weather &amp; one-click expand</sub>
    </td>
  </tr>
</table>

---

## Feature Highlights

### 5 Precision Clock Faces (`F` to cycle)
1. **Chronograph** — Swiss-inspired SVG dial with 60fps Hi-Beat sweep (or 1Hz quartz toggle), luminous indices, date aperture, and a live **Day-Progress** subdial.
2. **Kinetic Flip** — Mechanical split-flap flip cards with animated digit flips.
3. **Orbital Solar** — Concentric glowing hour, minute, and second arcs.
4. **Editorial** — Architectural big-type display with ISO week number and seconds progress bar.
5. **Word Matrix** — Illuminated 11×10 typographic word clock.

### 5 Handcrafted Themes (`T` to cycle) + Custom Photo Backgrounds
- Themes: **Obsidian**, **Braun**, **Cyber HUD**, **Solaris VFD**, and **Arctic**.
- **Custom Photo Background:** Open Settings (`S`) → **Choose Photo…** or simply **drag and drop any image** straight onto the window. Includes **Backdrop Dim** (`0%`–`85%`) and **Backdrop Blur** (`0px`–`24px`) sliders.

### Collapsible 6-Card Telemetry Dock (`I` to toggle)
- **Weather & Temperature:** Live °F/°C toggle, feels-like, wind speed, condition icon, and custom city search.
- **Today:** Date, Day-of-Year, and ISO Week number.
- **Solar:** Local Sunrise & Sunset times.
- **Lunar Cycle:** 100% local astronomical phase calculation with a geometric **SVG Moon Phase Disc**, illumination %, and countdown to the next Full Moon.
- **Season:** Hemisphere-aware (Northern/Southern) season progress bar and countdown to the next Solstice or Equinox.
- **Allergy & Air Quality:** Live pollen risk (**Grass, Ragweed, Birch, Alder, Mugwort, Olive**) with Low/Moderate/High badge, **US AQI**, and **UV Index**.

### World Clock, Night Sky, Timers & Stopwatch
- **World Clock (`4`):** 40+ global cities, live 24h daylight strips, real-time **Follow-the-Sun Solar Terminator Map** with 16-slot anti-overlap pin placement + leader lines, and a `±12h` **Time Scrubber**.
- **Night Sky Planisphere (`5`):** Real-time overhead star dome for your weather location's exact `lat/lon` and **Local Sidereal Time (LST)**, 65 bright stars, 14 constellations, live Moon/Sun altitude, Open-Meteo cloud cover viewing score, and Sky Time Scrubber.
- **Multi-Timers &amp; Grandfather Clock Chimes (`2` &amp; `S`):** Simultaneous named timers, quick presets (`1m`–`1h`, Pomodoro), custom `H:M:S`, plus **8 bundled offline studio-grade MP3 chimes** (*Warm Parlor Westminster Soft, Soft Cathedral Winchester Mellow, Winchester Grandfather Bold, Westminster Big Ben Bold, Zen Singing Bowl, Crystal Chime, Horological Bell, Modern Pulse*), quarter-hour melodies (`:15`, `:30`, `:45`), 1–12 hour bongs, volume control, and Quiet Hours (10 PM – 7 AM).
- **Stopwatch (`3`):** Millisecond precision (`performance.now()`) with laps/splits, fastest/slowest lap highlighting, and one-click copy.
- **In-App Searchable Help Center (`?` / `H` / `F1`):** Built-in tabbed guide with instant search and one-click preference reset.

### Native Desktop Overlay, Startup & System Tray
- **Always on Top (`P`):** True topmost overlay (`screen-saver` z-order on Windows & all macOS Spaces).
- **Keep Awake (`K`):** Prevents display sleep (`powerSaveBlocker`).
- **4 Size Modes (`M`):** **Micro Pill** (Win32 capsule-clipped transparent floating HUD with zero background square), **Compact** (`390×480`), **Standard** (`1040×720`), and **Zen Fullscreen**.
- **Run on Startup:** Built-in toggle in **Settings (`S`) → Desktop & Startup** (persists the real path even for the Windows portable `.exe`).
- **Keep in System Tray:** Built-in toggle for a system tray icon with left-click show/hide, right-click quick controls (Size Modes, Always on Top, Keep Awake, Run on Startup, Quit), hide-to-tray on close/minimize, and single-instance focus.
- **Opacity Slider:** `35%`–`100%` native window transparency + frameless drag.

---

## Installation & Setup

### Option 1: Windows Portable `.exe` (Recommended — 10 Seconds)
1. Go to the **[Releases](https://github.com/XayerMorgan/super-clock/releases)** page.
2. Download **`SuperClock-Windows-Portable.exe`**.
3. Double-click to run! No installer or admin permissions needed.
   > *Note:* Because this is an open-source, unsigned executable, Windows SmartScreen may prompt on first run. Click **More info → Run anyway** (or build it yourself below).
4. *(Optional)* **Launch with Windows & System Tray:** Open **Settings (`S`) → Desktop & Startup** and toggle **Run on Startup** and/or **Keep in System Tray**.

### Option 2: macOS Universal App (`.dmg` / `.zip` — Apple Silicon & Intel)
1. Go to the **[Releases](https://github.com/XayerMorgan/super-clock/releases)** page.
2. Download **`SuperClock-macOS-universal.dmg`** (or **`SuperClock-macOS-universal.zip`**).
3. Open the `.dmg` and drag **Super Clock.app** into your **Applications** folder.
   > *Note:* Because this is an open-source, unsigned/ad-hoc-signed app, macOS Gatekeeper may warn on first launch. Right-click (Control-click) **Super Clock.app** in Applications → **Open** → **Open** (or run `xattr -cr "/Applications/Super Clock.app"` in Terminal, or build it yourself below).
4. *(Optional)* **Launch at Login & Menu Bar Tray:** Open **Settings (`S`) → Desktop & Startup** and toggle **Run on Startup** and/or **Keep in System Tray**.

### Option 3: Instant HTML / Browser Mode (Zero Install)
SUPER CLOCK is built **HTML-first** with zero frontend build dependencies:
```bash
git clone https://github.com/XayerMorgan/super-clock.git
cd super-clock
```
Then either:
- Open `app/index.html` directly in your browser, **or**
- Serve it locally:
  ```bash
  python -m http.server 8765 -d app
  ```
  and open `http://localhost:8765`.

### Option 4: Developer Setup & Build from Source (Windows & macOS)
**Prerequisites:** [Node.js 18+](https://nodejs.org/) and Git.

```bash
# 1. Clone the repository
git clone https://github.com/XayerMorgan/super-clock.git
cd super-clock

# 2. Install Electron & electron-builder
npm install

# 3. Run the desktop app in development mode (Windows or macOS)
npm start

# 4a. Build a standalone portable Windows .exe (run on Windows)
npm run build:win

# 4b. Build a standalone Universal macOS .app / .dmg / .zip (run on macOS)
npm run build:mac
```
Compiled executables are created in `dist/`:
```text
dist/SuperClock-Windows-Portable.exe      # Windows standalone portable .exe
dist/SuperClock-macOS-universal.dmg       # macOS Universal disk image (arm64 + x64)
dist/SuperClock-macOS-universal.zip       # macOS Universal archive
dist/mac-universal/Super Clock.app        # Unpacked macOS standalone app bundle
```

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `1` – `5` | Switch Mode (**Clock**, **Timers**, **Stopwatch**, **World**, **Sky**) |
| `F` | Cycle Clock Face |
| `T` | Cycle Theme Palette |
| `I` | Collapse / Expand Info Cards (Maximize Clock) |
| `M` | Cycle Window Size (**Micro Pill** / **Compact** / **Standard** / **Zen**) |
| `P` | Toggle **Always on Top** |
| `K` | Toggle **Keep Screen Awake** |
| `S` | Open / Close **Settings** Drawer |
| `H` / `?` / `F1` | Open / Close built-in **Help Center** |
| `Space` | Start / Pause active Timer or Stopwatch |
| `Esc` | Dismiss Alarm, close Help/Settings, or exit Zen Fullscreen |

---

## Project Structure

```text
super-clock/
├── app/
│   ├── index.html          # Standalone HTML-first application shell & Help Center
│   ├── styles.css          # 5 luxury themes, responsive layout, 3D flip & overlay styles
│   ├── app.js              # Horology, timers, chimes, Open-Meteo, World Map & Night Sky engine
│   ├── sounds/             # Bundled offline MP3 Grandfather Clock & alarm chimes
│   └── icon.png            # 256×256 Chronograph app & favicon icon
├── electron/
│   ├── main.js             # Cross-platform Electron shell (Always-on-Top, Keep Awake, Micro Pill clipping, Startup & System Tray)
│   └── preload.js          # Secure IPC contextBridge
├── build/
│   ├── icon.ico            # Multi-resolution Windows .exe icon (16–256px)
│   ├── icon.icns           # Multi-resolution macOS .app icon bundle
│   └── icon.png            # High-res icon source
├── docs/                   # README screenshots
├── HELP.md                 # Full user manual
├── FAQ.md                  # Frequently Asked Questions
├── LICENSE                 # MIT License
└── package.json            # Electron & Windows/macOS build config
```

---

## Documentation & Support

- **[User Guide (HELP.md)](HELP.md)** — Detailed walkthrough of every mode, overlay tip, and customization.
- **[Frequently Asked Questions (FAQ.md)](FAQ.md)** — Answers on SmartScreen, offline mode, privacy, astronomy accuracy, and troubleshooting.
- **In-App Help:** Press **`?`**, **`H`**, or **`F1`** anytime inside SUPER CLOCK.

---

## Privacy & License

- **Privacy:** 100% local execution. No analytics, no tracking, no user accounts, and no API keys. Optional weather, cloud cover, AQI, UV, and pollen lookups query [Open-Meteo](https://open-meteo.com/) directly from your machine.
- **License:** Released under the **[MIT License](LICENSE)** © 2026 [XayerMorgan](https://github.com/XayerMorgan).
