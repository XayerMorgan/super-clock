# SUPER CLOCK — Recursive Self-Improvement Log

## Project Profile
- **Project:** SUPER CLOCK (`d:/Vibe Code Repo/super clock`)
- **Type:** Utility / Horological Desktop & Web App (HTML/CSS/JS + Electron)
- **Audience:** Desktop & web power users, focus workers, astronomy/horology enthusiasts, and pet owners (dog-safe gentle wake-ups) who want a zero-telemetry, offline-first, always-available timepiece, alarm, timer, world clock, and night sky instrument.
- **Winning Sentence:** *This product wins when the user feels calm, grounded, and quietly delighted every time they glance at time passing.*

## Protect What Works (Do Not Sand Off)
1. **Horological craft & visual restraint:** Obsidian & Warm Amber palette, 60fps hi-beat Swiss chronograph with day-progress subdial, 7 heritage Grandfather dials, and 3D WebGL San Marcos Sundial / Lunar Moondial.
2. **100% local & private architecture:** Zero telemetry, zero accounts, zero API keys; all 7 clock faces, 20 bundled MP3 sounds, astronomical math (solar terminator, lunar phase, seasons, LST planisphere), and custom photo backgrounds run locally offline.
3. **Thoughtful daily-driver ergonomics:** Collapsible Info Dock (`Hide Info` / `I`), 4 window sizes including frameless Micro Pill HUD, Always on Top (`P`), Keep Awake (`K`), and dog-safe Gentle Fade-In alarms.

---

## Phase 0: Baseline (2026-12-19)

### Baseline Measurements
| Metric | Value | Source |
|---|---|---|
| JS syntax check (`node --check`) | 4/4 pass (`app.js`, `sundial3d.js`, `electron/main.js`, `electron/preload.js`) | Measured |
| Total `app/` size | 9,493,026 B (9.05 MB) | Measured |
| `app/dials/` size (9 JPEGs, 1024×1024) | 7,222,383 B (6.89 MB; 680–912 KB each) | Measured |
| `app/sounds/` size (20 MP3s) | 1,322,855 B (1.26 MB) | Measured |
| `app/vendor/three.min.js` | 607,784 B (593.5 KB, loaded eagerly on initial page load) | Measured |
| Source files (`app/` + `electron/`) | 37 files (`app.js` 134.6 KB, `index.html` 64.4 KB, `styles.css` 62.3 KB, `sundial3d.js` 31.6 KB) | Measured |
| Initial page load (wall-clock, localhost:8765) | 1,660 ms (13 requests, 0 failed, 0 console errors) | Measured |
| DOM node count | 1,179 (Clock view) → 1,298 (after visiting all modes) | Measured |
| `prefers-reduced-motion` / `:focus-visible` rules | 0 / 0 in `app/styles.css` | Measured |
| In-page rAF FPS | UNVERIFIED (browser sandbox lacks `page.evaluate` / `rAF` probe) | UNVERIFIED |

### Known Baseline Bugs & Friction
1. **`Escape` broken in Help Center & Settings:** `keydown` handler in `app/app.js:3282` returns early on `INPUT`/`SELECT` before handling `Escape`, so auto-focused Help search traps `Escape`. Also missing `e.ctrlKey || e.metaKey || e.altKey` guard (so `Ctrl+T`, `Ctrl+S`, `Ctrl+F` hijack browser shortcuts).
2. **Mobile (`390×844`) topbar overflow:** `Cycle Size` is half-clipped (`x=371..403`) and `Help` (`x=407`) + `Settings` (`x=443`) are pushed completely off-screen. Also `Timers` and `Stopwatch` icons are nearly identical when text labels collapse.
3. **Eager 3D WebGL & heavy asset loading on boot:** `init()` calls `updateSundial()` unconditionally even when on Chronograph, booting Three.js + WebGL on startup. `three.min.js` (594 KB) loads synchronously; 9 dial JPEGs total 6.89 MB.
4. **Outdated Help Center & Settings copy:** Claims "6 Precision Clock Faces", "All 5 clock faces", "8 bundled chimes", and `1-5 Switch Mode` instead of 7 faces (Sundial), 6 modes (Alarms), and 20 bundled sounds.
5. **Alarms empty state & raw OS checkbox:** Huge empty right-hand card with no 1-click quick-add presets; `Gentle Fade-In` uses unstyled blue browser checkbox; `Once / Weekdays / Daily` lack button affordance; placeholder text clips (`Walk Do`).
6. **Zero undo on destructive actions:** Deleting an alarm, timer, or world city is permanent with no Undo action in the toast.
7. **Zero keyboard focus-visible rings & reduced-motion support:** No `:focus-visible` or `@media (prefers-reduced-motion: reduce)` in `styles.css`.
8. **No automated test suite:** Only manual verification; no unit tests for time formatting, alarm scheduling, solar/lunar astronomy math, or state persistence.

