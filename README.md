<p align="center">
  <img src="app/icon.png" alt="SUPER CLOCK Icon" width="116" />
</p>

<h1 align="center">SUPER CLOCK</h1>

<p align="center">
  <strong>A flagship horological clock, multi-timer, stopwatch, live Follow-the-Sun world map, and real-time location-based night sky planisphere for Windows, macOS &amp; Web.</strong><br/>
  <em>Local-first · Privacy-preserving · Cross-platform (Windows &amp; macOS Universal) · Zero API keys · Zero accounts · MIT Licensed</em>
</p>

<p align="center">
  <a href="https://github.com/XayerMorgan/super-clock/releases"><img src="https://img.shields.io/badge/Windows-Portable%20.EXE-f59e0b?style=for-the-badge&logo=windows&logoColor=white" alt="Download Windows Portable EXE" /></a>
  <a href="https://github.com/XayerMorgan/super-clock/releases"><img src="https://img.shields.io/badge/macOS-Universal%20.DMG-38bdf8?style=for-the-badge&logo=apple&logoColor=white" alt="Download macOS Universal DMG" /></a>
  <a href="app/index.html"><img src="https://img.shields.io/badge/Web-HTML--First-10b981?style=for-the-badge&logo=html5&logoColor=white" alt="HTML-First Web Mode" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="HELP.md"><img src="https://img.shields.io/badge/Docs-User%20Guide-22c55e?style=flat-square" alt="User Guide" /></a>
  <a href="FAQ.md"><img src="https://img.shields.io/badge/Docs-FAQ-a78bfa?style=flat-square" alt="FAQ" /></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/Docs-Changelog-f59e0b?style=flat-square" alt="Changelog" /></a>
  <a href="https://github.com/XayerMorgan/super-clock/actions/workflows/build.yml"><img src="https://img.shields.io/github/actions/workflow/status/XayerMorgan/super-clock/build.yml?style=flat-square&label=Win%20%2B%20macOS%20Build" alt="Windows and macOS Build" /></a>
</p>

---

![SUPER CLOCK — Obsidian Chronograph & Live Telemetry Dock](docs/screenshot-clock.png)

---

## Why SUPER CLOCK?

Most desktop clocks are cluttered, dated, ad-ridden, or locked behind cloud accounts—and rarely feel native on **both** Windows and macOS. **SUPER CLOCK** was engineered from the ground up to combine luxury horological craft, live astronomical telemetry, and true cross-platform desktop polish:

