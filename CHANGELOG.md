# Changelog

All notable changes to **SUPER CLOCK** are documented in this file.

## [v2.8.0] — Modular 60-City Global Atlas Catalog & Persistent Click-to-Clear Route Distance Pill

### Refactored & Added
- **Modular 60-City `WorldMap.CITY_CATALOG` (`app/world-map.js`):** Extracted the World City catalog out of `app/app.js` (`-39` net lines removed from `app.js`) into `app/world-map.js` and expanded global coverage from **44 → 60** verified cities across all 6 inhabited continents (adding Seattle, Vancouver, Boston, Washington DC, Bogota, Lima, Santiago, Casablanca, Lagos, Nairobi, Riyadh, New Delhi, Kathmandu, Jakarta, Manila, and Perth), all validated against `Intl.DateTimeFormat`.
- **Persistent Click-to-Clear Geodesic Route Distance Pill (`#mapRouteBadge`):** Whenever a great-circle route is drawn (via `Measure Route`, `Shift+Click`, or 1-click `◎` Fly-to-City on any card), a persistent pill (`✈️ San Marcos, Texas ↔ Tokyo · 6,563 mi (~12h 44m) ✕`) stays visible on the map overlay and clears the route in 1 click.
- **Visible `v2.8.0` QC Badge & 78-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.8.0` with **78/78** passing tests.

---

## [v2.7.0] — Interactive Home Beacon Focus (`H`), Compact World Map Polish & Dynamic Data Versioning

### Added & Improved
- **Interactive Emerald Home Beacon (`WorldMap.formatHomeTooltip` + `H` Hotkey):** Hovering the emerald Home diamond (`.map-home-hit`, with non-occluding outer halo) displays live Home solar altitude, Sunrise/Sunset countdown (`Sunset in 2h 30m`), and day length; clicking it or pressing `H` when focused on the map (or `Focus Home Location on World Map` in `Ctrl+K`) smoothly glides directly to Home.
- **Dynamic Versioned Natural Earth Data Loader:** Replaced the hardcoded `world-map-data.js?v=1.4.0` string in `app/world-map.js` with `core.APP_VERSION` (`world-map-data.js?v=2.7.0`).
- **Compact-Mode World Map Ergonomics & `README.md` Sync:** Refined `html[data-size="compact"]` World Map toolbar, search combobox, legend wrap, and single-column city grid for narrow square windows, updated `README.md` gallery captions, and expanded `npm test` to **76/76** passing tests.

---

## [v2.6.1] — 4 Corner Horological Complications Around Clock Face

### Added
- **4 Corner Horological Complications (`#clockStage`):** Added live, non-intrusive (`pointer-events: none`) corner readouts framing the clock face in Compact, Standard, and Zen modes:
  - **Top-Left:** Day of the week (`MON`–`SUN`)
  - **Top-Right:** Month & year (`JAN`–`DEC`, `2026`)
  - **Bottom-Left:** Day # of the year (`#364 of 365`, leap-year aware)
  - **Bottom-Right:** Live geometric SVG Lunar Cycle phase disc, `% LIT`, and phase name (`Last Quarter`, etc.)
- **Visible `v2.6.1` QC Badge & 75-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.6.1` with **75/75** passing tests.

---

## [v2.6.0] — Modular Probe/Route Tooltip Engine, Click-to-Focus Sun/Moon Zenith & Synced Help Center

### Refactored & Added
- **Complete World Map Tooltip Modularization (`app/world-map.js`):** Extracted `WorldMap.formatProbeTooltip` (now including live Sunrise/Sunset countdowns) and `WorldMap.formatRouteTooltip` out of `app/app.js`, consolidating 100% of World Map tooltip rendering inside `app/world-map.js` with XSS-safe unit tests.
- **Click-to-Focus Subsolar Sun & Sub-Lunar Moon Zenith:** Clicking the golden Sun (`#mapSunCore`) or silver Moon (`#mapMoonCore`) on the World Map — or running `Focus Subsolar Sun Zenith` / `Focus Sub-Lunar Moon Zenith` in `Ctrl+K` — smoothly glides the camera directly to the overhead zenith point.
- **Synced Help Center Guide & 74-Test Suite:** Updated the in-app Help Center (`#helpModal`) World Map guide with all `v2.1–v2.6` features and bumped 3-way QC to `v2.6.0` with **74/74** passing tests.

