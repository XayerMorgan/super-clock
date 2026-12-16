# Changelog

All notable changes to **SUPER CLOCK** are documented in this file.

## [Unreleased / v1.1.0] — Cross-Platform macOS & Windows Polish, Grandfather Chimes & Desktop Tray

### Added
- **Grandfather / Heritage Clock Face (7 Bundled Offline Dials + `G` Shortcut):** Added 6 English & magical dials (**Westminster Big Ben**, **Royal Astronomer's Orrery**, **Tudor Manor Brass**, **Enchanted Fae Forest**, **Royal Kensington Porcelain**, **Gothic Cathedral Alchemy**) plus the **Aztec / Mayan Sun Stone** dial, all paired with live 60fps SVG filigree spade/lancet hands and adaptive light/dark/turquoise hand palettes.
- **Windows NSIS Installer (`SuperClock-Windows-Setup.exe`):** Added a guided Windows installer (`npm run build:win:installer`) with Start Menu & Desktop shortcuts, selectable install directory, and clean uninstaller alongside `SuperClock-Windows-Portable.exe`.
- **Austin, TX on World Clock:** Added `Austin, TX` (`America/Chicago`) as a default city on the World Clock and Follow-the-Sun World Map.
- **macOS Universal Support (`arm64` + `x64`):** Added full macOS Universal `.dmg` and `.zip` build targets (`npm run build:mac`), multi-resolution `build/icon.icns`, native Dock icon, `setVisibleOnAllWorkspaces` across all macOS Spaces & full-screen apps, and async `leave-full-screen` Micro Pill sizing.
- **Automated Cross-Platform CI/CD:** Added `.github/workflows/build.yml` to build Windows Setup + Portable `.exe` (`windows-latest`) and `SuperClock-macOS-universal.dmg` / `.zip` (`macos-latest`) automatically on version tags or manual dispatch.
- **8 Studio-Grade Offline MP3 Chimes:** Bundled local audio for *Warm Parlor Westminster (Soft)*, *Soft Cathedral Winchester (Mellow)*, *Winchester Grandfather (Bold)*, *Westminster Big Ben (Bold)*, *Zen Singing Bowl*, *Crystal Chime*, *Horological Bell*, and *Modern Pulse*.
- **Grandfather Clock Scheduling:** Quarter-hour melodies (`:15`, `:30`, `:45`), 1–12 hour bongs, volume slider, Quiet Hours (10 PM – 7 AM), and live **Test Quarter** / **Test Hour + Bong** controls.
- **Run on Startup & System Tray / Menu Bar:** Native login-item persistence (including Windows portable `.exe` `PORTABLE_EXECUTABLE_FILE` handling and macOS Login Items) and a System Tray / Menu Bar icon with quick mode, pin, keep-awake, startup, and quit controls.

### Fixed
- **Word Matrix Proportional Sizing:** Widened proportionally to stage aspect ratio and strictly bounded the 10-row grid so it never overlaps face-switcher chips or telemetry cards.
- **Windows Micro Pill Clipping:** Eliminated the Win32 `WS_CAPTION` white strip behind the rounded Micro Pill by disabling native frame flags on `win32` and applying exact pixel-accurate capsule clipping via `mainWindow.setShape()`.
- **Weather & Micro Pill Sync:** Synchronized live weather temperature and conditions across the main telemetry dock, collapsed summary pill, and Micro Pill HUD.
- **Documentation & Screenshots:** Updated `README.md`, `HELP.md`, `FAQ.md`, in-app Help Center, and refreshed all screenshots across every view.

---

## [v1.0.0] — Initial Flagship Release
- 5 precision clock faces (**Chronograph**, **Kinetic Flip**, **Orbital Solar**, **Editorial**, **Word Matrix**).
- 5 themes (**Obsidian**, **Braun**, **Cyber HUD**, **Solaris VFD**, **Arctic**) + local custom photo backgrounds with dim/blur sliders.
- Collapsible 6-card telemetry dock (Weather, Today, Solar, Lunar Cycle, Hemisphere-Aware Season, Allergy/AQI/UV via Open-Meteo).
- World Clock with live **Follow-the-Sun Solar Terminator**, 16-slot anti-overlap pins, and `±12h` Time Scrubber.
- Real-time location-based **Night Sky Planisphere** (65 stars, 14 constellations, LST, Moon/Sun, cloud cover).
- Multi-Timers, millisecond Stopwatch with laps, Always on Top, Keep Awake, Opacity slider, and searchable in-app Help Center.
