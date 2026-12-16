# SUPER CLOCK — Frequently Asked Questions (FAQ)

Everything you need to know about installing, using, customizing, and building **SUPER CLOCK** on **Windows**, **macOS**, and the **Web**.

---

## General & Installation

### How do I run SUPER CLOCK on Windows?
Download either **`SuperClock-Windows-Setup.exe`** (guided installer with Start Menu & Desktop shortcuts and clean uninstaller, no admin required) or **`SuperClock-Windows-Portable.exe`** (single standalone portable executable) from the [GitHub Releases](https://github.com/XayerMorgan/super-clock/releases) page and double-click it.

### Why does Windows SmartScreen show a warning on first launch?
SUPER CLOCK is a free, open-source MIT project without a paid EV code-signing certificate. On first run, Windows Defender SmartScreen may display *"Windows protected your PC"*. Click **More info → Run anyway**, or inspect the full source code in this repository and build the `.exe` yourself with `npm run build:win`.

### How do I install and run SUPER CLOCK on macOS?
Download **`SuperClock-macOS-universal.dmg`** (or **`SuperClock-macOS-universal.zip`**) from the [GitHub Releases](https://github.com/XayerMorgan/super-clock/releases) page, open it, and drag **Super Clock.app** into **Applications**. It is a **Universal Binary** that runs natively on both **Apple Silicon (`arm64`)** and **Intel (`x64`)** Macs. You can also build it from source on macOS with `npm run build:mac`.

### Why does macOS Gatekeeper warn on first launch?
Because SUPER CLOCK is an open-source project without a paid Apple Developer ID notarization certificate, macOS may say the app is from an unidentified developer on first launch. Right-click (Control-click) **Super Clock.app** in **Applications** → click **Open** → click **Open**, or run:
```bash
xattr -cr "/Applications/Super Clock.app"
```
in Terminal.

### Can I run SUPER CLOCK without downloading a desktop binary?
Yes! SUPER CLOCK is built **HTML-first**. Clone or download this repository and open [`app/index.html`](app/index.html) directly in Chrome, Safari, Edge, or Firefox—or run a local server (`python -m http.server 8765 -d app`).

### Where is the Help menu inside the app?
Click the **`?`** icon in the top-right bar, or press **`?`**, **`H`**, or **`F1`** anytime to open the built-in searchable **Help Center**.

---

## Clock, Layout & Desktop Overlay (Windows & macOS)

### How do I make the clock bigger when my window is narrow?
Click **Hide Info** above the bottom telemetry cards (or press **`I`**). All 6 info cards collapse into a sleek single-line summary pill, letting the clock dial expand to fill the window.

### How do I set a custom photo as my clock background?
Two ways:
1. **Drag and drop** any image (`.jpg`, `.png`, `.webp`, `.avif`) directly onto the SUPER CLOCK window.
2. Open **Settings (`S`) → Choose Photo…**.

Once set, use the **Backdrop Dim** (`0%`–`85%`) and **Backdrop Blur** (`0px`–`24px`) sliders so hands and digits stay crisp over bright photos. Your photo never leaves your machine.

### How do I float SUPER CLOCK on top of other apps, games, or macOS Spaces?
- Click the **Pin** icon (or press **`P`**) for native **Always on Top** (`screen-saver` z-order on Windows & macOS, plus `setVisibleOnAllWorkspaces` across all macOS Spaces and full-screen apps).
- Click the **Size Mode** icon (or press **`M`**) to switch to **Micro Pill** (`336×76` capsule-clipped transparent floating HUD bar) or **Compact** (`390×480`) widget mode.
- Use the **Overlay Opacity** slider in Settings (`35%`–`100%`) to make it subtly translucent.
- Bonus: When a countdown timer is running, the **Micro Pill** automatically displays your live timer countdown alongside your synced weather!

### How do I launch SUPER CLOCK automatically on startup or keep it in the System Tray / Menu Bar?
Open **Settings (`S`) → Desktop & Startup**:
- **Run on Startup:** Registers SUPER CLOCK to launch at login on both Windows (preserving the real portable `.exe` path) and macOS (native Login Items).
- **Keep in System Tray:** Shows a taskbar tray icon on Windows and a Menu Bar icon on macOS with left-click show/hide and right-click quick controls (Size Modes, Always on Top, Keep Awake, Run on Startup, Quit). Closing or minimizing the window tucks it cleanly into the tray instead of quitting.

### How do I prevent my screen from going to sleep while using SUPER CLOCK?
Click the **Sun** icon (or press **`K`**) to enable **Keep Awake**. In both the Windows and macOS desktop apps, this uses Electron's native `powerSaveBlocker('prevent-display-sleep')`. In a browser, it uses the Screen Wake Lock API.

---

## Grandfather Clock Chimes & Multi-Timers

### What chimes are included, and do they need internet access?
SUPER CLOCK ships with **8 bundled studio-grade offline MP3 chimes** (zero runtime network calls):
- *Warm Parlor Westminster (Soft)* & *Soft Cathedral Winchester (Mellow)*
- *Winchester Grandfather (Bold)* & *Westminster Big Ben (Bold)*
- *Zen Singing Bowl*, *Crystal Chime*, *Horological Bell*, and *Modern Pulse*

You can enable **Hourly Chime**, **Quarter-Hour Chimes (`:15`, `:30`, `:45`)**, **Grandfather Hour Strikes (1–12 Bongs)**, **Quiet Hours (10 PM – 7 AM)**, and adjust volume in **Settings (`S`)**.

### Why didn't my timer or hourly chime play?
- **Desktop Apps (Windows & macOS):** Autoplay is enabled natively, so scheduled chimes play immediately without clicking first. If you don't hear a chime, check **Quiet Hours (10 PM – 7 AM)** and **Chime Volume** in Settings (`S`), and click **Test Quarter** or **Test Hour + Bong**.
- **Web Browser:** Browsers block audio until you interact with the page at least once. Click **Test Chime** in the Timers tab (or start a timer) to unlock audio.

---

## World Map, Night Sky & Telemetry

### How accurate is the World Map "Follow-the-Sun" terminator?
SUPER CLOCK calculates the real astronomical **solar declination** and **subsolar longitude** for the current UTC time (plus any **Time Scrubber** offset from `-12h` to `+12h`) and draws the true spherical day/night terminator curve across the globe.

### Why don't nearby cities overlap on the World Map?
SUPER CLOCK includes a 16-slot bounding-box collision solver that reserves every city dot and label box, automatically offsetting dense clusters (such as New York, Chicago, Austin, London, and Paris) with delicate hairline leader lines.

### How does the Night Sky Planisphere know what stars are above me?
The **Sky** tab (`5`) uses your weather location's latitude & longitude to compute real-time **Local Sidereal Time (LST)** and converts J2000 equatorial coordinates (`RA/Dec`) of 65 bright stars and 14 constellations into live horizontal coordinates (`Alt/Az`) for your sky dome—along with the live Moon, Sun, twilight state, and Open-Meteo **Cloud Cover %**.

### How do I change my location for Weather, Allergy, Seasons & Night Sky?
Click the map-pin icon on the Weather card (or press `S` → **Weather Location**), enter any city name (e.g., *Chicago*, *Tokyo*, *London*), and click **Set**. All telemetry cards and the Night Sky Planisphere update immediately.

### How are Lunar Cycles and Seasons calculated?
Both run **100% locally** using astronomical formulas:
- **Lunar Cycle:** Synodic lunar month (`29.53058867` days) with exact illumination % and a dynamically drawn geometric SVG Moon phase disc.
- **Seasons:** Automatically hemisphere-aware (Northern vs. Southern Hemisphere based on your location's latitude) with a progress bar and countdown to the next Solstice or Equinox.

---

## Privacy, Offline & Troubleshooting

### Does SUPER CLOCK collect any telemetry or require API keys?
**No.** Zero tracking, zero accounts, zero API keys. All preferences, timers, cities, and custom background photos are stored locally in `localStorage`. Weather, cloud cover, US AQI, UV index, and 6-type pollen data are queried directly from [Open-Meteo](https://open-meteo.com/).

### Does SUPER CLOCK work completely offline?
Yes. All 6 clock faces (including all 7 Grandfather / Heritage dials), timers, 8 bundled MP3 chimes, stopwatch, world timezones, World Map solar terminator, Lunar Cycles, Seasons, and the Night Sky star dome run **100% offline** on Windows, macOS, and Web. Only live weather, cloud cover, and pollen/AQI require internet access.

### How do I reset all settings back to defaults?
Press **`?`** (or click the Help icon) → **Privacy & FAQ** tab → click **Reset All Preferences**.

---

## Contributing & License

### What license is SUPER CLOCK released under?
SUPER CLOCK is open-source under the **[MIT License](LICENSE)**. You are free to use, modify, fork, and distribute it. Pull requests for new clock faces, themes, macOS/Windows refinements, or features are welcome!