---

## [v2.5.0] — Modular World Map Tooltip Engine & Full Focused-Map Keyboard Shortcuts

### Refactored & Added
- **Modular XSS-Safe Map Tooltip Formatters (`app/world-map.js`):** Extracted `WorldMap.formatCityTooltip`, `WorldMap.formatSunTooltip`, and `WorldMap.formatMoonTooltip` out of `app/app.js` (`-26` net lines removed from `app.js`), making all city, Sun zenith, and Moon zenith tooltips independently unit-testable with guaranteed HTML escaping.
- **Full Focused-Map Keyboard Power Controls (`#worldMapSvg` + Command Palette):** Added `F` (Fit Active Cities), `G` (Jump to Home Golden Hour), and `Space` (Play/Pause 24h solar rotation) when `#worldMapSvg` is focused — alongside `+`/`-`/Arrows/`0` — plus **`Fit Active Cities on World Map`** in the Command Palette (`Ctrl+K`).
- **Visible `v2.5.0` QC Badge & 72-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.5.0` with **72/72** passing tests.

---

## [v2.4.0] — 1-Click Auto-Fit Active Cities Framing & Live Sunrise/Sunset Countdown Tooltips

### Added & Improved
- **1-Click `Fit` Active Cities Camera Framing (`Core.fitCitiesViewBox` + `#btnMapFitCities`):** Added a smart `Fit` button in `#mapRegionBar` that computes the tightest exact `2:1` equirectangular `viewBox` around the currently visible/filtered cities and smoothly glides the camera (`220 ms` cubic-ease-out) — e.g., clicking `💼 Work 9–5` then `Fit` zooms cleanly to `4.0×` around your active working-hours team.
- **Live Sunrise / Sunset Countdown in Map Tooltips (`Core.inspectEarthPoint` `nextSolarEvent`):** Hovering any pinned city (or probing any point on Earth) now displays exact remaining daylight or night (`Sun +30° · Sunset in 3h 13m` / `Sunrise in 6h 25m` / `Polar Day` / `Polar Night`).
- **70-Test Milestone & Refreshed World Atlas Gallery:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.4.0` with **70/70** passing tests and updated `docs/screenshot-world.png`.

---

## [v2.3.0] — Synchronized World Map Filter Spotlight & DST-Accurate UTC/Relative Offset Badges

### Added & Improved
- **Synchronized World Map SVG Filter Spotlight (`app/world-map.js` + `app/styles.css`):** Selecting `☀️ Day`, `🌙 Night`, or `💼 Work 9–5` in `#worldFilterBar` now spotlights matching cities on the Natural Earth SVG map while smoothly dimming non-matching pins, leader lines, and labels (`opacity: 0.22`), keeping the map and grid 100% visually unified via `Core.filterWorldCities`.
- **Live DST-Accurate UTC & Relative Delta Badges (`Core.getTimezoneOffsets` + `.world-offset-badge`):** Every World Clock card now displays its live UTC offset and relative time difference from your local clock (e.g., `UTC-7 · -1h`, `UTC-6 · Local`, `UTC+9 · +15h`, `UTC+5:30 · +5.5h`), eliminating mental timezone arithmetic.
- **Visible `v2.3.0` QC Badge & 68-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.3.0` with **68/68** passing tests.

---

## [v2.2.0] — Searchable World City Quick-Add Combobox & Live Day/Night/Work Filter Pills

### Added & Improved
- **Searchable City Quick-Add Combobox (`Core.searchCityCatalog` + `#worldCitySearch` / `#worldCityDropdown`):** Replaced the unstyled native OS `<select>` dropdown in World Clock with an Obsidian/Amber type-to-search combobox supporting instant substring matching by city name or IANA timezone, unpinned prefix ranking, keyboard `ArrowUp`/`ArrowDown`/`Enter`/`Escape` navigation, and 1-click `+ Add City`.
- **Live-Counted World Grid Filter Bar (`Core.countWorldCityStates` + `Core.filterWorldCities` + `#worldFilterBar`):** Added 1-click `All`, `☀️ Day`, `🌙 Night`, and `💼 Work 9–5` filter pills with live counts that update dynamically as you scrub time, plus clickable `Business Hrs` pill toggling and a 1-click `Show All Cities` empty-filter recovery state.
- **Visible `v2.2.0` QC Badge & 66-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.2.0` with **66/66** passing tests.

---

## [v2.1.0] — Retina 2160×1080 PNG Map Export, West→East Geographic City Sort & Zen-Mode Topbar Fix

### Added & Fixed
- **Zen-Mode Topbar Occlusion Fix (`app/styles.css`):** Added `padding-top: 56px` clearance for non-clock workspace views (`World`, `Sky`, `Alarms`, `Timers`, `Stopwatch`) in `Zen Full` mode so the auto-hiding topbar never intercepts pointer clicks on top controls.
- **2160×1080 Retina PNG World Map Export (`WorldMap.exportPng` + `⬇ PNG`):** Added a 1-click high-resolution PNG rasterizer inside `⚙ Layers` and Command Palette alongside `⬇ SVG`, sharing a unified CSS-variable-resolving `WorldMap.serializeSvg()` helper so snapshots paste effortlessly into Slack, Teams, Discord, or iMessage.
- **1-Click West → East Geographic City Sort (`Core.sortCitiesWestToEast` + `⇄ W→E`):** Sorts pinned World Clock city cards strictly by longitude (`-180° → +180°`, e.g. Phoenix → Austin → Chicago → New York → Buenos Aires → London → UTC → Paris → Tokyo → Sydney) so cards mirror the left-to-right World Map.
- **Visible `v2.1.0` QC Badge & 64-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v2.1.0` with **64/64** passing tests.

