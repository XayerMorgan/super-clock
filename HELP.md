# SUPER CLOCK — Complete User Guide & Help Manual

Welcome to **SUPER CLOCK**, a precision horological clock, dog-safe alarm clock, multi-timer, stopwatch, 3D WebGL sundial/moondial, live Follow-the-Sun world solar map, and real-time location-based night sky planisphere engineered for **Windows**, **macOS (Apple Silicon & Intel Universal)**, and the **Web**.

> **Quick In-App Access:** Press **`?`**, **`H`**, or **`F1`** anytime inside SUPER CLOCK to open the built-in searchable Help Center, or press **`Ctrl+K`** / **`/`** to open the **Horological Command Palette**.

---

## 1. Quick Start & Platform Setup

### Windows Desktop App (`SuperClock-Windows-Setup.exe` / `SuperClock-Windows-Portable.exe`)
1. Download **`SuperClock-Windows-Setup.exe`** (guided installer with Start Menu & Desktop shortcuts + uninstaller) or **`SuperClock-Windows-Portable.exe`** (standalone portable app) from [GitHub Releases](https://github.com/XayerMorgan/super-clock/releases), or build locally with `npm run build:win`.
2. Double-click to launch — it is a single standalone executable with zero installer or admin permissions required.
   - *First Launch (SmartScreen):* Because SUPER CLOCK is an unsigned open-source app, Windows SmartScreen may prompt once. Click **More info → Run anyway**.
3. **Moving & Resizing:** Drag the top-left **SUPER CLOCK** title area (or anywhere on the bar in **Micro Pill** mode) to move the window. Drag the bottom-right resize grip to resize freely, or press **`M`** to snap between the 4 built-in size modes.
4. **Startup & Tray:** Open **Settings (`S`) → Desktop & Startup** to enable **Run on Startup** (automatically stores the real portable `.exe` path) and **Keep in System Tray**.

### macOS Desktop App (`SuperClock-macOS-universal.dmg` / `.zip`)
1. Download **`SuperClock-macOS-universal.dmg`** (or `.zip`) from [GitHub Releases](https://github.com/XayerMorgan/super-clock/releases) (or build locally on macOS with `npm run build:mac`). It is a **Universal Binary** running natively on both **Apple Silicon (`arm64`)** and **Intel (`x64`)** Macs.
2. Open the `.dmg` and drag **Super Clock.app** into your **Applications** folder.
3. **First Launch (Gatekeeper):** Because SUPER CLOCK is open-source and not notarized with a paid Apple Developer ID, macOS may warn on first launch. Either:
   - Right-click (Control-click) **Super Clock.app** in **Applications** → click **Open** → click **Open**, **or**
   - Run in Terminal:
     ```bash
     xattr -cr "/Applications/Super Clock.app"
     ```
4. **macOS Spaces & Overlay:** Press **`P`** to pin SUPER CLOCK above all other apps and across **all macOS Spaces and full-screen workspaces** (`setVisibleOnAllWorkspaces`).
5. **Startup & Menu Bar:** Open **Settings (`S`) → Desktop & Startup** to enable **Run on Startup** (macOS Login Items) and **Keep in System Tray** (places SUPER CLOCK in your macOS Menu Bar alongside its Dock icon).

### Browser / HTML-First Mode
- Open [`app/index.html`](app/index.html) directly in Chrome, Safari, Edge, or Firefox, or serve `app/` locally:
  ```bash
  python -m http.server 8765 -d app
  ```
- All preferences, timers, cities, and custom background photos are stored locally in `localStorage`.

---

## 2. Modes (`1` – `6`)

| Key | Mode | What It Does |
| --- | --- | --- |
| **`1`** | **Clock** | Displays your chosen clock face (7 faces including Grandfather & 3D Sundial) plus the collapsible 6-card telemetry dock (Weather, Today, Solar Sunrise/Sunset, Lunar Cycle, Season, and Allergy/AQI/UV). |
| **`2`** / **`A`** | **Alarms** | Gentle, dog-safe alarm clock with **Gentle Fade-In** volume ramp, repeat day schedules (Once / Weekdays / Daily / custom days), configurable snooze (`5m`/`9m`/`15m`), 1-click Gentle Wake presets, and Undo on delete. |
| **`3`** | **Timers** | Run multiple named countdown timers simultaneously. Pick a quick preset (`1m`–`1h`, Pomodoro), create a custom `H:M:S` timer, or type `5m tea` in the Command Palette (`Ctrl+K` / `/`). Active timers automatically appear in the **Micro Pill** overlay. |
| **`4`** | **Stopwatch** | High-precision millisecond stopwatch (`performance.now()`) with Lap/Split recording, automatic fastest (green) and slowest (red) lap highlighting, and one-click **Copy Laps**. |
| **`5`** | **World** | Interactive **Natural Earth 110m Vector World Map** (40+ cities including **Austin, TX** & **Phoenix, AZ**), **3-band atmospheric twilight** (`0°`/`-6°`/`-18°`), live **Subsolar Sun + Sub-Lunar Moon + emerald Home Beacon**, smooth **1×–4× wheel & keyboard (`+/-`, Arrows, `0`) pan/zoom**, unified **`⚙ Layers`** popover (**UTC Bands**, **Annual Solar Analemma**, **Solstice/Equinox Preview**, **🌇 Golden Hour** jump, **⬇ Export SVG**), **▶ Play 24h** animation, click-anywhere **Earth Solar & Antipode Probe** with **+ Pin** nearest city, **Best Overlap** meeting finder, **Great-Circle Geodesic Flight Arcs** (`Measure Route` / `Shift+Click`), 1-click **Copy All Times**, and `±12h` **Time Scrubber**. |
| **`6`** | **Sky** | Real-time **Night Sky Planisphere** calculated for your weather location's exact latitude & longitude and **Local Sidereal Time (LST)**. Includes 65 bright stars, 14 constellations, live Sun/Moon altitude, cloud cover viewing rating, and a Sky Time Scrubber. |

---

## 3. Clock Faces (`F` to cycle)

1. **Chronograph** — Luxury Swiss-style analog dial with 60fps Hi-Beat sweep (or 1Hz quartz tick), luminous indices, date aperture, and a live Day-Progress subdial.
2. **Kinetic Flip** — Mechanical split-flap flip cards with animated digit transitions.
3. **Orbital Solar** — Concentric glowing arcs for hours, minutes, and seconds.
4. **Editorial** — High-contrast architectural typography with date, ISO week number, and live seconds progress bar.
5. **Word Matrix** — Illuminated 11×10 typographic word clock.
6. **Grandfather (`G` to cycle 7 dials)** — Seven museum-grade heritage dials (**Westminster Big Ben**, **Royal Astronomer's Orrery**, **Tudor Manor Brass**, **Enchanted Fae Forest**, **Royal Kensington Porcelain**, **Gothic Cathedral Alchemy**, and **Aztec / Mayan Sun Stone**) with live 60fps SVG filigree spade/lancet hands, automatic light/dark hand contrast (including a turquoise sweeping second hand on the Aztec Sun Stone), and one-click dial pills right below the dial.
7. **3D Sundial & Lunar Moondial** — Interactive WebGL brass-gnomon sundial & nocturnal lunar moondial (loaded lazily on demand) featuring true solar altitude/azimuth shadow casting, Auto/Solar/Lunar mode toggle, San Marcos TX / Weather City coordinate toggle, drag-to-orbit camera, and a `±12h` Play scrubber.

---

## 4. Appearance, Themes, Custom Photos & Grandfather Clock Chimes (`S`)

### 5 Built-in Themes (`T` to cycle)
Switch between **Obsidian**, **Braun**, **Cyber HUD**, **Solaris VFD**, and **Arctic**.

### Custom Photo Background (100% Local)
- Open **Settings (`S`) → Choose Photo…**, or **drag and drop any image file** (`.jpg`, `.png`, `.webp`, `.avif`) directly onto the SUPER CLOCK window.
- Fine-tune legibility with **Backdrop Dim** (`0%`–`85%`) and **Backdrop Blur** (`0px`–`24px`).
- Click **Remove** anytime to return to the theme's ambient background.

### 20 Studio-Grade Offline Sounds & Global Mute (`Q`)
All chimes, bongs, and alarm tones are bundled as local offline MP3 audio files (zero runtime network calls, autoplay enabled on Windows and macOS), including:
- **Grandfather & Heritage Chimes:** Abbey Mellow, Mantel Velvet Bong, Warm Parlor Westminster (Soft), Soft Cathedral Winchester (Mellow), Winchester Grandfather (Bold), Westminster Big Ben (Bold), and Cathedral Hour Bongs
- **Gentle Dog-Safe & Acoustic Wake-Ups:** Rhodes Dawn, Felt Piano, San Marcos Creek, Kalimba Lullaby, Harp Breeze, Bamboo Wind, Raindrop Marimba, Acoustic Harmonics, Zen Singing Bowl, Crystal Chime, Horological Bell, and Modern Pulse

Configure in **Settings (`S`)**:
- **Mute All Audio (`Q`)** — Instantly silences all chimes and alarms (shows a clickable `MUTED` pill in the topbar)
- **Gentle Fade-In (Dog-Safe Ramp)** — Gradually ramps volume up so chimes and wake-ups never startle you or pets
- **Hourly Chime** — Chimes at the top of each hour (`:00`)
- **Quarter-Hour Chimes (`:15`, `:30`, `:45`)** — Authentic progressive quarter-hour melodies
- **Grandfather Hour Strikes (1–12 Bongs)** — Strikes the hour count (`1`–`12` bongs) after the hourly melody
- **Quiet Hours (Mute 10 PM – 7 AM)** — Automatically silences scheduled chimes overnight
- **Chime & Alarm Volume** + live **Test Chime** and **Test Hour + Bong** buttons

---

## 5. Desktop Overlay, Startup & System Tray Controls

| Control | Shortcut | Windows & macOS Behavior |
| --- | --- | --- |
| **Always on Top** (Pin icon) | **`P`** | Pins SUPER CLOCK at `screen-saver` z-order above all apps and games. On macOS, also enables `setVisibleOnAllWorkspaces` so it follows you across every Space and full-screen app. |
| **Keep Awake** (Sun icon) | **`K`** | Prevents display sleep and screensavers using native `powerSaveBlocker('prevent-display-sleep')` on Windows & macOS (Screen Wake Lock API in browser). |
| **Size Modes** (Layout icon) | **`M`** | Cycles between **Micro Pill** (`336×76` capsule-clipped transparent floating HUD showing active timer + live weather), **Compact** (`390×480`), **Standard** (`1040×720`), and **Zen Fullscreen**. |
| **Overlay Opacity** | Settings slider | Smoothly fades window transparency from `100%` down to `35%`. |
| **Run on Startup** | Settings → Desktop & Startup | Launches SUPER CLOCK automatically when you log in to Windows (portable `.exe` path preserved) or macOS (Login Items). |
| **Keep in System Tray** | Settings → Desktop & Startup | Adds a Windows taskbar tray icon / macOS Menu Bar icon with left-click show/hide and right-click quick controls (Size Modes, Always on Top, Keep Awake, Run on Startup, Quit). Closing or minimizing hides to tray instead of quitting. |

---

## 6. Keyboard Shortcuts Reference

| Key | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` / `/` | Open **Horological Command Palette** (jump to any face, dial, theme, or type `5m tea` to start a timer) |
| `1` – `6` | Switch between Clock, Alarms, Timers, Stopwatch, World, and Sky |
| `A` | Jump directly to Alarm Clock |
| `F` | Cycle Clock Face (all 7 faces) |
| `G` | Cycle Grandfather Clock Heritage Dial (7 dials) |
| `T` | Cycle Theme Palette |
| `M` | Cycle Window Size Mode (`Micro` → `Compact` → `Standard` → `Zen`) |
| `I` | Collapse / Expand the bottom Telemetry Info Cards to maximize clock size |
| `Q` | Mute / Unmute all audio (shows clickable `MUTED` pill when active) |
| `P` | Toggle Always on Top |
| `K` | Toggle Keep Screen Awake |
| `S` | Open / Close Settings Drawer |
| `H` / `?` / `F1` | Open / Close built-in searchable Help Center |
| `Space` | Start / Pause active Timer or Stopwatch |
| `Esc` | Dismiss active Alarm, close Command Palette / Help / Settings, or exit Zen Fullscreen |

---

## 7. Weather, Allergy & Night Sky Data (Privacy-First)

- **Zero API keys & zero tracking:** Weather, sunrise/sunset, cloud cover, US AQI, UV index, and 6-type pollen levels (**Grass, Ragweed, Birch, Alder, Mugwort, Olive**) are fetched directly from the public [Open-Meteo](https://open-meteo.com/) APIs.
- **Set Any City:** Click the map-pin icon on the Weather card (or open **Settings (`S`) → Weather Location**) and type any city name. Both the Telemetry Dock and the **Night Sky Planisphere** immediately update to that city's exact coordinates.
- **100% Offline Core:** All 7 clock faces (including all 7 Grandfather / Heritage dials and the 3D Sundial / Lunar Moondial), alarms, timers, stopwatch, 20 studio MP3 sounds, world timezones, solar terminator math, lunar phases, hemisphere-aware seasons, and the Night Sky star dome run **completely offline**.

---

## 8. Building & Testing from Source (Windows & macOS)

```bash
git clone https://github.com/XayerMorgan/super-clock.git
cd super-clock
npm install

# Run automated integrity & regression tests
npm test

# Run in development mode (Windows or macOS)
npm start

# Build Windows Installer + Standalone Portable .exe (on Windows)
npm run build:win
# Or individually:
# npm run build:win:installer   -> dist/SuperClock-Windows-Setup.exe
# npm run build:win:portable    -> dist/SuperClock-Windows-Portable.exe

# Build macOS Universal .dmg & .zip (on macOS)
npm run build:mac
```

---

## 9. Troubleshooting

- **macOS says "Super Clock is damaged" or "unidentified developer"?** Right-click **Super Clock.app** → **Open** → **Open**, or run `xattr -cr "/Applications/Super Clock.app"` in Terminal.
- **Windows SmartScreen warning on first run?** Click **More info → Run anyway** (standard for unsigned open-source executables).
- **Scheduled chime didn't play?** Check that **Quiet Hours (10 PM – 7 AM)** isn't muting the current hour, and click **Test Quarter** or **Test Hour + Bong** in Settings (`S`) to verify volume. In browser mode, browsers require one click on the page before allowing audio playback; the Windows and macOS desktop apps play immediately.
- **Weather shows the wrong city?** Open Settings (`S`) → **Weather Location**, type your city name, and click **Set**.
- **Want to reset all preferences?** Press **`?`** → **Privacy & FAQ** → click **Reset All Preferences** (or clear `localStorage` key `super_clock_state_v1`).
