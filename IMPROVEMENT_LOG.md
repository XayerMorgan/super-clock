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