---

## [v2.0.1] — Modular `app/night-sky.js`, Mode Scroll-to-Top & Refreshed `v2.0.1` Gallery

### Changed & Polished
- **Modular Night Sky Engine (`app/night-sky.js`):** Extracted the 65-star J2000 catalog, 14 constellations, 140-star background field, and planetary dome renderer out of `app/app.js` (`-371` net lines removed from `app.js`), mirroring `app/world-map.js` with **62/62** passing tests.
- **Scroll-to-Top on Mode Switch (`applyMode`):** Automatically resets viewport, `.main-stage`, and active `.view` scroll positions on mode switch so top controls (`#btnSkyPlay`, Time Scrubber, etc.) are never occluded.
- **Refreshed `docs/` Screenshot Gallery:** Updated `docs/screenshot-world.png`, `docs/screenshot-sky.png`, and added `docs/screenshot-sundial.png` showcasing `v2.0.1` in `README.md`.

---

## [v2.0.0] — Major Flagship Release: Planetary Night Sky, Seasonal 3D Sundial & Horological World Atlas

### Added
- **Planetary Night Sky Planisphere (`app/core.js` + `app/app.js`):**
  - Added 100% offline J2000 Keplerian ephemeris (`Core.approxVisiblePlanets()`) plotting live **Venus**, **Mars**, **Jupiter**, and **Saturn** (complete with tilted ring!) across the overhead Night Sky dome (`#skyCanvas`).
  - Added **`▶ Play Night`** (`#btnSkyPlay` & Command Palette) for smooth 24-hour animated sky rotation.
  - Added interactive **Star & Planet Inspector** (`#skyInspectPill`) showing name, magnitude/type, and live Altitude/Azimuth on hover or click.
- **Seasonal 3D WebGL Sundial & Gnomon Latitude Engraving (`app/sundial3d.js`):**
  - Added **`Now` / `Jun` / `Eqx` / `Dec`** seasonal shadow preview bar (`#sdSeasonBar`) so users can watch how the 3D brass gnomon shadow & solar altitude shift across Summer Solstice, Equinox, and Winter Solstice in real time.
  - Engraved the exact live **`GNOMON <lat>°`** horological latitude angle directly onto the 3D WebGL stone/brass dial face (`29°53′N · 97°56′W · GNOMON 29.9°`).
- **60-Test Milestone & Official `v2.0.0` Release Tag:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to **`v2.0.0`** with **60/60** passing unit, ephemeris, geodesic, planetary & parity tests, and tagged `v2.0.0` for automated Windows + macOS Universal builds.