### Baseline Scorecard (1–10)
| # | Dimension | Baseline | Evidence |
|---|---|---|---|
| 1 | Core value | 8 | All 7 faces, 6 modes, timers, stopwatch, world clock, night sky, alarms work with 0 console errors. |
| 2 | User experience | 6 | Strong desktop flow, but `Escape` fails in Help, `Ctrl+key` hijacks browser shortcuts, mobile header clips Help/Settings off-screen, Alarms empty state has no quick-add, no Undo on delete. |
| 3 | Visual craft | 7 | Refined Obsidian/Amber aesthetic and gorgeous dials, but Alarms has raw blue OS checkbox, unstyled day-preset text, clipped placeholder, and nearly identical Timers/Stopwatch icons on mobile. |
| 4 | Sound and feedback | 7 | 20 bundled studio chimes, dog-safe fade-in, quiet hours, volume slider; lacks mute shortcut & undo feedback. (Audio playback itself UNVERIFIED in headless browser.) |
| 5 | Performance | 5 | 9.05 MB `app/` (6.89 MB oversized dial JPEGs), synchronous 594 KB `three.min.js` + eager WebGL init on boot even when Sundial is inactive; 1,660 ms local load. |
| 6 | Code health | 5 | Clean syntax, zero console errors, but monolithic 3,407-line `app.js`, 0 automated tests, stale Help/Settings copy out of sync with features. |
| 7 | Reliability | 6 | LocalStorage persistence & graceful offline math, but no undo recovery on deletes, no corrupted-storage guard tests, eager WebGL init can fail silently if unsupported. |
| 8 | Accessibility | 4 | Zero `:focus-visible` styles, zero `prefers-reduced-motion` support, `Escape` trapped in Help search input, missing ARIA labels on several icon/nav controls. |
| 9 | Identity | 8 | Unmistakably its own horological instrument (Grandfather heritage dials, San Marcos 3D Sundial/Moondial, dog-safe alarms, astronomical sky). |
| 10 | Wow | 7 | Grandfather dials + 3D Sundial + Follow-the-Sun map are impressive, though Sundial/Alarms/Quick-Command polish can elevate the everyday "show a friend" moment. |
| | **Average** | **6.3** | |

---

## Playbook (Recursive Method Notes)
- **Initial Rule:** Always verify UI changes in both desktop (`1280×800`) and mobile (`390×844`) viewports via the browser subagent, plus run automated Node checks after every edit.
- **Pass 1 Learning:** Always test narrow/mobile headers with **active badges** (Alarm + Timer counts visible) so dynamic badges never trigger overflow, and verify CSS/JS edits in a fresh tab so Chromium MemoryCache cannot serve stale assets.
- **Pass 2 Learning:** Run `npm test` before every browser pass to catch unreferenced assets or broken DOM IDs in <500 ms, and audit the full initial network request list to spot eager hidden-view image/script fetches.

---

## Pass 1: Mobile Ergonomics, Keyboard/A11y Core, Undo Toasts & Alarms Craft (2026-12-19)

### Changes Shipped
1. **Keyboard & Overlay Fixes (`app/app.js`, `app/index.html`):**
   - `Escape` now runs *before* the `INPUT`/`SELECT` guard, so pressing `Escape` closes Alarm Banner → Help Center (even with Search focused) → Settings Drawer → Zen Mode.
   - Added `e.ctrlKey || e.metaKey || e.altKey` guard so single-key shortcuts never hijack browser/OS shortcuts (`Ctrl+T`, `Ctrl+F`, `Ctrl+S`, `Ctrl+P`).
   - Updated Help Center and Settings shortcut docs to accurately reflect **7 Clock Faces** (including 3D Sundial / Lunar Moondial), **6 Modes (`1–6`, `A`)**, and **20 bundled offline studio sounds**.
