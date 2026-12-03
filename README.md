# SUPER CLOCK

> **A flagship horological clock, multi-timer, world solar map, and real-time night sky planisphere for Windows & Web.**  
> *Local-first. Privacy-preserving. Zero API keys. MIT Licensed.*

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)

![SUPER CLOCK Chronograph](docs/screenshot-clock.png)

---

## Features

- **5 Precision Clock Faces** (`F` to cycle): **Chronograph** (60fps Hi-Beat sweep or 1Hz quartz, date aperture & Day-Progress subdial), **Kinetic Flip** (3D split-flap cards), **Orbital Solar** (concentric glowing arcs), **Editorial** (architectural big type), and **Word Matrix**.
- **5 Handcrafted Themes** (`T` to cycle): **Obsidian**, **Braun** (Dieter Rams inspired), **Cyber HUD**, **Solaris VFD**, and **Arctic**.
- **Custom Photo Backgrounds**: Pick any local photo or **drag-and-drop** an image onto the window, with live **Backdrop Dim** and **Backdrop Blur** sliders (stored 100% locally).
- **Live Telemetry Dock**:
  - **Weather & Temperature** (°F/°C toggle, feels-like, wind speed, sunrise/sunset)
  - **Lunar Cycle** (100% local astronomy with geometric SVG moon phase disc & next Full Moon countdown)
  - **Seasons** (hemisphere-aware progress bar & countdown to next Solstice/Equinox)
  - **Allergy, Air Quality & UV** (Pollen risk level across 6 pollen types, US AQI, and UV index via Open-Meteo)
- **Multi-Timers & Millisecond Stopwatch**: Run multiple named timers simultaneously with 4 locally synthesized Web Audio chimes (*Zen Singing Bowl, Crystal Chime, Horological Bell, Modern Pulse*), plus a lap/split stopwatch with fastest/slowest highlights.
- **World Clock with Live Follow-the-Sun Map** (`4`):
  - Real astronomical **Day/Night Terminator** curve, glowing subsolar Sun, and Follow-the-Sun arc
  - Interactive **Time Scrubber** (`-12h` to `+12h`) to preview day/night across the globe
  - **Zero-overlap city pins** with automatic bounding-box collision avoidance & hairline leader lines
- **Location-Based Night Sky Planisphere** (`5`):
  - Real **Local Sidereal Time (LST)** sky dome for your weather location's exact coordinates
  - 65 bright stars & 14 major constellations with spectral colors, live Sun/Moon position, cloud cover viewing rating, and interactive Sky Time Scrubber
- **Native Windows Desktop Overlay**:
  - **Always on Top** (`P`) — true Win32 topmost window
  - **Keep Awake** (`K`) — prevents display sleep (`powerSaveBlocker`)
  - **4 Size Modes** (`M`) — **Micro Pill** (`320×64`), **Compact**, **Standard**, and **Zen Fullscreen**
  - **Opacity Slider** (`35%`–`100%`) and frameless drag bar

---

## Screenshots

| World Map & Follow-the-Sun Arc | Location-Based Night Sky Planisphere |
| :---: | :---: |
| ![World Map](docs/screenshot-world.png) | ![Night Sky](docs/screenshot-sky.png) |

---

## Getting Started

### Option 1: Download Windows Portable `.exe`
Download **`SuperClock-Windows-Portable.exe`** from the [Releases](../../releases) page and double-click to run — no installation required.

### Option 2: Run Directly in HTML (Zero Build Step)
Open [`app/index.html`](app/index.html) in any modern browser, or start a local server:
```bash
python -m http.server 8765 -d app
```
Then open `http://localhost:8765`.

### Option 3: Run & Build Windows `.exe` from Source
Requires [Node.js](https://nodejs.org/).
```bash
npm install
npm start            # Launch the Electron desktop app
npm run build:win    # Build dist/SuperClock-Windows-Portable.exe
```

---

## Documentation & Help

See **[HELP.md](HELP.md)** for the full user guide, keyboard shortcuts, overlay controls, and troubleshooting.

---

## Privacy

SUPER CLOCK runs **100% locally**. No telemetry, no analytics, no accounts, and no API keys. Optional weather, cloud cover, and pollen/AQI lookups query [Open-Meteo](https://open-meteo.com/) directly from your device.

---

## License

Released under the **[MIT License](LICENSE)** © 2026 XayerMorgan.