---

## [v1.18.0] — Interactive Sun & Moon Zenith Tooltips & 100% Zoom-Adaptive World Map Capstone

### Added
- **Interactive Subsolar Sun & Sub-Lunar Moon Hover Tooltips:** Hovering `#mapSunCore` now displays live `☀️ Subsolar Zenith` coordinates and True Solar Noon status, while hovering `#mapMoonCore` displays live `🌙 Sub-Lunar Zenith` coordinates, lunar phase name, and illumination percentage (`Waning Gibbous · 64% lit`), with `pointer-events: none` on wide glow halos so city pins are never occluded.
- **100% Zoom-Adaptive Vector Scale Invariance:** Extended inverse-zoom scaling to `#mapGrid` graticule lines & labels and `#mapSunCore`/`#mapSunGlow`/`#mapMoonCore`/`#mapMoonGlow` orbs, completing uniform cartographic precision across every single SVG layer from `1×` to `4×`.
- **Visible `v1.18.0` QC Badge & 56-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.18.0` with **56/56** passing tests.

---

## [v1.17.0] — Smooth 220ms Camera Glide, Fine Engraved Zoomed Coastlines & Live Solar Noon Meridian

### Added
- **Smooth `220 ms` Cubic-Ease-Out Camera Glide (`WorldMap.animateViewBox` + `Core.lerpViewBox`):** Flying to a Region Preset, clicking `◎` Locate on any city card, or clicking `↺ Reset` now glides smoothly across the globe (auto-canceling on manual wheel/pan and snapping instantaneously under `prefers-reduced-motion`).
- **Fine Engraved Zoomed Coastlines:** `#mapContinents` (`0.55 → 0.18` at `3.0×`) and `#mapLakes` (`0.40 → 0.13`) borders now scale inversely with zoom so zoomed regions render like a fine engraved atlas.
- **Live Solar Noon Meridian Hairline (`#solarNoonLine`):** Plots a subtle, zoom-adaptive vertical golden dashed meridian through the Subsolar Longitude (`12:00` Solar Noon) from pole to pole.
- **Visible `v1.17.0` QC Badge & 54-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.17.0` with **54/54** passing tests.

---

## [v1.16.0] — Modular World Map Cleanup, Zoom-Adaptive Vector Strokes & 1-Click Reset Map

### Added & Refactored
- **Modular SVG Encapsulation (`app/world-map.js`):** Extracted `WorldMap.exportSvg()` and `WorldMap.syncReticleScale()` out of `app/app.js` (`-28` net lines removed from `app.js`), consolidating all SVG vector manipulation inside `app/world-map.js`.
- **Zoom-Adaptive Vector Stroke Weights:** Terminator horizon, glow, ecliptic arc, great-circle flight arcs, and Solar Analemma strokes now scale inversely with `viewBox` zoom (`#terminatorLine: 1.25 → 0.52`, `.map-flight-line: 1.8px → 0.75px` at `2.4×`), keeping zoomed cartography razor-fine.
- **1-Click `↺ Reset` Map:** Added `#btnMapResetAll` inside the `⚙ Layers` footer (and Command Palette `Reset World Map View & Overlays`) to return zoom (`Global`), season (`Now`), scrubber (`Live Now`), flight arc, and probe/antipode reticles to pristine defaults in 1 click.
- **Visible `v1.16.0` QC Badge & 52-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.16.0` with **52/52** passing tests.

---

## [v1.15.0] — 1-Click Fly-to-City + Home Flight Arc & Zoom-Adaptive Reticles (50-Test Milestone)

### Added
- **1-Click `◎` Fly-to-City & Direct Home-to-City Flight Arc:** Added a subtle `◎` locate icon on every World Clock card powered by `Core.focusCityViewBox()` that smoothly zooms the map `2.4×` onto that city and draws the glowing cyan great-circle flight arc directly from your Home Location (`Located Tokyo · 6,563 mi (~12h 44m) from Home`).
- **Zoom-Adaptive Probe & Antipode Reticles:** Added `syncProbeReticleScale()` so `#mapProbeRing`/`#mapProbeDot` and `#mapAntipodeRing`/`#mapAntipodeDot` scale inversely with `viewBox` zoom (`r: 8.0 → 3.33` at `2.4×`), matching pins and Home Beacon precision at every zoom level.
- **Visible `v1.15.0` QC Badge & 50-Test Milestone Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.15.0` with **50/50** passing unit, ephemeris, geodesic & parity tests.

---

## [v1.14.0] — Live Earth Antipode Marker, 1-Click Copy Coords & In-App Help Sync

### Added
- **Live Diametrically Opposite Earth Antipode Marker (`#mapAntipodeGroup`):** Clicking anywhere on the World Map now plots both the amber solar probe reticle and a cyan dashed Antipode reticle on the exact opposite side of the planet (`Core.computeAntipode()`), showing antipodal coordinates right in the tooltip (`Antipode 21.8°S, 44.7°E`) and clearing cleanly on `Escape`.
- **1-Click `📋` Copy Coordinates on Earth Solar Probe:** Added a compact copy button (`[data-copy-coords]`) inside the Earth Probe tooltip to copy exact decimal `lat, lon` (`Copied coordinates: 21.82, -135.27`) in one click.
- **In-App Help Center & `HELP.md` Sync:** Updated the searchable in-app Help Center modal (`#helpModal`) and `HELP.md` to document every World Map capability and shortcut (`⚙ Layers`, `UTC Bands`, `Analemma`, `Golden Hour`, `Play 24h`, `Export SVG`, `Antipode`, `+`/`-`/Arrows/`0`).
- **Visible `v1.14.0` QC Badge & 48-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.14.0` with **48/48** passing tests.

---

## [v1.13.0] — Keyboard Map Navigation, Home-to-City Distance & 1-Click Golden Hour Jump

### Added
- **Full Keyboard Pan & Zoom on World Map:** Made `#worldMapSvg` keyboard-focusable (`tabindex="0"`) with `+`/`=` (zoom in), `-` (zoom out), `Arrow` keys (pan), and `0` (reset to Global) so keyboard-only users have full 1x–4x atlas navigation.
- **Home-to-City Great-Circle Distance on Pin Hover:** Hovering any city pin now calculates live great-circle distance from your Home Location (`4,943 mi from Home`) directly in the floating tooltip.
- **1-Click `🌇 Golden Hour` Sunset Jump:** Added `Core.findNextGoldenHourOffsetMin()` + `🌇 Golden Hour` button inside `⚙ Layers` (and Command Palette) that glides the Time Scrubber directly to your Home Location's Golden Hour sunset (`Sun +4.1°`).
- **Visible `v1.13.0` QC Badge & 46-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.13.0` with **46/46** passing tests.

---

## [v1.12.0] — Live Home Location Beacon, Persistent Map Layers & Zoom Reset Pill

### Added
- **Live User Home Location Beacon (`#mapHomeMarker`):** Plots a zoom-adaptive emerald compass diamond & dashed ring at your Home Weather Location (`state.weatherLocation`, e.g. San Marcos, TX) on the World Map (`pointer-events: none`), toggleable via `Home Pin` inside `⚙ Layers`.
- **Persistent Map Layer Preferences:** `UTC Bands`, `Analemma`, and `Home Pin` preferences now persist cleanly across restarts via `Core.sanitizeState()` & `localStorage`.
- **Live Zoom-Level Reset Pill (`2.1× ↺`) & `Escape` Popover Dismissal:** Whenever zoomed beyond `1×`, a compact monospace zoom pill appears beside `⚙ Layers` for 1-click reset to `Global`, and pressing `Escape` now cleanly dismisses the open `⚙ Layers` popover.
- **Visible `v1.12.0` QC Badge & 44-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.12.0` with **44/44** passing tests.

---

## [v1.11.0] — Simplified Map Layers Popover, Atmospheric Twilight Bands & SVG Poster Export

### Added & Simplified
- **Unified `⚙ Layers` Popover (50% Fewer Floating Map Buttons):** Consolidated `UTC Bands`, `Analemma`, `Season Preview` (`Now`/`Jun 21`/`Equinox`/`Dec 21`), and `Export SVG` into a single frosted top-left `⚙ Layers` popover with a live amber indicator dot when any overlay/season is active—cutting floating map buttons from 10 down to 5 (`⚙ Layers` + 4 region presets) with zero collision even on compact windows.
- **3-Band Atmospheric Twilight Depth (`0°` / `-6°` / `-18°`):** Added `Core.computeTerminatorBandPath()` rendering layered Civil Twilight (`-6°`) and Astronomical Night (`-18°`) contours behind the solar horizon terminator for smooth dusk-to-night realism.
- **1-Click `⬇ Export SVG` Horological Poster:** Export the live World Map (resolved theme colors, Natural Earth vectors, layered twilight, cities, Analemma & geodesic arcs) as a standalone `1440×720` `.svg` file from `⚙ Layers` or Command Palette.
- **Visible `v1.11.0` QC Badge & 42-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.11.0` with **42/42** passing tests.