- **Built for Both Mac & PC:** One unified codebase engineered with native OS craftsmanship for **Windows 10/11** (`SuperClock-Windows-Portable.exe`) and **macOS Apple Silicon + Intel Universal** (`SuperClock-macOS-universal.dmg`), plus zero-install **HTML-first** browser execution.
- **Zero clutter when you want focus:** Press **`I`** (or click **Hide Info**) to collapse all 6 telemetry cards into a sleek single-line summary pill and maximize the clock dial.
- **Float it anywhere:** Pin it **Always on Top** (`P`) across Windows apps or all **macOS Spaces & full-screen workspaces**, prevent display sleep with **Keep Awake** (`K`), fade opacity (`35%`–`100%`), shrink it to a crisp capsule-clipped **Micro Pill** (`336×76`) floating HUD that automatically shows active countdown timers + live weather, or keep it tucked in the **System Tray / Menu Bar** with **Run on Startup**.
- **Studio-Grade Offline Audio & Dog-Safe Alarms:** 20 bundled local MP3 sounds—including Warm Parlor Westminster, Soft Cathedral Winchester, Abbey Mellow, Rhodes Dawn, Felt Piano, San Marcos Creek, Kalimba Lullaby, Harp Breeze, and cathedral hour bongs—with Gentle Fade-In wake-ups, 1-click Gentle Wake presets, quarter-hour melodies (`:15`, `:30`, `:45`), Quiet Hours, and instant Global Mute (`Q`).
- **Horological Command Palette (`Ctrl+K` / `/`):** Jump instantaneously to any clock face, heritage dial, theme, or mode—or type natural-language timers like `5m tea` or `25m focus` and press `Enter` to start counting down immediately.
- **Fast, Lightweight & Accessible:** Lazy-loads Three.js (`vendor/three.min.js`) and heritage dial artwork on demand for sub-400 ms boot, supports full keyboard focus (`:focus-visible`) and `prefers-reduced-motion`, and includes non-destructive **Undo** toasts when deleting alarms, timers, or world cities.
- **100% local & private:** Everything runs locally on your machine. Custom photo backgrounds never leave your device. Live weather, cloud cover, AQI, UV, and pollen come straight from [Open-Meteo](https://open-meteo.com/) with **zero API keys** and **zero tracking**.

---

## Cross-Platform Architecture (Windows · macOS · Web)

SUPER CLOCK is engineered as a **multi-system desktop instrument** with platform-specific native behavior under the hood:

| Capability | Windows (`x64` Portable `.exe`) | macOS (`arm64` + `x64` Universal `.dmg` / `.zip`) | Web (HTML-First) |
| --- | --- | --- | --- |
| **Packaging** | Guided NSIS Installer (`SuperClock-Windows-Setup.exe`) + Standalone Portable (`SuperClock-Windows-Portable.exe`) | Universal `.app` / `.dmg` / `.zip` (Apple Silicon & Intel) | Open `app/index.html` or local HTTP server |
| **Always on Top (`P`)** | Topmost `screen-saver` z-order above apps & games | `screen-saver` z-order + `setVisibleOnAllWorkspaces` (all Spaces & full-screen) | — |
| **Micro Pill HUD (`M`)** | Frameless transparent `336×76` with Win32 `setShape()` capsule clipping (zero white titlebar artifact) | Native frameless transparent rounded capsule with async `leave-full-screen` bounds handoff | Responsive compact view |
| **Keep Screen Awake (`K`)** | Native `powerSaveBlocker('prevent-display-sleep')` | Native `powerSaveBlocker('prevent-display-sleep')` | Screen Wake Lock API |
| **Run on Startup** | Persists real portable `.exe` path (`PORTABLE_EXECUTABLE_FILE`) | Native macOS Login Items (`app.setLoginItemSettings`) | — |
| **System Tray / Menu Bar** | Taskbar tray icon with left-click toggle & right-click quick menu | Menu Bar icon + Dock icon with quick mode/pin/quit controls | — |
| **Studio Audio & Chimes** | 20 offline MP3 chimes & gentle alarm tones, auto-play enabled + Global Mute (`Q`) | 20 offline MP3 chimes & gentle alarm tones, auto-play enabled + Global Mute (`Q`) | 20 offline MP3 chimes (after first click) + Global Mute (`Q`) |
| **Clock, Timers, World & Night Sky** | 100% local offline engine + Open-Meteo telemetry | 100% local offline engine + Open-Meteo telemetry | 100% local offline engine + Open-Meteo telemetry |

---

## Visual Gallery

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-clock-collapsed.png" alt="Collapsed Info Dock — Maximized Chronograph Dial" /><br/>
      <strong>Maximized Dial (Collapsed Info Dock — <code>I</code>)</strong><br/>
      <sub>Collapses all 6 telemetry cards into a slim bottom summary pill</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-braun-flip.png" alt="Braun Theme — Kinetic Flip Clock" /><br/>
      <strong>Braun Theme &amp; Kinetic Flip Face (<code>T</code> / <code>F</code>)</strong><br/>
      <sub>5 luxury themes + 6 precision clock faces</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-grandfather.png" alt="Grandfather Clock — Westminster Big Ben Heritage Dial" /><br/>
      <strong>Grandfather Clock — Westminster Big Ben (<code>F</code> / <code>G</code>)</strong><br/>
      <sub>6 English &amp; magical dials with live 60fps SVG filigree spade/lancet hands</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-aztec.png" alt="Aztec / Mayan Sun Stone Heritage Dial" /><br/>
      <strong>Aztec / Mayan Sun Stone Dial (<code>G</code>)</strong><br/>
      <sub>Carved obsidian &amp; Piedra del Sol relief with gold hands &amp; turquoise sweep</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-world.png" alt="Natural Earth World Atlas with Live Solar Terminator, Filter Spotlight & Sunrise/Sunset Countdowns" /><br/>
      <strong>Natural Earth World Atlas (<code>5</code>)</strong><br/>
      <sub>3-band twilight, 1×–4× zoom + Fit (<code>F</code>), Searchable City Quick-Add, Day/Night/Work Filter Spotlight, live UTC/relative badges, Sunrise/Sunset countdowns, Sun/Moon/Home click-focus, ⚙ Layers &amp; 2160×1080 PNG/SVG export</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-sky.png" alt="Planetary Night Sky Planisphere" /><br/>
      <strong>Planetary Night Sky Planisphere (<code>6</code>)</strong><br/>
      <sub>Live LST star dome, 14 constellations, Venus/Mars/Jupiter/ringed Saturn, ▶ Play Night &amp; Star Inspector</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="docs/screenshot-sundial.png" alt="3D WebGL Sundial with Engraved GNOMON 29.9° & Solstice Shadow Preview" width="76%" /><br/>
      <strong>3D WebGL Sundial &amp; Nocturnal Lunar Moondial (<code>Sundial</code>)</strong><br/>
      <sub>Real PCFSoftShadowMap shadow casting, live <code>GNOMON &lt;lat&gt;°</code> engraving &amp; 1-click Solstice/Equinox preview</sub>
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
    <td align="center" width="50%">
      <img src="docs/screenshot-help.png" alt="In-App Searchable Help Center for Windows and macOS" /><br/>
      <strong>In-App Searchable Help Center (<code>?</code> / <code>H</code> / <code>F1</code>)</strong><br/>
      <sub>Built-in tabbed guide covering Windows &amp; macOS overlay controls, astronomy &amp; shortcuts</sub>
    </td>
    <td align="center" width="50%">
      <br/>
      <img src="docs/screenshot-micro-pill.png" alt="Micro Pill Floating Desktop HUD" width="336" /><br/><br/>
      <strong>Micro Pill Floating HUD (<code>M</code>)</strong><br/>
      <sub>True capsule-clipped transparent pill with live timer countdown, synced weather &amp; one-click expand</sub>
    </td>
  </tr>
</table>

---

## Feature Highlights

### 7 Precision Clock Faces (`F` to cycle)
1. **Chronograph** — Swiss-inspired SVG dial with 60fps Hi-Beat sweep (or 1Hz quartz toggle), luminous indices, date aperture, and a live **Day-Progress** subdial.
2. **Kinetic Flip** — Mechanical split-flap flip cards with animated digit flips.
3. **Orbital Solar** — Concentric glowing hour, minute, and second arcs.
4. **Editorial** — Architectural big-type display with ISO week number and seconds progress bar.
5. **Word Matrix** — Illuminated 11×10 typographic word clock that scales proportionally to any window aspect ratio.
6. **Grandfather (`G` to cycle 7 dials)** — Seven museum-grade heritage dials (**Westminster Big Ben**, **Royal Astronomer's Orrery**, **Tudor Manor Brass**, **Enchanted Fae Forest**, **Royal Kensington Porcelain**, **Gothic Cathedral Alchemy**, and **Aztec / Mayan Sun Stone**) with live 60fps SVG filigree spade/lancet hands and adaptive light/dark contrast.
7. **3D Sundial & Lunar Moondial** — Interactive WebGL brass-gnomon San Marcos sundial & nocturnal moondial (lazy-loaded on demand) with real-time solar/lunar shadow casting, Auto/Solar/Lunar toggle, drag-to-orbit camera, and `±12h` Play scrubber.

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

### Alarms, World Clock, Night Sky, Timers, Chimes & Stopwatch
- **Alarm Clock (`2` / `A`):** Gentle, dog-safe wake-ups with volume fade-in ramp, repeat day schedules, configurable snooze, 1-click Gentle Wake presets, and Undo recovery on delete.
- **Multi-Timers & Studio Audio (`3` & `S`):** Simultaneous named timers, quick presets (`1m`–`1h`, Pomodoro), custom `H:M:S`, natural-language quick timers via Command Palette (`Ctrl+K` / `/`), plus **20 bundled offline studio-grade MP3 chimes & wake-up tones**, quarter-hour melodies (`:15`, `:30`, `:45`), 1–12 hour bongs, Global Mute (`Q`), volume control, and Quiet Hours (10 PM – 7 AM).
- **Stopwatch (`4`):** Millisecond precision (`performance.now()`) with laps/splits, fastest/slowest lap highlighting, and one-click copy.
- **World Clock (`5`):** 40+ global cities (including **Austin, TX**, **Phoenix, AZ**, New York, London, Tokyo, Sydney), modular **Natural Earth 110m 2:1 Vector World Map** (`app/world-map.js`, 177 countries + 24 lakes, lazy-loaded), **3-band atmospheric twilight depth** (`0°` horizon, `-6°` Civil, `-18°` Astronomical Night), **smooth 220ms cubic-ease-out camera glides, mouse-wheel & keyboard (`+/-`, Arrows, `0`) zoom (`1x–4x`) with 100% zoom-adaptive vector scaling across coastlines, graticule, pins, orbs & curves, live `3.0× ↺` zoom-reset pill, drag-to-pan, double-click reset & 2:1 Regional Zoom Presets** (`Global`/`Americas`/`Europe`/`Asia-Pacific`), unified **`⚙ Layers` popover** (persisted across restarts, `Escape` to close) housing **24-hour UTC Meridian Timezone Bands**, **Annual Figure-8 Solar Analemma**, **emerald Home Location Beacon**, **1-click Solstice & Equinox Preview**, **1-click `🌇 Golden Hour` sunset jump**, **1-click `↺ Reset`**, and **1-click `⬇ SVG` poster export**, **Animated 24h Solar Playback** (`▶ Play 24h`), live **Subsolar Sun + Solar Noon Meridian + Sub-Lunar Moon** markers with **hover zenith tooltips**, **pin hover tooltips** (with live **miles from Home**), **click-anywhere Earth solar & Antipode inspector** (coordinates + **1-click `📋` copy**, local solar time, exact day length, Polar Day/Night, mean sunrise–sunset, opposite-side **Antipode marker** & **1-click `+ Pin <City>` nearest-city add**), **1-click `◎` Fly-to-City + Home flight arc** on every city card, **1-click Best Overlap** meeting finder, **Great-Circle Geodesic Flight Arc & Distance Calculator** (`Measure Route` / `Shift+Click`), bidirectional card-to-map highlight, 1-click **Copy All Times**, Undo on remove, and a `±12h` **Time Scrubber**.
- **Night Sky Planisphere (`6`):** Real-time overhead star dome for your weather location's exact `lat/lon` and **Local Sidereal Time (LST)**, 65 bright stars, 14 constellations, **live naked-eye planets (Venus, Mars, Jupiter & ringed Saturn)** via offline J2000 Keplerian ephemeris, **`▶ Play Night`** 24h sky rotation, interactive **hover/click Star & Planet Inspector** (Alt/Az + magnitude), live Moon/Sun altitude, Open-Meteo cloud cover viewing score, and Sky Time Scrubber.
- **3D WebGL Sundial & Lunar Moondial (`Sundial` face):** Interactive brass-gnomon 3D sundial with real PCFSoftShadowMap shadows, **live `GNOMON <lat>°` latitude engraving**, **1-click Seasonal Shadow Preview** (`Now`/`Jun`/`Eqx`/`Dec`), Auto/Solar/Lunar mode, 360° orbit camera, and `±12h` Play scrubber (lazy-loaded on demand).
- **In-App Searchable Help Center (`?` / `H` / `F1`):** Built-in tabbed guide with instant search and one-click preference reset.

---

## Installation & Setup

### Option 1: Windows Installer or Portable `.exe` (10 Seconds)
1. Go to the **[Releases](https://github.com/XayerMorgan/super-clock/releases)** page.
2. Choose either:
   - **`SuperClock-Windows-Setup.exe`** — Guided Windows installer with Start Menu & Desktop shortcuts, custom install folder, and clean Windows uninstaller (no admin required), **or**
   - **`SuperClock-Windows-Portable.exe`** — Single standalone portable executable (double-click to run anywhere).
   > *Note:* Because this is an open-source, unsigned executable, Windows SmartScreen may prompt on first run. Click **More info → Run anyway** (or build from source below).
3. *(Optional)* Open **Settings (`S`) → Desktop & Startup** to enable **Run on Startup** and **Keep in System Tray**.

### Option 2: macOS Universal App (`.dmg` / `.zip` — Apple Silicon & Intel)
1. Go to the **[Releases](https://github.com/XayerMorgan/super-clock/releases)** page (or download the latest macOS artifact from **[GitHub Actions](https://github.com/XayerMorgan/super-clock/actions/workflows/build.yml)**).
2. Download **`SuperClock-macOS-universal.dmg`** (or **`SuperClock-macOS-universal.zip`**).
3. Open the `.dmg` and drag **Super Clock.app** into your **Applications** folder.
   > *Note (macOS Gatekeeper):* Because this is an open-source app without a paid Apple Developer ID notarization certificate, macOS may warn on first launch. Right-click (Control-click) **Super Clock.app** in **Applications** → **Open** → **Open**, or run:
   > ```bash
   > xattr -cr "/Applications/Super Clock.app"
   > ```
4. *(Optional)* Open **Settings (`S`) → Desktop & Startup** to enable **Run on Startup** (macOS Login Items) and **Keep in System Tray** (macOS Menu Bar).

### Option 3: Instant HTML / Browser Mode (Zero Install)
SUPER CLOCK is built **HTML-first** with zero frontend build dependencies:
```bash
git clone https://github.com/XayerMorgan/super-clock.git
cd super-clock
```
Then either:
- Open `app/index.html` directly in Chrome, Safari, Edge, or Firefox, **or**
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

# 3. Run automated verification tests
npm test

# 4. Run the desktop app in development mode (Windows or macOS)
npm start

# 5a. Build Windows Installer + Standalone Portable .exe (run on Windows)
npm run build:win
# Or build individually:
# npm run build:win:installer   -> dist/SuperClock-Windows-Setup.exe
# npm run build:win:portable    -> dist/SuperClock-Windows-Portable.exe

# 5b. Build standalone Universal macOS .app / .dmg / .zip (run on macOS)
npm run build:mac
```

Compiled executables are created in `dist/`:
```text
dist/SuperClock-Windows-Setup.exe         # Windows guided NSIS installer (x64)
dist/SuperClock-Windows-Portable.exe      # Windows standalone portable .exe (x64)
dist/SuperClock-macOS-universal.dmg       # macOS Universal disk image (arm64 + x64)
dist/SuperClock-macOS-universal.zip       # macOS Universal archive (arm64 + x64)
dist/mac-universal/Super Clock.app        # Unpacked macOS standalone app bundle
```

> **Automated Cross-Platform CI:** Pushing a version tag (e.g., `git tag v1.1.0 && git push origin v1.1.0`) or triggering the **Build Windows & macOS** workflow in GitHub Actions automatically compiles both Windows Portable `.exe` and macOS Universal `.dmg` / `.zip` binaries on native `windows-latest` and `macos-latest` runners.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` / `/` | Open **Horological Command Palette** (fuzzy jump anywhere or type `5m tea` for an instant timer) |
| `1` – `6` | Switch Mode (**Clock**, **Alarms**, **Timers**, **Stopwatch**, **World**, **Sky**) |
| `A` | Jump directly to **Alarm Clock** |
| `F` | Cycle Clock Face (Chronograph, Kinetic Flip, Orbital, Editorial, Word Matrix, Grandfather, 3D Sundial) |
| `G` | Cycle **Grandfather / Heritage** Dial (7 dials including Westminster Big Ben &amp; Aztec Sun Stone) |
| `T` | Cycle Theme Palette |
| `I` | Collapse / Expand Info Cards (Maximize Clock) |
| `Q` | Mute / Unmute all audio (clickable `MUTED` topbar pill) |
| `M` | Cycle Window Size (**Micro Pill** / **Compact** / **Standard** / **Zen**) |
| `P` | Toggle **Always on Top** (Windows topmost / macOS all Spaces) |
| `K` | Toggle **Keep Screen Awake** |
| `S` | Open / Close **Settings** Drawer |
| `H` / `?` / `F1` | Open / Close built-in **Help Center** |
| `Space` | Start / Pause active Timer or Stopwatch |
| `Esc` | Dismiss Alarm, close Command Palette / Help / Settings, or exit Zen Fullscreen |

---

## Project Structure

```text
super-clock/
├── .github/
│   └── workflows/
│       └── build.yml       # Automated Windows Portable + macOS Universal CI/Release pipeline
├── app/
│   ├── index.html          # Standalone HTML-first application shell, Command Palette & Help Center
│   ├── styles.css          # 5 luxury themes, responsive mobile layout, a11y, 3D flip & overlay styles
│   ├── app.js              # Horology, alarms, timers, chimes, Open-Meteo, World Map & Night Sky engine
│   ├── sundial3d.js        # Lazy-loaded 3D WebGL San Marcos Sundial & Lunar Moondial engine
│   ├── vendor/three.min.js # Local offline Three.js bundle (loaded on demand for 3D Sundial)
│   ├── dials/              # Optimized offline heritage clock dials (Westminster, Aztec Sun, etc.)
│   ├── sounds/             # 20 bundled offline studio MP3 chimes & gentle alarm tones
│   └── icon.png            # 256×256 Chronograph app & favicon icon
├── electron/
│   ├── main.js             # Cross-platform Electron shell (Win32 shape clipping, macOS Spaces, Startup & Tray)
│   └── preload.js          # Secure IPC contextBridge
├── tests/
│   └── superclock.test.mjs # Zero-dependency Node test suite (`npm test`)
├── build/
│   ├── icon.ico            # Multi-resolution Windows .exe icon (16–256px)
│   └── icon.icns           # Multi-resolution macOS .app icon bundle
├── docs/                   # High-resolution README screenshots
├── HELP.md                 # Complete Windows, macOS & Web User Manual
├── FAQ.md                  # Frequently Asked Questions
├── CHANGELOG.md            # Release history & engineering highlights
├── IMPROVEMENT_LOG.md      # Recursive self-improvement audit log & scorecard
├── LICENSE                 # MIT License
└── package.json            # Electron, test runner & Windows/macOS Universal build configuration
```

---

## Documentation & Support

- **[User Guide (HELP.md)](HELP.md)** — Complete walkthrough of Windows & macOS installation, every mode, Grandfather Clock chimes, overlay tips, and troubleshooting.
- **[Frequently Asked Questions (FAQ.md)](FAQ.md)** — Answers on Windows SmartScreen, macOS Gatekeeper, offline mode, privacy, astronomy accuracy, and troubleshooting.
- **[Changelog (CHANGELOG.md)](CHANGELOG.md)** — Full version history and cross-platform milestones.
- **In-App Help:** Press **`?`**, **`H`**, or **`F1`** anytime inside SUPER CLOCK.

---

## Privacy & License

- **Privacy:** 100% local execution. No analytics, no tracking, no user accounts, and no API keys. Optional weather, cloud cover, AQI, UV, and pollen lookups query [Open-Meteo](https://open-meteo.com/) directly from your machine.
- **License:** Released under the **[MIT License](LICENSE)** © 2026 [XayerMorgan](https://github.com/XayerMorgan).
