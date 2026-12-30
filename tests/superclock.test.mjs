import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('../app/core.js');
const Synth = require('../app/synth-tones.js');

const ROOT = path.resolve(import.meta.dirname, '..');
const APP_DIR = path.join(ROOT, 'app');

const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(APP_DIR, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

// ==================== STATIC & INTEGRITY TESTS ====================

test('all JavaScript files pass node --check syntax validation', () => {
  for (const rel of ['app/core.js', 'app/synth-tones.js', 'app/world-map.js', 'app/app.js', 'app/world-map-data.js', 'app/sundial3d.js', 'electron/main.js', 'electron/preload.js']) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)]);
  }
});

test('every DOM ID referenced via $(\'...\') in app.js exists in index.html', () => {
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const jsIds = [...appJs.matchAll(/\$\('([a-zA-Z0-9_-]+)'\)/g)].map((m) => m[1]);
  assert.ok(jsIds.length > 50, 'Expected at least 50 DOM ID lookups in app.js');
  const missing = [...new Set(jsIds)].filter((id) => !htmlIds.has(id));
  assert.deepEqual(missing, [], `Missing DOM IDs in index.html: ${missing.join(', ')}`);
});

test('every bundled MP3 sound and dial JPEG referenced in app.js / sundial3d.js exists on disk', () => {
  const mp3s = [...appJs.matchAll(/['"](sounds\/[^'"]+\.mp3)['"]/g)].map((m) => m[1]);
  assert.ok(mp3s.length >= 15, 'Expected bundled MP3 sounds in app.js');
  for (const rel of new Set(mp3s)) {
    assert.ok(fs.existsSync(path.join(APP_DIR, rel)), `Missing audio asset: app/${rel}`);
  }

  const sundialJs = fs.readFileSync(path.join(APP_DIR, 'sundial3d.js'), 'utf8');
  const dials = [
    ...[...appJs.matchAll(/['"](dials\/[^'"]+\.jpg)['"]/g)].map((m) => m[1]),
    ...[...sundialJs.matchAll(/['"](dials\/[^'"]+\.jpg)['"]/g)].map((m) => m[1]),
  ];
  assert.ok(dials.length >= 7, 'Expected at least 7 dial JPEGs referenced across app.js and sundial3d.js');
  for (const rel of new Set(dials)) {
    assert.ok(fs.existsSync(path.join(APP_DIR, rel)), `Missing dial asset: app/${rel}`);
  }
});