---

## [v1.10.0] — Zoom-Adaptive Cartography & Annual Figure-8 Solar Analemma

### Added
- **Zoom-Adaptive Cartographic Pin & Label Scaling:** `WorldMap.render()` now scales city pin radii, halos, leader lines, anti-overlap exclusion boxes, and typography inversely with the SVG `viewBox` zoom level (`9.5px` at Global → `3.17px` at 3x Europe zoom), keeping labels razor-sharp at every zoom level from `1x` to `4x`.
- **Annual Figure-8 Solar Analemma Overlay (`Analemma` Toggle):** Added `Core.computeEquationOfTimeMin()` and `Core.sampleSolarAnalemma()` (antimeridian-safe) plus `#btnMapAnalemma` (and Command Palette action) to plot the glowing golden figure-8 annual path of the Sun at the current UTC hour, updating live as you scrub or animate time.
- **Visible `v1.10.0` QC Badge & 40-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.10.0` with **40/40** passing tests.

---

## [v1.9.0] — Smooth Map Pan/Zoom & 1-Click Nearest-City Pin from Earth Probe

### Added
- **Smooth Mouse-Wheel Zoom, Drag-to-Pan & Double-Click Reset:** Added `Core.zoomViewBox()` and `Core.panViewBox()` (preserving exact `2:1` framing from `1x` to `4x` inside `720×360`) so users can scroll-zoom into any coastline, drag-pan smoothly (`grab`/`grabbing`), and double-click anywhere on the map to reset back to `Global`.
- **1-Click `+ Pin <City>` from Earth Solar Probe:** Added `Core.findNearestCity()` so clicking any landmass on the World Map offers a 1-click amber `+ Pin <City>` pill right inside the solar probe tooltip to add the nearest major city directly to the World Clock.
- **Visible `v1.9.0` QC Badge & 38-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.9.0` with **38/38** passing tests.