2. **Mobile `390×844` Header & Iconography (`app/styles.css`, `app/index.html`):**
   - Replaced Timers icon with a distinct **hourglass** SVG (unmistakable vs Stopwatch).
   - Fixed `<= 520px` topbar with superscript corner badges and compact `30px` controls (`#btnSettings` right edge `381px <= 390px` verified even with active badge).
3. **Accessibility Core & Non-Destructive Undo (`app/styles.css`, `app/app.js`, `app/index.html`):**
   - Added global `:focus-visible` amber focus rings, `@media (prefers-reduced-motion: reduce)` support, `aria-label` on icon-only buttons, and `role="status" aria-live="polite"` on `#toast`.
   - Upgraded `showToast()` with interactive `Undo` action button wired to Alarm delete, Timer delete, and World City removal.
4. **Alarms Panel Craft & 1-Click Presets (`app/index.html`, `app/styles.css`, `app/app.js`):**
   - Replaced raw blue OS checkbox for `Gentle Fade-In` with the custom Obsidian/Amber toggle switch; styled `Once / Weekdays / Daily` as active pill chips; fixed clipped placeholder.
   - Replaced barren empty state with 3 one-click dog-safe Gentle Wake preset cards (`7:00 AM Gentle Sunrise Wake`, `8:00 AM Morning Walk`, `12:30 PM Midday Stretch Break`).

### Verification Evidence
- `node --check app/app.js`: 0 errors.
- Browser verification (`1280×800` + `390×844`): 0 console errors, 0 failed network requests.
  - Help (`?` → `Escape`) closed cleanly; Settings (`S` → `Escape`) closed cleanly.
  - Alarms 1-click preset armed (`1 active`), Delete triggered Undo toast, clicking `Undo` restored the armed alarm.
  - Mobile `390×844` bounding boxes: `.mode-nav` `right=225`, `#btnAwake` `right=285`, `#btnSizeCycle` `right=317`, `#btnHelp` `right=349`, `#btnSettings` `right=381` (all `<= 390`).

### Scorecard After Pass 1
| # | Dimension | Before | After | Evidence |
|---|---|---|---|---|
| 1 | Core value | 8 | 8 | All 7 faces & 6 modes verified; 1-click gentle alarms accelerate time-to-value. |
| 2 | User experience | 6 | 8 | `Escape` works everywhere, `Ctrl+key` no longer hijacked, mobile header fits `390px`, Undo on deletes, 1-click alarm presets. |
| 3 | Visual craft | 7 | 8 | Custom Gentle Fade switch, tactile day-preset pills, distinct hourglass Timers icon, rich Alarms empty state. |
| 4 | Sound and feedback | 7 | 7 | Undo feedback added; live audio playback still UNVERIFIED in headless browser. |
| 5 | Performance | 5 | 5 | Not targeted in Pass 1 (Pass 2 target: lazy Three.js + dial JPEG optimization). |
| 6 | Code health | 5 | 6 | Docs/copy synced with features; automated test suite still pending (Pass 2 target). |
| 7 | Reliability | 6 | 7 | Undo recovery prevents accidental alarm/timer/city loss. |
| 8 | Accessibility | 4 | 7 | `:focus-visible`, `prefers-reduced-motion`, ARIA labels, live toast region, working `Escape` trap exit. |
| 9 | Identity | 8 | 8 | Preserved Obsidian/Amber horological & dog-safe craft. |
| 10 | Wow | 7 | 7 | Alarms now feel cohesive; signature wow pass coming in Pass 3. |
| | **Average** | **6.3** | **7.1** | **+0.8** |


---

## Pass 2: Performance, Asset Optimization, State Hardening & Automated Tests (2026-12-19)