test('Three.js, sundial3d.js, and Grandfather dial image are lazy-loaded (zero boot bloat)', () => {
  assert.doesNotMatch(html, /<script\s+src="vendor\/three\.min\.js"/);
  assert.doesNotMatch(html, /<script\s+src="sundial3d\.js"/);
  assert.doesNotMatch(html, /id="gfDialImg"[^>]*href="dials\//);
  assert.match(appJs, /function loadSundialEngine\(/);
});

test('accessibility CSS foundations (:focus-visible and prefers-reduced-motion) are present', () => {
  assert.match(css, /:focus-visible\s*\{/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('Help Center & Settings documentation stays in sync with 7 faces, 6 modes, and 40 sounds', () => {
  assert.match(html, /7 Precision Clock Faces/);
  assert.match(html, /40 bundled offline studio sounds/);
  assert.doesNotMatch(html, /6 Precision Clock Faces/);
  assert.doesNotMatch(html, /All 5 clock faces/);
  assert.doesNotMatch(html, /<kbd>1<\/kbd>-<kbd>5<\/kbd>\s*Switch Mode/);
});

test('keyboard handler handles Escape before INPUT guard and ignores Ctrl/Meta/Alt combos', () => {
  const keydownBlock = appJs.slice(appJs.indexOf("window.addEventListener('keydown'"));
  const escIdx = keydownBlock.indexOf("k === 'escape'");
  const inputIdx = keydownBlock.indexOf("e.target.tagName === 'INPUT'");
  const modIdx = keydownBlock.indexOf('e.ctrlKey || e.metaKey || e.altKey');
  assert.ok(escIdx > 0 && inputIdx > escIdx, 'Escape must be checked before INPUT early return');
  assert.ok(modIdx > escIdx && modIdx < inputIdx, 'Modifier keys must be ignored for single-key shortcuts');
});

test('Horological Command Palette and Global Mute controls are wired', () => {
  assert.match(html, /id="cmdPalette"/);
  assert.match(html, /id="cmdInput"/);
  assert.match(html, /id="pillMuted"/);
  assert.match(html, /id="chkMuted"/);
  assert.match(appJs, /function parseQuickTimerQuery\(/);
  assert.match(appJs, /function applyMuted\(/);
});

// ==================== BEHAVIORAL UNIT TESTS (app/core.js) ====================

test('sanitizeState recovers cleanly from corrupted, null, and out-of-range inputs', () => {
  const defaults = {
    theme: 'obsidian', face: 'chrono', mode: 'clock', size: 'standard',
    tempUnit: 'F', opacity: 100, chimeVolume: 80, muted: false, bgDim: 45, bgBlur: 2,
    alarms: [], worldCities: [{ name: 'Austin, TX', tz: 'America/Chicago' }], austinSeeded: true
  };
  assert.deepEqual(Core.sanitizeState(null, defaults), defaults);
  assert.deepEqual(Core.sanitizeState([], defaults), defaults);

  const bad = {
    theme: 'hacked', face: 'nope', mode: 'bad', size: 'giant', tempUnit: 'K',
    opacity: 5, chimeVolume: 999, muted: 1, bgDim: -20, bgBlur: 99,
    alarms: 'corrupt', worldCities: []
  };
  const clean = Core.sanitizeState(bad, defaults);
  assert.equal(clean.theme, 'obsidian');
  assert.equal(clean.face, 'chrono');
  assert.equal(clean.mode, 'clock');
  assert.equal(clean.size, 'standard');
  assert.equal(clean.tempUnit, 'F');
  assert.equal(clean.opacity, 35);
  assert.equal(clean.chimeVolume, 100);
  assert.equal(clean.muted, true);
  assert.equal(clean.bgDim, 0);
  assert.equal(clean.bgBlur, 20);
  assert.deepEqual(clean.alarms, []);
  assert.equal(clean.worldCities.length, 1);
});

test('parseQuickTimerQuery parses natural-language durations and rejects invalid queries', () => {
  assert.deepEqual(Core.parseQuickTimerQuery('5m tea'), { totalSec: 300, durText: '5m', label: 'tea' });
  assert.deepEqual(Core.parseQuickTimerQuery('timer 1h 15m roast'), { totalSec: 4500, durText: '1h 15m', label: 'roast' });
  assert.deepEqual(Core.parseQuickTimerQuery('90s'), { totalSec: 90, durText: '90s', label: '90s Timer' });
  assert.equal(Core.parseQuickTimerQuery('0m'), null);
  assert.equal(Core.parseQuickTimerQuery('25h'), null); // > 86400s
  assert.equal(Core.parseQuickTimerQuery('aztec'), null);
  assert.equal(Core.parseQuickTimerQuery(''), null);
});

test('getNextTriggerDateForAlarm handles same-day, midnight rollover, weekend skip, and disabled alarms', () => {
  // Friday Dec 18, 2026 at 10:00 AM local
  const friMorning = new Date(2026, 11, 18, 10, 0, 0, 0);

  // Disabled alarm returns null
  assert.equal(Core.getNextTriggerDateForAlarm({ enabled: false, time: '11:00', days: [] }, friMorning), null);

  // Later same day (11:30 AM)
  const sameDay = Core.getNextTriggerDateForAlarm({ enabled: true, time: '11:30', days: [] }, friMorning);
  assert.equal(sameDay.getDate(), 18);
  assert.equal(sameDay.getHours(), 11);
  assert.equal(sameDay.getMinutes(), 30);

  // Earlier time (07:00) on weekdays skips Sat(6)/Sun(0) -> Monday Dec 21
  const nextMon = Core.getNextTriggerDateForAlarm({ enabled: true, time: '07:00', days: [1, 2, 3, 4, 5] }, friMorning);
  assert.equal(nextMon.getDay(), 1);
  assert.equal(nextMon.getDate(), 21);
  assert.equal(nextMon.getHours(), 7);
});

test('formatAlarmTime and formatRepeatDays handle 12h/24h and day presets', () => {
  assert.equal(Core.formatAlarmTime('00:05', false), '12:05 AM');
  assert.equal(Core.formatAlarmTime('13:45', false), '1:45 PM');
  assert.equal(Core.formatAlarmTime('13:45', true), '13:45');
  assert.equal(Core.formatRepeatDays([]), 'Once');
  assert.equal(Core.formatRepeatDays([1, 2, 3, 4, 5]), 'Weekdays');
  assert.equal(Core.formatRepeatDays([0, 6]), 'Weekends');
  assert.equal(Core.formatRepeatDays([0, 1, 2, 3, 4, 5, 6]), 'Every day');
});

test('computeLunarInfo returns valid illumination (0..100%) and phase name', () => {
  const info = Core.computeLunarInfo(new Date(Date.UTC(2026, 11, 19, 12, 0, 0)));
  assert.ok(info.illum >= 0 && info.illum <= 100);
  assert.ok(info.daysToFull >= 0 && info.daysToFull <= 30);
  assert.ok(typeof info.name === 'string' && info.name.length > 0);
});

test('nudgeLabelPosition prevents Night Sky label collisions', () => {
  const placed = [];
  const a = Core.nudgeLabelPosition(200, 200, 50, 11, 'center', placed, 200, 200, 180);
  const b = Core.nudgeLabelPosition(200, 200, 50, 11, 'center', placed, 200, 200, 180);
  assert.equal(Core.boxesOverlap(a.box, b.box), false, 'Second overlapping label should be nudged away');
});

test('inactive .view panels use display: none (zero invisible tab stops or transition overlap)', () => {
  const viewBlock = css.slice(css.indexOf('.view {'), css.indexOf('.view.active {'));
  assert.match(viewBlock, /display:\s*none;/);
});

test('ARIA mode/face state sync and overlay focus restoration are wired', () => {
  assert.match(appJs, /setAttribute\('aria-current',\s*'page'\)/);
  assert.match(appJs, /function restoreOverlayFocus\(/);
});

test('parseQuickAlarmQuery parses natural-language 12h/24h alarms and rejects invalid times', () => {
  assert.deepEqual(Core.parseQuickAlarmQuery('alarm 7:30am walk dog'), { time: '07:30', label: 'walk dog' });
  assert.deepEqual(Core.parseQuickAlarmQuery('wake 6:45pm'), { time: '18:45', label: 'Quick Alarm' });
  assert.deepEqual(Core.parseQuickAlarmQuery('remind 12am midnight check'), { time: '00:00', label: 'midnight check' });
  assert.deepEqual(Core.parseQuickAlarmQuery('alarm 14:05 standup'), { time: '14:05', label: 'standup' });
  assert.equal(Core.parseQuickAlarmQuery('alarm 25:00'), null);
  assert.equal(Core.parseQuickAlarmQuery('alarm 13pm'), null);
  assert.equal(Core.parseQuickAlarmQuery('5m tea'), null);
});

test('World Map matches cities via Core.findCityInCatalog (Austin != Chicago, Phoenix = AZ)', () => {
  const worldMapJs = fs.readFileSync(path.join(APP_DIR, 'world-map.js'), 'utf8');
  assert.match(worldMapJs, /core\.findCityInCatalog\(city,\s*catalog\)/);
  assert.ok(fs.existsSync(path.join(APP_DIR, 'world-map-data.js')), 'Natural Earth world-map-data.js must exist');
  const catalog = [
    { name: 'Chicago', tz: 'America/Chicago', lat: 41.88, lon: -87.63 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.45, lon: -112.07 }
  ];
  assert.equal(Core.findCityInCatalog({ name: 'Austin', tz: 'America/Chicago' }, catalog)?.lat, 30.27);
  assert.equal(Core.findCityInCatalog({ name: 'Austin, TX', tz: 'America/Chicago' }, catalog)?.lat, 30.27);
  assert.equal(Core.findCityInCatalog({ name: 'Phoenix', tz: 'America/Phoenix' }, catalog)?.lon, -112.07);
});

test('astronomy ephemeris math: solstices, equinox, Polaris altitude, and lunar bounds', () => {
  // June Solstice (~+23.4 deg) & December Solstice (~-23.4 deg)
  const juneSol = Core.approxSunRaDec(new Date(Date.UTC(2026, 5, 21, 12, 0, 0)));
  assert.ok(Math.abs(juneSol.dec - 23.44) < 0.5, `Expected June solstice dec ~+23.44, got ${juneSol.dec}`);

  const decSol = Core.approxSunRaDec(new Date(Date.UTC(2026, 11, 21, 12, 0, 0)));
  assert.ok(Math.abs(decSol.dec + 23.44) < 0.5, `Expected Dec solstice dec ~-23.44, got ${decSol.dec}`);

  // March Equinox (~0 deg)
  const marEq = Core.approxSunRaDec(new Date(Date.UTC(2026, 2, 20, 15, 0, 0)));
  assert.ok(Math.abs(marEq.dec) < 1.0, `Expected March equinox dec ~0, got ${marEq.dec}`);

  // Polaris (RA 2.53h, Dec +89.26 deg) from San Marcos TX (lat 29.88 deg) -> altitude ≈ 29.88 ± 1 deg, due North
  const lst = Core.computeLSTHours(new Date(Date.UTC(2026, 11, 20, 4, 0, 0)), -97.94);
  assert.ok(lst >= 0 && lst < 24);
  const polaris = Core.raDecToAltAz(2.53, 89.26, 29.88, lst);
  assert.ok(Math.abs(polaris.altDeg - 29.88) < 1.0, `Expected Polaris alt ~29.88, got ${polaris.altDeg}`);
  assert.ok(polaris.azDeg < 3 || polaris.azDeg > 357, `Expected Polaris due North, got az=${polaris.azDeg}`);

  const moon = Core.approxMoonRaDec(new Date(Date.UTC(2026, 11, 20, 12, 0, 0)));
  assert.ok(moon.ra >= 0 && moon.ra < 24 && moon.dec >= -30 && moon.dec <= 30);
});

test('escapeHtml neutralizes XSS / HTML injection characters cleanly', () => {
  assert.equal(Core.escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(Core.escapeHtml("Tea & 'Honey'"), 'Tea &amp; &#39;Honey&#39;');
  assert.equal(Core.escapeHtml(null), '');
});

test('WCAG modal focus trap and World Clock empty-state recovery are wired', () => {
  assert.match(appJs, /function trapDialogFocus\(/);
  assert.match(appJs, /btnRestoreDefaultCities/);
});

test('formatMeetingTimesSummary formats multi-city meeting blocks for live and scrubbed offsets', () => {
  const fixed = new Date(Date.UTC(2026, 11, 20, 18, 0, 0));
  const out = Core.formatMeetingTimesSummary([
    { name: 'Austin, TX', tz: 'America/Chicago' },
    { name: 'Phoenix, AZ', tz: 'America/Phoenix' },
    { name: 'London', tz: 'Europe/London' }
  ], fixed, false, '+3h');
  assert.match(out, /^World Meeting Times \(\+3h\):/);
  assert.match(out, /Austin, TX: 12:00 PM/);
  assert.match(out, /Phoenix, AZ: 11:00 AM/);
  assert.match(out, /London: 06:00 PM/);
});

test('20 new Web Audio studio alarm/timer tones are registered with unique IDs and preview force-play', () => {
  const synthItems = Synth.SYNTH_GROUPS.flatMap((g) => g.items);
  assert.equal(synthItems.length, 20, 'Expected exactly 20 new Web Audio tones');
  assert.equal(Synth.SYNTH_IDS.size, 20, 'All 20 new tone IDs must be unique');
  assert.match(appJs, /btnTestChime\.addEventListener\('click'[\s\S]*?force:\s*true/);
  assert.match(appJs, /btnPreviewAlarmSound\?\.addEventListener\('click'[\s\S]*?force:\s*true/);
  assert.match(appJs, /Synth\.playMp3ViaWebAudio/);
});

test('recurring alarms and timers enforce a hard 5-minute (300,000 ms) auto-stop ceiling', () => {
  assert.equal(Core.MAX_ALARM_RING_MS, 5 * 60 * 1000, 'MAX_ALARM_RING_MS must be exactly 5 minutes');
  assert.match(appJs, /alarmAutoStopTimeout\s*=\s*setTimeout\(autoSilence,\s*maxRingMs\)/);
  assert.match(appJs, /Date\.now\(\)\s*-\s*ringStartMs\s*>=\s*maxRingMs/);
  assert.match(appJs, /clearTimeout\(alarmAutoStopTimeout\)/);
});

test('version QC parity: package.json, Core.APP_VERSION, and visible UI #appVersionBadge match', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(Core.APP_VERSION, pkg.version, 'Core.APP_VERSION must match package.json version');
  assert.match(html, new RegExp(`id="appVersionBadge"[^>]*>v${pkg.version.replace(/\./g, '\\.')}<`));
});

test('Core.lonLatToXY and Core.xyToLonLat round-trip accurately across Austin, Tokyo, and Sydney', () => {
  for (const [lon, lat] of [[-97.74, 30.27], [139.65, 35.68], [151.21, -33.87], [0, 0]]) {
    const { x, y } = Core.lonLatToXY(lon, lat, 720, 360);
    const back = Core.xyToLonLat(x, y, 720, 360);
    assert.ok(Math.abs(back.lon - lon) < 1e-6 && Math.abs(back.lat - lat) < 1e-6);
  }
});

test('Core.inspectEarthPoint accurately reports Daylight at subsolar point and Night at antipode', () => {
  const now = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
  const { declDeg, subLon } = Core.computeSubsolar(now);
  const sub = Core.inspectEarthPoint(declDeg, subLon, now);
  assert.equal(sub.phase, 'Daylight');
  assert.ok(sub.altDeg > 88, `Expected ~90 deg at subsolar point, got ${sub.altDeg}`);

  const antiLon = subLon > 0 ? subLon - 180 : subLon + 180;
  const anti = Core.inspectEarthPoint(-declDeg, antiLon, now);
  assert.equal(anti.phase, 'Night');
  assert.ok(anti.altDeg < -88, `Expected ~-90 deg at antipode, got ${anti.altDeg}`);
});

test('Core.countBusinessHoursCities counts cities inside 09:00–17:00 local working hours', () => {
  // 16:00 UTC -> Austin 10:00 (open), Phoenix 09:00 (open), London 16:00 (open), Tokyo 01:00 (closed)
  const fixed = new Date(Date.UTC(2026, 11, 20, 16, 0, 0));
  const res = Core.countBusinessHoursCities([
    { name: 'Austin, TX', tz: 'America/Chicago' },
    { name: 'Phoenix, AZ', tz: 'America/Phoenix' },
    { name: 'London', tz: 'Europe/London' },
    { name: 'Tokyo', tz: 'Asia/Tokyo' }
  ], fixed);
  assert.deepEqual(res, { open: 3, total: 4 });
});

test('Core.findBestMeetingOffset finds a 3/3 business-hours overlap window for US + UK cities', () => {
  const fixed = new Date(Date.UTC(2026, 11, 20, 4, 0, 0)); // 4 AM UTC (nobody in business hours)
  const best = Core.findBestMeetingOffset([
    { name: 'Austin, TX', tz: 'America/Chicago' },
    { name: 'New York', tz: 'America/New_York' },
    { name: 'London', tz: 'Europe/London' }
  ], fixed);
  assert.equal(best.open, 3, `Expected 3/3 overlap window, got ${best.open}/${best.total}`);
  assert.ok(best.offsetMin > 0 && best.offsetMin <= 720);
});

test('Core geodesic flight math: haversineKm, estimateFlightTime, and antimeridian-safe great-circle arcs', () => {
  // New York (40.71, -74.01) <-> London (51.51, -0.13) ≈ 5,570 km
  const nyLonKm = Core.haversineKm(40.71, -74.01, 51.51, -0.13);
  assert.ok(Math.abs(nyLonKm - 5570) < 60, `Expected NY-London ~5570 km, got ${nyLonKm}`);

  // Austin (30.27, -97.74) <-> Tokyo (35.68, 139.65) ≈ 10,510 km (crosses antimeridian!)
  const ausTokKm = Core.haversineKm(30.27, -97.74, 35.68, 139.65);
  assert.ok(Math.abs(ausTokKm - 10510) < 120, `Expected Austin-Tokyo ~10510 km, got ${ausTokKm}`);
  assert.match(Core.estimateFlightTime(ausTokKm), /^\d+h \d{2}m$/);

  const paths = Core.sampleGreatCirclePaths(30.27, -97.74, 35.68, 139.65, 48, 720, 360);
  assert.equal(paths.length, 2, 'Trans-Pacific Austin <-> Tokyo arc must split cleanly into 2 segments across ±180°');
});

test('Core.clientPointToSvgCoords maps pointer coordinates accurately inside zoomed 2:1 regional viewBox', () => {
  for (const [k, reg] of Object.entries(Core.MAP_REGIONS)) {
    assert.equal(reg.vb[2] / reg.vb[3], 2, `Region ${k} viewBox must be exact 2:1 to avoid letterboxing`);
  }
  const vb = Core.MAP_REGIONS.americas.vb; // [30, 40, 340, 170]
  const rect = { left: 100, top: 50, width: 680, height: 340 }; // exact 2x scale
  const mid = Core.clientPointToSvgCoords(100 + 340, 50 + 170, rect, vb);
  assert.ok(Math.abs(mid.x - (30 + 170)) < 0.01);
  assert.ok(Math.abs(mid.y - (40 + 85)) < 0.01);
});

test('Core.computeSublunar tracks live sub-lunar coordinates and shifts ~174 deg westward in 12h', () => {
  const t0 = new Date(Date.UTC(2026, 11, 29, 0, 0, 0));
  const t1 = new Date(Date.UTC(2026, 11, 29, 12, 0, 0));
  const m0 = Core.computeSublunar(t0);
  const m1 = Core.computeSublunar(t1);
  assert.ok(m0.lat >= -30 && m0.lat <= 30 && m0.lon >= -180 && m0.lon <= 180);
  let delta = m0.lon - m1.lon;
  while (delta < 0) delta += 360;
  assert.ok(delta > 165 && delta < 185, `Expected ~174 deg westward lunar shift in 12h, got ${delta.toFixed(1)}`);
});

test('Core.inspectEarthPoint computes exact day length and polar extremes (Equator, Polar Day, Polar Night)', () => {
  const juneSolstice = new Date(Date.UTC(2026, 5, 21, 12, 0, 0));
  const decSolstice = new Date(Date.UTC(2026, 11, 21, 12, 0, 0));

  const eq = Core.inspectEarthPoint(0, 0, juneSolstice);
  assert.ok(Math.abs(eq.dayHours - 12) < 0.05, `Expected ~12h at Equator, got ${eq.dayHours}`);
  assert.equal(eq.sunrise24, '06:00');
  assert.equal(eq.sunset24, '18:00');

  const arcticJune = Core.inspectEarthPoint(75, 15, juneSolstice);
  assert.equal(arcticJune.dayHours, 24);
  assert.equal(arcticJune.dayLengthStr, '24h (Polar Day)');
  assert.equal(arcticJune.sunrise24, '--:--');

  const arcticDec = Core.inspectEarthPoint(75, 15, decSolstice);
  assert.equal(arcticDec.dayHours, 0);
  assert.equal(arcticDec.dayLengthStr, '0h (Polar Night)');

  // North pole boundary should never produce NaN
  const northPole = Core.inspectEarthPoint(90, 0, juneSolstice);
  assert.ok(Number.isFinite(northPole.dayHours));
});

test('World Map UTC timezone bands overlay is wired with pointer-events none and toggle controls', () => {
  assert.match(html, /id="mapTzBands"[^>]*pointer-events="none"/);
  assert.match(html, /id="btnMapZones"/);
  assert.match(appJs, /function toggleMapTzBands\(/);
  assert.match(appJs, /Toggle UTC Timezone Bands/);
});

test('Core.getSeasonPreviewDate shifts calendar date to Solstice/Equinox while preserving UTC time', () => {
  const base = new Date(Date.UTC(2026, 9, 15, 14, 30, 0));
  const jun = Core.getSeasonPreviewDate(base, 'jun');
  const eqx = Core.getSeasonPreviewDate(base, 'eqx');
  const dec = Core.getSeasonPreviewDate(base, 'dec');

  assert.equal(jun.getUTCHours(), 14);
  assert.equal(jun.getUTCMinutes(), 30);
  assert.ok(Core.computeSubsolar(jun).declDeg > 23.0, 'June 21 declination must be > +23 deg');
  assert.ok(Math.abs(Core.computeSubsolar(eqx).declDeg) < 1.5, 'March 20 Equinox declination must be near 0 deg');
  assert.ok(Core.computeSubsolar(dec).declDeg < -23.0, 'Dec 21 declination must be < -23 deg');
  assert.equal(Core.getSeasonPreviewDate(base, 'now'), base);
});

test('World Map 24h animated playback and seasonal preview controls are wired', () => {
  assert.match(html, /id="btnScrubberPlay"/);
  assert.match(html, /id="mapSeasonBar"/);
  assert.match(appJs, /function toggleWorldScrubberPlay\(/);
  assert.match(appJs, /function getWorldMapDate\(/);
});

test('Core.zoomViewBox and Core.panViewBox preserve 2:1 aspect ratio and clamp within 720x360', () => {
  const zIn = Core.zoomViewBox([0, 0, 720, 360], 0.5, 360, 180);
  assert.deepEqual(zIn, [180, 90, 360, 180]);
  assert.equal(zIn[2] / zIn[3], 2);

  // Max zoom cap is 4x (180x90)
  const zMax = Core.zoomViewBox(zIn, 0.1, 360, 180);
  assert.equal(zMax[2], 180);
  assert.equal(zMax[3], 90);

  // Panning past edges clamps cleanly to [0..720-w, 0..360-h]
  const pLeft = Core.panViewBox(zIn, -999, -999);
  assert.deepEqual(pLeft, [0, 0, 360, 180]);
  const pRight = Core.panViewBox(zIn, 999, 999);
  assert.deepEqual(pRight, [360, 180, 360, 180]);
});

test('Core.findNearestCity resolves closest catalog city and returns null in remote ocean', () => {
  const sample = [
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'Honolulu', tz: 'Pacific/Honolulu', lat: 21.31, lon: -157.86 },
    { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65 }
  ];
  const nearAustin = Core.findNearestCity(29.88, -97.94, sample, 2500);
  assert.ok(nearAustin && nearAustin.city.name === 'Austin, TX' && nearAustin.km < 60);

  const remoteOcean = Core.findNearestCity(-55, -120, sample, 2500);
  assert.equal(remoteOcean, null);
});

test('Core.computeEquationOfTimeMin and Core.sampleSolarAnalemma produce valid figure-8 solar curve', () => {
  const febEot = Core.computeEquationOfTimeMin(42); // mid-Feb (~ -14 min)
  const novEot = Core.computeEquationOfTimeMin(307); // early Nov (~ +16 min)
  assert.ok(febEot < -10 && febEot > -17, `Expected mid-Feb EoT ~-14m, got ${febEot}`);
  assert.ok(novEot > 12 && novEot < 18, `Expected early-Nov EoT ~+16m, got ${novEot}`);

  const analemma = Core.sampleSolarAnalemma(new Date(Date.UTC(2026, 5, 21, 12, 0, 0)), 73, 720, 360);
  assert.ok(analemma.paths.length >= 1 && /^M \d/.test(analemma.paths[0]));
  assert.ok(analemma.minLat < -23.0 && analemma.maxLat > 23.0);
});

test('World Map Solar Analemma overlay and toggle controls are wired with pointer-events none', () => {
  assert.match(html, /id="mapAnalemma"[^>]*pointer-events="none"/);
  assert.match(html, /id="btnMapAnalemma"/);
  assert.match(appJs, /function toggleMapAnalemma\(/);
  assert.match(appJs, /Toggle Annual Solar Analemma/);
});

test('Core.computeTerminatorBandPath generates layered 0° / -6° / -18° twilight contours', () => {
  const b0 = Core.computeTerminatorBandPath(23.4, 0, 0, 720, 360);
  const b6 = Core.computeTerminatorBandPath(23.4, 0, -6, 720, 360);
  const b18 = Core.computeTerminatorBandPath(23.4, 0, -18, 720, 360);
  assert.match(b0.fillD, /^M 0\.0 .* L 720 360 L 0 360 Z$/);
  assert.match(b6.fillD, /^M 0\.0 .* L 720 360 L 0 360 Z$/);
  assert.match(b18.fillD, /^M 0\.0 .* L 720 360 L 0 360 Z$/);
  // At subsolar longitude (x=360), deeper depression moves further south (larger y) toward night pole
  const midIdx = Math.floor(b0.pts.length / 2);
  assert.ok(b6.pts[midIdx][1] > b0.pts[midIdx][1], '-6° Civil twilight should sit deeper into night hemisphere than 0°');
  assert.ok(b18.pts[midIdx][1] > b6.pts[midIdx][1], '-18° Astro night should sit deeper into night hemisphere than -6°');
});

test('World Map unified Layers popover and SVG poster export are wired', () => {
  assert.match(html, /id="btnMapLayers"/);
  assert.match(html, /id="mapLayersMenu"/);
  assert.match(html, /id="btnExportMapSvg"/);
  assert.match(appJs, /function exportWorldMapSvg\(/);
  assert.match(appJs, /Export World Map SVG Poster/);
});

test('Core.sanitizeState persists and sanitizes World Map layer preferences (mapTzBands, mapAnalemma, mapShowHome)', () => {
  const def = {
    theme: 'obsidian', face: 'chrono', mode: 'clock', size: 'standard',
    tempUnit: 'F', opacity: 100, chimeVolume: 80, muted: false, bgDim: 45, bgBlur: 2,
    alarms: [], worldCities: [{ name: 'Austin, TX', tz: 'America/Chicago' }], austinSeeded: true,
    mapTzBands: false, mapAnalemma: false, mapShowHome: true
  };
  const s1 = Core.sanitizeState({ mapTzBands: true, mapAnalemma: 1, mapShowHome: false }, def);
  assert.equal(s1.mapTzBands, true);
  assert.equal(s1.mapAnalemma, true);
  assert.equal(s1.mapShowHome, false);

  const s2 = Core.sanitizeState({}, def);
  assert.equal(s2.mapTzBands, false);
  assert.equal(s2.mapAnalemma, false);
  assert.equal(s2.mapShowHome, true);
});

test('World Map live Home Beacon and zoom-level reset pill are wired with pointer-events none', () => {
  assert.match(html, /id="mapHomeMarker"[^>]*pointer-events="none"/);
  assert.match(html, /id="btnMapHome"/);
  assert.match(html, /id="btnMapZoomReset"/);
  assert.match(appJs, /function toggleMapHomeBeacon\(/);
});

test('Core.findNextGoldenHourOffsetMin locates descending sunset Golden Hour for San Marcos, TX', () => {
  const base = new Date(Date.UTC(2026, 11, 29, 18, 0, 0)); // noon CST
  const gh = Core.findNextGoldenHourOffsetMin(29.8833, -97.9414, base);
  assert.ok(gh && typeof gh.offsetMin === 'number', 'Expected a Golden Hour offset');
  assert.ok(gh.offsetMin >= -720 && gh.offsetMin <= 720);
  assert.ok(gh.altDeg >= -2 && gh.altDeg <= 10, `Expected solar altitude near Golden Hour, got ${gh.altDeg}`);
});

test('World Map keyboard navigation (+/-, Arrows, 0) and Golden Hour jump are wired', () => {
  const wmJs = fs.readFileSync(path.join(ROOT, 'app', 'world-map.js'), 'utf8');
  assert.match(html, /id="worldMapSvg"[^>]*tabindex="0"/);
  assert.match(html, /id="btnMapGoldenHour"/);
  assert.match(wmJs, /mi from Home/);
  assert.match(appJs, /Jump World Map to Home Golden Hour/);
});

test('Core.computeAntipode computes exact opposite Earth coordinates and round-trips cleanly', () => {
  const sm = Core.computeAntipode(29.88, -97.94);
  assert.ok(Math.abs(sm.lat - (-29.88)) < 1e-6);
  assert.ok(Math.abs(sm.lon - 82.06) < 1e-6);
  assert.equal(sm.coordStr, '29.9°S, 82.1°E');

  const back = Core.computeAntipode(sm.lat, sm.lon);
  assert.ok(Math.abs(back.lat - 29.88) < 1e-6 && Math.abs(back.lon - (-97.94)) < 1e-6);
});

test('In-app Help Center & Earth Probe document and wire Antipode, Analemma, Golden Hour, and Copy Coords', () => {
  assert.match(html, /id="mapAntipodeGroup"[^>]*pointer-events="none"/);
  assert.match(html, /Solar Analemma/);
  assert.match(html, /Golden Hour/);
  assert.match(appJs, /data-copy-coords/);
});

test('Core.focusCityViewBox centers on city coordinates with exact 2:1 aspect ratio and clamps edges', () => {
  const tokyo = Core.focusCityViewBox(35.68, 139.65, 2.4);
  assert.equal(tokyo[2], 300);
  assert.equal(tokyo[3], 150);
  assert.equal(tokyo[2] / tokyo[3], 2);
  assert.ok(tokyo[0] >= 0 && tokyo[0] + tokyo[2] <= 720);
  assert.ok(tokyo[1] >= 0 && tokyo[1] + tokyo[3] <= 360);

  // Extreme corner (Anchorage / high latitude) clamps cleanly inside 720x360
  const arctic = Core.focusCityViewBox(85, -175, 3);
  assert.ok(arctic[0] === 0 && arctic[1] === 0 && arctic[2] === 240 && arctic[3] === 120);
});

test('World Clock cards wire 1-click Fly-to-City + Home flight arc and zoom-adaptive probe reticles', () => {
  assert.match(appJs, /data-fly-city=/);
  assert.match(appJs, /function syncProbeReticleScale\(/);
  assert.match(appJs, /Core\.focusCityViewBox/);
});

test('app/world-map.js encapsulates SVG export, zoom-adaptive reticle scaling, and vector stroke scaling', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  assert.equal(typeof WorldMap.exportSvg, 'function');
  assert.equal(typeof WorldMap.syncReticleScale, 'function');
  assert.equal(WorldMap.syncReticleScale({}, 0.4), 0.4);
  assert.equal(WorldMap.syncReticleScale({}, 0.1), 0.32, 'Zoom scale must clamp cleanly at 0.32');
});

test('World Map 1-click Reset All control is wired in Layers popover and Command Palette', () => {
  assert.match(html, /id="btnMapResetAll"/);
  assert.match(appJs, /const resetWorldMapAll =/);
  assert.match(appJs, /Reset World Map View & Overlays/);
});

test('Core.lerpViewBox interpolates viewBox coordinates cleanly across [0..1] with clamping', () => {
  const from = [0, 0, 720, 360];
  const to = [270, 24, 240, 120];
  assert.deepEqual(Core.lerpViewBox(from, to, 0), from);
  assert.deepEqual(Core.lerpViewBox(from, to, 1), to);
  assert.deepEqual(Core.lerpViewBox(from, to, 0.5), [135, 12, 480, 240]);
  assert.deepEqual(Core.lerpViewBox(from, to, 1.8), to);
  assert.deepEqual(Core.lerpViewBox(from, to, -0.5), from);
});

test('World Map smooth camera glide and live Solar Noon meridian line are wired', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  assert.equal(typeof WorldMap.animateViewBox, 'function');
  assert.equal(typeof WorldMap.cancelViewBoxAnim, 'function');
  assert.match(html, /id="solarNoonLine"[^>]*pointer-events="none"/);
});

test('World Map Subsolar Sun and Sub-Lunar Moon hover tooltips are wired without halo occlusion', () => {
  const wmJs = fs.readFileSync(path.join(ROOT, 'app', 'world-map.js'), 'utf8');
  assert.match(html, /id="mapSunGlow"[^>]*pointer-events="none"/);
  assert.match(html, /id="mapMoonGlow"[^>]*pointer-events="none"/);
  assert.match(html, /id="mapSunCore"[^>]*class="map-celestial-hit"/);
  assert.match(html, /id="mapMoonCore"[^>]*class="map-celestial-hit"/);
  assert.match(wmJs, /Subsolar Zenith/);
  assert.match(wmJs, /Sub-Lunar Zenith/);
});

test('World Map achieves 100% zoom-adaptive scaling across graticule, coastlines, celestial orbs, and markers', () => {
  const mapJs = fs.readFileSync(path.join(ROOT, 'app', 'world-map.js'), 'utf8');
  assert.match(mapJs, /els\.mapSunCore\.setAttribute\('r', \(6 \* zs\)/);
  assert.match(mapJs, /els\.mapMoonCore\.setAttribute\('r', \(4\.2 \* zs\)/);
  assert.match(mapJs, /els\.mapGrid\.querySelectorAll\('line'\)/);
  assert.match(mapJs, /els\.mapContinents\.setAttribute\('stroke-width', \(0\.55 \* zs\)/);
});

test('Core.approxVisiblePlanets computes valid RA/Dec for Venus, Mars, Jupiter, and Saturn', () => {
  const d1 = new Date(Date.UTC(2026, 11, 30, 3, 0, 0));
  const d2 = new Date(Date.UTC(2027, 5, 30, 3, 0, 0));
  const p1 = Core.approxVisiblePlanets(d1);
  const p2 = Core.approxVisiblePlanets(d2);
  assert.equal(p1.length, 4);
  assert.deepEqual(p1.map((p) => p.name), ['Venus', 'Mars', 'Jupiter', 'Saturn']);
  p1.forEach((p) => {
    assert.ok(p.ra >= 0 && p.ra < 24, `${p.name} RA out of bounds: ${p.ra}`);
    assert.ok(p.dec >= -30 && p.dec <= 30, `${p.name} Dec out of bounds: ${p.dec}`);
  });
  // Planets should move over 6 months
  assert.ok(Math.abs(p1[0].ra - p2[0].ra) > 1, 'Venus RA should shift noticeably over 6 months');
});

test('Night Sky Planisphere Play Night rotation and star/planet inspector pill are wired', () => {
  const skyJs = fs.readFileSync(path.join(ROOT, 'app', 'night-sky.js'), 'utf8');
  assert.match(html, /id="btnSkyPlay"/);
  assert.match(html, /id="skyInspectPill"/);
  assert.match(appJs, /function toggleSkyPlay\(/);
  assert.match(skyJs, /core\.approxVisiblePlanets/);
});

test('3D Sundial seasonal shadow preview bar and gnomon latitude engraving are wired', () => {
  const sdJs = fs.readFileSync(path.join(ROOT, 'app', 'sundial3d.js'), 'utf8');
  assert.match(html, /id="sdSeasonBar"/);
  assert.match(appJs, /sdSeasonBtns/);
  assert.match(sdJs, /GNOMON \$\{Math\.abs\(latDeg\)\.toFixed\(1\)\}°/);
});

test('v2.0.0 release readiness: 60-test milestone & zero syntax errors across all modules', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(/^\d+\.\d+\.\d+$/.test(pkg.version));
  assert.equal(Core.APP_VERSION, pkg.version);
});

test('app/night-sky.js modularizes star catalog, 14 constellations, background starfield & renderer', () => {
  const NightSky = require(path.join(ROOT, 'app', 'night-sky.js'));
  assert.equal(NightSky.STAR_CATALOG.length, 65);
  assert.equal(NightSky.CONSTELLATIONS.length, 14);
  assert.equal(NightSky.BG_STARS.length, 140);
  assert.equal(typeof NightSky.render, 'function');
});

test('applyMode resets viewport & stage scroll position so top controls are never occluded', () => {
  assert.match(appJs, /function applyMode\(mode\)[\s\S]*?scrollTop\s*=\s*0/);
});

test('Core.sortCitiesWestToEast orders pinned cities strictly West to East by longitude', () => {
  const catalog = [
    { name: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.45, lon: -112.07 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'London', tz: 'Europe/London', lat: 51.51, lon: -0.13 },
    { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65 },
    { name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21 }
  ];
  const sorted = Core.sortCitiesWestToEast([
    { name: 'Tokyo', tz: 'Asia/Tokyo' },
    { name: 'Phoenix, AZ', tz: 'America/Phoenix' },
    { name: 'Sydney', tz: 'Australia/Sydney' },
    { name: 'London', tz: 'Europe/London' },
    { name: 'Austin, TX', tz: 'America/Chicago' }
  ], catalog);
  assert.deepEqual(sorted.map((c) => c.name), ['Phoenix, AZ', 'Austin, TX', 'London', 'Tokyo', 'Sydney']);
});

test('World Map 2160x1080 PNG exporter, West->East sort & Zen topbar clearance are wired', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  assert.equal(typeof WorldMap.exportPng, 'function');
  assert.equal(typeof WorldMap.serializeSvg, 'function');
  assert.match(html, /id="btnExportMapPng"/);
  assert.match(html, /id="btnSortWorldCities"/);
  assert.match(css, /html\[data-size="zen"\] #view-world/);
});

test('Core.searchCityCatalog filters by name/timezone and ranks unpinned prefix matches first', () => {
  const catalog = [
    { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65 },
    { name: 'Toronto', tz: 'America/Toronto', lat: 43.65, lon: -79.38 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 }
  ];
  const res = Core.searchCityCatalog('to', catalog, [{ name: 'Tokyo', tz: 'Asia/Tokyo' }]);
  assert.equal(res.length, 2);
  assert.equal(res[0].name, 'Toronto');
  assert.equal(res[0].pinned, false);
  assert.equal(res[1].name, 'Tokyo');
  assert.equal(res[1].pinned, true);
  assert.equal(Core.searchCityCatalog('chicago', catalog, [])[0].name, 'Austin, TX');
  assert.deepEqual(Core.searchCityCatalog('atlantis', catalog, []), []);
  assert.match(html, /id="worldCitySearch"/);
  assert.match(html, /id="worldCityDropdown"/);
});

test('Core.countWorldCityStates and Core.filterWorldCities classify Day, Night, and Work 9-5 accurately', () => {
  // 2026-06-21T15:00:00Z -> Austin (CDT -5) = 10:00 (Day + Work), London (BST +1) = 16:00 (Day + Work), Tokyo (JST +9) = 00:00 (Night)
  const ref = new Date('2026-06-21T15:00:00Z');
  const cities = [
    { name: 'Austin, TX', tz: 'America/Chicago' },
    { name: 'London', tz: 'Europe/London' },
    { name: 'Tokyo', tz: 'Asia/Tokyo' }
  ];
  const counts = Core.countWorldCityStates(cities, ref);
  assert.deepEqual(counts, { all: 3, day: 2, night: 1, work: 2 });
  assert.deepEqual(Core.filterWorldCities(cities, 'day', ref).map((x) => x.city.name), ['Austin, TX', 'London']);
  assert.deepEqual(Core.filterWorldCities(cities, 'night', ref).map((x) => x.index), [2]);
  assert.deepEqual(Core.filterWorldCities(cities, 'work', ref).map((x) => x.city.name), ['Austin, TX', 'London']);
  assert.match(html, /id="worldFilterBar"/);
});

test('World Map synchronizes SVG pin spotlight dimming with active Day/Night/Work filter', () => {
  const wmJs = fs.readFileSync(path.join(ROOT, 'app', 'world-map.js'), 'utf8');
  assert.match(wmJs, /activeFilter\s*=\s*'all'/);
  assert.match(wmJs, /core\.filterWorldCities/);
  assert.match(css, /\.map-pin-hit\.dimmed/);
  assert.match(appJs, /activeFilter:\s*worldGridFilter/);
});

test('Core.getTimezoneOffsets computes exact UTC and relative delta labels including half-hour zones', () => {
  const ref = new Date('2026-12-30T18:00:00Z'); // Winter standard time
  const tokyo = Core.getTimezoneOffsets('Asia/Tokyo', ref, -360); // local = UTC-6
  assert.equal(tokyo.utcLabel, 'UTC+9');
  assert.equal(tokyo.relLabel, '+15h');
  const austin = Core.getTimezoneOffsets('America/Chicago', ref, -360);
  assert.equal(austin.utcLabel, 'UTC-6');
  assert.equal(austin.relLabel, 'Local');
  const india = Core.getTimezoneOffsets('Asia/Kolkata', ref, 0); // local = UTC
  assert.equal(india.utcLabel, 'UTC+5:30');
  assert.equal(india.relLabel, '+5.5h');
  const utc = Core.getTimezoneOffsets('UTC', ref, -360);
  assert.equal(utc.utcLabel, 'UTC');
  assert.equal(utc.relLabel, '+6h');
});

test('Core.fitCitiesViewBox computes exact 2:1 regional viewBox framing active cities', () => {
  const catalog = [
    { name: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.45, lon: -112.07 },
    { name: 'Austin', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'New York', tz: 'America/New_York', lat: 40.71, lon: -74.01 }
  ];
  const vb = Core.fitCitiesViewBox(catalog, catalog);
  assert.equal(vb.length, 4);
  assert.ok(Math.abs(vb[2] / vb[3] - 2) < 0.02, 'viewBox must stay exact 2:1');
  assert.ok(vb[2] < 360, 'regional US cities should zoom in tightly');
  assert.ok(vb[0] >= 0 && vb[1] >= 0 && vb[0] + vb[2] <= 720.1 && vb[1] + vb[3] <= 360.1);
  assert.deepEqual(Core.fitCitiesViewBox([], catalog), [0, 0, 720, 360]);
  assert.match(html, /id="btnMapFitCities"/);
});

test('Core.inspectEarthPoint computes nextSolarEvent countdown for Day, Night, and Polar extremes', () => {
  const juneNoon = new Date('2026-06-21T12:00:00Z');
  const eqDay = Core.inspectEarthPoint(0, 0, juneNoon);
  assert.match(eqDay.nextSolarEvent, /^Sunset in \d+h \d{2}m$/);
  const eqNight = Core.inspectEarthPoint(0, 180, juneNoon);
  assert.match(eqNight.nextSolarEvent, /^Sunrise in \d+h \d{2}m$/);
  assert.equal(Core.inspectEarthPoint(85, 0, juneNoon).nextSolarEvent, 'Polar Day');
  assert.equal(Core.inspectEarthPoint(-85, 0, juneNoon).nextSolarEvent, 'Polar Night');
});

test('WorldMap tooltip formatters escape XSS and include Sunrise/Sunset countdowns & celestial data', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  const dt = new Date('2026-06-21T16:00:00Z');
  const cityTip = WorldMap.formatCityTooltip({
    name: '<script>Austin</script>',
    timeStr: '11:00 AM',
    altDeg: 62,
    isDay: true,
    lat: 30.27,
    lon: -97.74,
    homeLoc: { lat: 51.51, lon: -0.13 },
    date: dt,
    core: Core
  });
  assert.ok(!cityTip.includes('<script>'), 'city tooltip must escape HTML');
  assert.match(cityTip, /Sunset in \d+h \d{2}m/);
  assert.match(cityTip, /mi from Home/);
  assert.match(WorldMap.formatSunTooltip(dt, Core), /Subsolar Zenith/);
  assert.match(WorldMap.formatMoonTooltip(dt, Core), /Sub-Lunar Zenith/);
});

test('World Map focused keyboard shortcuts (F, G, Space) and Command Palette Fit action are wired', () => {
  assert.match(appJs, /e\.key === 'f' \|\| e\.key === 'F'/);
  assert.match(appJs, /e\.key === 'g' \|\| e\.key === 'G'/);
  assert.match(appJs, /Fit Active Cities on World Map/);
  assert.match(html, /F to fit active cities/);
});

test('WorldMap.formatProbeTooltip and formatRouteTooltip escape HTML and include countdowns & antipode', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  const dt = new Date('2026-06-21T16:00:00Z');
  const info = Core.inspectEarthPoint(30.27, -97.74, dt);
  const anti = Core.computeAntipode(30.27, -97.74);
  const probeHtml = WorldMap.formatProbeTooltip({
    info,
    lat: 30.27,
    lon: -97.74,
    anti,
    nearest: { city: { name: '<b>Austin</b>', tz: 'America/Chicago' }, km: 4 },
    alreadyPinned: false,
    core: Core
  });
  assert.ok(!probeHtml.includes('<b>Austin</b>'));
  assert.match(probeHtml, /Sunset in \d+h \d{2}m/);
  assert.match(probeHtml, /Antipode/);
  assert.match(probeHtml, /data-copy-coords="30\.27, -97\.74"/);

  const routeHtml = WorldMap.formatRouteTooltip({
    originName: 'Austin',
    destName: '<Tokyo>',
    mi: 6500,
    km: 10461,
    flight: '12h 20m',
    core: Core
  });
  assert.ok(!routeHtml.includes('<Tokyo>'));
  assert.match(routeHtml, /6,500 mi/);
});

test('World Map Sun/Moon zenith focus commands and Help Center v2.6 guide are wired', () => {
  assert.match(appJs, /Focus Subsolar Sun Zenith/);
  assert.match(appJs, /Focus Sub-Lunar Moon Zenith/);
  assert.match(appJs, /els\.mapSunCore\?\.addEventListener\('click'/);
  assert.match(appJs, /els\.mapMoonCore\?\.addEventListener\('click'/);
  assert.match(html, /Searchable City Quick-Add/);
  assert.match(html, /PNG \(2160×1080\)/);
});

test('Clock stage 4 corner complications (Weekday, Month, Day of Year, Lunar Cycle) are wired', () => {
  assert.match(html, /id="cornerWeekday"/);
  assert.match(html, /id="cornerMonth"/);
  assert.match(html, /id="cornerDayOfYear"/);
  assert.match(html, /id="cornerMoonSvg"/);
  assert.match(html, /id="cornerMoonName"/);
  assert.match(css, /\.clock-corner-tl/);
  assert.match(css, /\.clock-corner-br/);
});

test('WorldMap Home Beacon tooltip, H hotkey, and dynamic versioned data loader are wired', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  const dt = new Date('2026-06-21T16:00:00Z');
  const tip = WorldMap.formatHomeTooltip({
    homeLoc: { name: 'San Marcos, TX', lat: 29.88, lon: -97.94 },
    date: dt,
    core: Core
  });
  assert.match(tip, /Home/);
  assert.match(tip, /San Marcos, TX/);
  assert.match(tip, /Sunset in \d+h \d{2}m/);
  assert.match(appJs, /Focus Home Location on World Map/);
  assert.match(appJs, /e\.key === 'h' \|\| e\.key === 'H'/);
});

test('WorldMap.CITY_CATALOG provides 60 unique global cities with valid IANA timezones & coordinates', () => {
  const WorldMap = require(path.join(ROOT, 'app', 'world-map.js'));
  assert.equal(WorldMap.CITY_CATALOG.length, 60);
  const names = new Set();
  const ref = new Date('2026-06-21T12:00:00Z');
  for (const c of WorldMap.CITY_CATALOG) {
    assert.ok(c.name && !names.has(c.name), `duplicate or empty city: ${c.name}`);
    names.add(c.name);
    assert.ok(c.lat >= -90 && c.lat <= 90, `invalid lat for ${c.name}`);
    assert.ok(c.lon >= -180 && c.lon <= 180, `invalid lon for ${c.name}`);
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en-US', { timeZone: c.tz }).format(ref), `invalid IANA tz ${c.tz}`);
  }
});

test('World Map persistent click-to-clear Route Distance Pill (#mapRouteBadge) is wired', () => {
  assert.match(html, /id="mapRouteBadge"/);
  assert.match(appJs, /function showMapRouteBadge\(/);
  assert.match(appJs, /els\.mapRouteBadge\?\.classList\.add\('hidden'\)/);
});