---

## [v1.8.0] — Animated 24-Hour Solar Rotation & Solstice/Equinox Map Preview

### Added
- **24-Hour Animated Solar Playback (`▶ Play 24h`):** Added a 1-click Play/Pause button in the World Time Scrubber (and Command Palette) that smoothly sweeps the golden-hour terminator, Subsolar Sun, Sub-Lunar Moon, and Business-Hours overlap across a full 24-hour Earth rotation (`requestAnimationFrame`, pauses automatically on manual drag, reset, or mode switch).
- **1-Click Solstice & Equinox Seasonal Preview (`Now` / `Jun 21` / `Equinox` / `Dec 21`):** Added a top-left frosted seasonal switcher (`#mapSeasonBar`) powered by `Core.getSeasonPreviewDate()` so users can compare Summer Solstice (`23.4°N`), Equinox (`~0°` straight terminator), and Winter Solstice (`23.4°S`) daylight curves and Polar Day/Night instantaneously without changing their clock.
- **Visible `v1.8.0` QC Badge & 36-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.8.0` with **36/36** passing tests.

---

## [v1.7.0] — Interactive UTC Timezone Bands & Earth Probe Astronomical Day-Length

### Added
- **24-Hour UTC Meridian Timezone Bands (`#mapTzBands`):** Added a 1-click **`UTC Bands`** toggle in the World Map region bar (and Command Palette) that overlays 24 alternating 15° meridian strips (`UTC-12` to `UTC+11`) with an amber-tinted Prime Meridian (`UTC`) and top-edge offset labels, using `pointer-events: none` so pin clicks and Earth solar probes remain unobstructed.
- **Astronomical Day-Length & Mean Local Sunrise/Sunset on Earth Solar Probe:** Upgraded `Core.inspectEarthPoint()` with polar-safe sunrise hour-angle math (`cosH0 = -tan(lat) * tan(decl)`) so clicking anywhere on Earth now reports exact day length (`Day 11h 47m`, `24h (Polar Day)`, or `0h (Polar Night)`) and mean local solar sunrise–sunset (`🌅 06:07–17:53`).
- **Responsive Map Legend & Visible `v1.7.0` QC Badge:** Enabled clean flex-wrapping on `.world-map-legend`, bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.7.0`, and expanded the automated test suite to **34/34 passing tests**.

---

## [v1.6.0] — Regional Map Zoom Presets & Live Sub-Lunar Moon Marker

### Added
- **2:1 Regional Map Zoom Presets (`Global` / `Americas` / `Europe` / `Asia-Pacific`):** Added a frosted segmented region switcher on the Natural Earth World Map with exact 2:1 `viewBox` framing and `Core.clientPointToSvgCoords()` so click-anywhere solar probes remain exact at every zoom level.
- **Live Sub-Lunar Moon Marker (`#mapMoonGroup`):** Added `Core.computeSublunar()` to plot the silver-blue sub-lunar point (directly beneath the Moon) alongside the golden Subsolar Sun as you watch or scrub time across the globe.
- **Visible `v1.6.0` QC Badge & 32-Test Suite:** Bumped `package.json`, `app/core.js`, and `#appVersionBadge` to `v1.6.0` with 32 passing tests.