### Changes Shipped
1. **Dedicated Asset Cleanup Commit (`6d194de` — `app/dials/*.jpg`):**
   - Re-encoded all 9 `1024×1024` dial JPEGs at quality 84 progressive JPEG: **6.89 MB → 1.82 MB** (**5.07 MB saved**, **73.5% reduction**). Total `app/` size dropped from **9.05 MB → 3.98 MB** (**-56%**).
   - Visually verified `westminster.jpg` filigree & Roman numerals remain razor-sharp with zero visible artifacts.
   - *Unused assets discovered & left untouched per Git Safety rules:* `app/dials/sundial-sanmarcos.jpg` (148 KB optimized) and `app/dials/moondial-lunar.jpg` (173 KB optimized) are currently unreferenced by code (`sundial3d.js` uses procedural canvas textures); listed here rather than deleted in case they are kept for future 2D fallback.
2. **On-Demand Lazy Loading of Three.js & 3D Sundial (`app/index.html`, `app/app.js`):**
   - Removed synchronous `<script src="vendor/three.min.js">` (608 KB) and `<script src="sundial3d.js">` (32 KB) from `app/index.html`.
   - Added `loadSundialEngine()` in `app/app.js` to dynamically load Three.js + Sundial3D only when `Sundial` is selected, and removed eager `updateSundial()` WebGL initialization on boot when landing on Chronograph.
3. **State Persistence Hardening (`app/app.js`):**
   - Added `sanitizeState()` in `loadState()` to validate enums (`theme`, `face`, `mode`, `size`, `tempUnit`), clamp numeric ranges (`opacity`, `chimeVolume`, `bgDim`, `bgBlur`), and guard array fields (`alarms`, `worldCities`) against corrupted `localStorage`.
4. **Automated Test Suite (`tests/superclock.test.mjs`, `package.json`):**
   - Added `npm test` (`node --test tests/superclock.test.mjs`, 7 tests, ~340 ms) verifying JS syntax, HTML↔JS DOM ID integrity, bundled audio/dial asset existence, lazy Three.js loading, a11y CSS rules, Help/Settings doc sync, and keyboard `Escape`/modifier guards.

### Verification Evidence
- `npm test`: **7/7 passing** (340 ms).
- Browser verification (`http://localhost:8765/?v=pass2`, fresh `1280×800` tab):
  - **Initial wall-clock load time:** **1,660 ms → 508 ms** (**69.4% faster**).
  - **Initial requests:** **13 → 11** (`initialHasThree: false`, `initialHasSundial: false`, saving **640 KB** of JS + WebGL context boot).
  - Clicking `Sundial` dynamically loaded `vendor/three.min.js` + `sundial3d.js` and rendered the 3D San Marcos Sundial (`918×553`) with **0 console errors** and **0 failed requests**.
  - Switching to `Grandfather` rendered the optimized Westminster dial with **0 console errors**.

### Scorecard After Pass 2
| # | Dimension | Pass 1 | Pass 2 | Evidence |
|---|---|---|---|---|
| 1 | Core value | 8 | 8 | All 7 faces & 6 modes verified; 3D Sundial loads smoothly on demand. |
| 2 | User experience | 8 | 8 | Faster startup (`508 ms` vs `1,660 ms`); zero regressions. |
| 3 | Visual craft | 8 | 8 | Optimized dials verified sharp; 3D Sundial shadow & verdigris dial verified. |
| 4 | Sound and feedback | 7 | 7 | Audio asset integrity now verified automatically by `npm test`; live audio output remains UNVERIFIED. |
| 5 | Performance | 5 | 8 | **-5.07 MB** dial assets (-56% total app), **-640 KB** deferred JS, **69.4% faster** load (`1,660 ms → 508 ms`), zero WebGL boot cost on default face. |
| 6 | Code health | 6 | 8 | 7-test zero-dependency `npm test` suite passing in 340 ms; state sanitization extracted cleanly. |
| 7 | Reliability | 7 | 8 | Corrupted `localStorage` sanitization + try/catch WebGL fallback + Undo toasts. |
| 8 | Accessibility | 7 | 7 | Preserved Pass 1 a11y core (verified via automated test). |
| 9 | Identity | 8 | 8 | Preserved horological craft and local-first architecture. |
| 10 | Wow | 7 | 7 | Ready for Pass 3 signature Wow moment. |
| | **Average** | **7.1** | **7.7** | **+0.6 (Total +1.4 from baseline)** |