---

## [v1.5.0] — Best-Overlap Meeting Finder & Great-Circle Flight Arc Calculator

### Added
- **1-Click Best Overlap Meeting Window Finder:** Added `Best Overlap` button in World Clock (and Command Palette) that scans `[-12h..+12h]` in 30-minute steps to find peak 9 AM–5 PM working-hours overlap across all pinned cities and glides the Time Scrubber directly there.
- **Great-Circle Geodesic Flight Arc & Distance Calculator:** Added `Measure Route` button (or `Shift+Click` any two city pins on the Natural Earth map) to render an antimeridian-safe spherical great-circle flight arc with live miles/km distance and estimated commercial jet flight time (`Escape` clears).
- **Visible `v1.5.0` QC Badge & 30-Test Suite:** Bumped `package.json`, `app/core.js`, and visible `#appVersionBadge` to `v1.5.0` with 3-way parity testing, geodesic haversine/slerp unit tests, and zero-occlusion `pointer-events: none` map leader lines.

---

## [v1.4.0] — Interactive Natural Earth World Map, 40 Studio Tones, Fluid Face Scaling & Version QC

### Added
- **Visible Version QC Badge (`v1.4.0`):** Added a crisp version pill right beside `SUPER CLOCK` in the topbar, enforced by automated 3-way parity testing across `package.json`, `app/core.js`, and `app/index.html`.
- **Modular World Map Engine (`app/world-map.js`) & Interactive Geography:** Extracted map rendering (`-225` lines from `app.js`), added a golden-hour twilight glow band, `EQ`/`23.4°N`/`23.4°S` graticule labels, **floating city pin hover tooltips** (live time + solar altitude), **click-anywhere Earth solar/coordinate inspector** (dashed amber reticle + local solar time + Daylight/Twilight/Night phase), **live Business-Hours overlap pill** (`X/Y Business Hrs`), and bidirectional card-to-map pin highlighting.
- **20 New Web Audio Studio Alarm & Timer Tones (40 Total Sounds):** Added `app/synth-tones.js` with 20 polyphonic tones across 4 groups + Web Audio `decodeAudioData` MP3 playback (immune to Electron ASAR `<audio>` bugs) and normalized 10 quiet MP3s (`felt-piano.mp3` boosted `+40 dB` to `-16 LUFS`).
- **5-Minute Finite Alarm Auto-Stop Ceiling:** Recurring alarms and completed timers automatically silence after 5 minutes (`300,000 ms`) while keeping recurring schedules armed for the next day.
- **Fluid Container-Query Scaling Across All 7 Clock Faces:** Upgraded Kinetic Flip, Editorial, Orbital Solar, Chronograph, Word Matrix, Grandfather, and 3D Sundial to expand edge-to-edge on collapsed-dock and maximized displays.

---

## [v1.2.0] — 3D Sundial, Dog-Safe Alarms, Command Palette & Performance Overhaul

### Added
- **3D WebGL Sundial & Lunar Moondial (7th Clock Face):** Interactive brass-gnomon San Marcos, TX sundial & nocturnal moondial with real solar/lunar shadow casting, Auto/Solar/Lunar toggle, drag-to-orbit camera, and `±12h` Play scrubber—lazy-loaded on demand (`vendor/three.min.js` + `sundial3d.js`).
- **Dog-Safe Alarm Clock Mode (`2` / `A`):** Full alarm workbench with Gentle Fade-In volume ramp, repeat schedules (Once / Weekdays / Daily / custom days), configurable snooze, custom Obsidian/Amber toggle switch, and 3 one-click Gentle Wake presets.
- **Natural Earth 110m Vector World Map & Accurate Geography:** Replaced stylized continent blobs with exact 2:1 equirectangular Natural Earth 110m cartography (177 countries + 24 major lakes, lazy-loaded via `app/world-map-data.js`), added **Phoenix, AZ** (`America/Phoenix`), interactive clickable map pins, 1-click **Copy All Times** meeting scheduler, and fixed city lookup so Austin & Phoenix always pin accurately.
- **Horological Command Palette (`Ctrl+K` / `Cmd+K` / `/`):** Frosted-glass spotlight palette for instant fuzzy navigation across all 7 faces, 7 heritage dials, 6 modes, 5 themes, and settings—plus natural-language quick timers (`5m tea`), quick alarms (`alarm 7:30am walk dog`), quick city add (`add phoenix`), and `Copy All World / Meeting Times`.
- **Modular Pure Core, XSS Hardening, WCAG Focus Trap & 22-Test Suite (`npm test`):** Extracted pure astronomy/alarm/sanitization/escaping logic into `app/core.js`, added HTML escaping across user labels, WCAG 2.2 AA `Tab` focus trapping in open modals, live browser tab title countdown complication, and a 22-test Node test suite including solstice/equinox/Polaris ephemeris checks.
- **20 Bundled Studio Offline Sounds & Global Mute (`Q`):** Expanded audio library (Abbey Mellow, Rhodes Dawn, Felt Piano, San Marcos Creek, Kalimba Lullaby, Harp Breeze, Bamboo Wind, Raindrop Marimba, Acoustic Harmonics, Mantel Velvet Bong) plus instant Global Mute (`Q`) with clickable `MUTED` topbar pill.
- **Non-Destructive Undo Toasts:** Deleting an alarm, timer, or world city offers a 5-second `Undo` action in the toast.
- **Accessibility Core & Automated Test Suite (`npm test`):** Added `:focus-visible` amber focus rings, `@media (prefers-reduced-motion: reduce)`, ARIA labels/live regions, corrupted `localStorage` sanitization, and a 9-test zero-dependency Node test suite (`tests/superclock.test.mjs`).

### Fixed & Optimized
- **77% Faster Boot & 5.07 MB Smaller Bundle:** Optimized all 9 dial JPEGs (`6.89 MB → 1.82 MB`, `-73.5%`), lazy-loaded Three.js + Sundial3D (`-640 KB` on boot), and deferred Grandfather dial image fetches until active (`1,660 ms → 375 ms` local load).
- **Mobile `390×844` Header & Iconography:** Fixed narrow-viewport topbar overflow with superscript corner badges and compact controls, and replaced the Timers icon with a distinct hourglass SVG.
- **Keyboard Shortcuts:** Fixed `Escape` closing Help Center & Settings even when a search input is focused, and ignored `Ctrl`/`Meta`/`Alt` combos so browser shortcuts are never hijacked.

---

## [v1.1.0] — Cross-Platform macOS & Windows Polish, Grandfather Chimes & Desktop Tray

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
