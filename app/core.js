/* ==========================================================================
   SUPER CLOCK — Pure Core Logic (Zero-Dependency UMD for Browser & Node Tests)
   ========================================================================== */
((root) => {
  'use strict';

  const APP_VERSION = '2.6.1';
  const VALID_THEMES = new Set(['obsidian', 'braun', 'cyber', 'solaris', 'arctic']);
  const VALID_FACES = new Set(['chrono', 'flip', 'orbital', 'editorial', 'word', 'grandfather', 'sundial']);
  const VALID_MODES = new Set(['clock', 'alarms', 'timers', 'stopwatch', 'world', 'sky']);
  const VALID_SIZES = new Set(['micro', 'compact', 'standard', 'zen']);
  const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MAX_ALARM_RING_MS = 5 * 60 * 1000; // Hard 5-minute auto-stop ceiling so alarms never ring perpetually

  const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeState(rawObj, defaultState) {
    const base = structuredClone(defaultState);
    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return base;
    const merged = { ...base, ...rawObj };
    if (!VALID_THEMES.has(merged.theme)) merged.theme = base.theme;
    if (!VALID_FACES.has(merged.face)) merged.face = base.face;
    if (!VALID_MODES.has(merged.mode)) merged.mode = base.mode;
    if (!VALID_SIZES.has(merged.size)) merged.size = base.size;
    if (merged.tempUnit !== 'F' && merged.tempUnit !== 'C') merged.tempUnit = base.tempUnit;

    const op = Number(merged.opacity);
    merged.opacity = Number.isFinite(op) ? Math.min(100, Math.max(35, op)) : 100;

    const vol = Number(merged.chimeVolume);
    merged.chimeVolume = Number.isFinite(vol) ? Math.min(100, Math.max(10, vol)) : 80;

    merged.muted = Boolean(merged.muted);
    merged.mapTzBands = Boolean(merged.mapTzBands);
    merged.mapAnalemma = Boolean(merged.mapAnalemma);
    merged.mapShowHome = merged.mapShowHome !== false;

    const dim = Number(merged.bgDim);
    merged.bgDim = Number.isFinite(dim) ? Math.min(85, Math.max(0, dim)) : 45;

    const blur = Number(merged.bgBlur);
    merged.bgBlur = Number.isFinite(blur) ? Math.min(20, Math.max(0, blur)) : 2;

    if (!Array.isArray(merged.alarms)) merged.alarms = [];
    if (!Array.isArray(merged.worldCities) || !merged.worldCities.length) {
      merged.worldCities = structuredClone(base.worldCities);
    }
    if (!rawObj.austinSeeded && Array.isArray(merged.worldCities)) {
      const hasAustin = merged.worldCities.some((c) => /^austin\b/i.test(c?.name || ''));
      if (!hasAustin) {
        merged.worldCities.unshift({ name: 'Austin, TX', tz: 'America/Chicago' });
      }
      merged.austinSeeded = true;
    }
    return merged;
  }

  function parseQuickTimerQuery(raw) {
    if (typeof raw !== 'string') return null;
    const cleaned = raw.trim().replace(/^timer\s+/i, '');
    if (!cleaned) return null;
    const rx = /^(?:(\d+)\s*h(?:ours?|rs?)?\s*)?(?:(\d+)\s*m(?:in(?:ute)?s?)?\s*)?(?:(\d+)\s*s(?:ec(?:ond)?s?)?\s*)?(.*)$/i;
    const m = cleaned.match(rx);
    if (!m) return null;
    const h = Number(m[1] || 0);
    const min = Number(m[2] || 0);
    const sec = Number(m[3] || 0);
    const totalSec = h * 3600 + min * 60 + sec;
    if (totalSec <= 0 || totalSec > 86400) return null;
    const label = (m[4] || '').trim();
    const parts = [];
    if (h) parts.push(`${h}h`);
    if (min) parts.push(`${min}m`);
    if (sec) parts.push(`${sec}s`);
    return { totalSec, durText: parts.join(' '), label: label || `${parts.join(' ')} Timer` };
  }

  function parseQuickAlarmQuery(raw) {
    if (typeof raw !== 'string') return null;
    const m = raw.trim().match(/^(?:alarm|wake|remind)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?:\s+(.*))?$/i);
    if (!m) return null;
    let h = Number(m[1]);
    const min = m[2] !== undefined ? Number(m[2]) : 0;
    const mer = (m[3] || '').toLowerCase();
    if (!Number.isInteger(h) || !Number.isInteger(min) || min < 0 || min > 59) return null;
    if (mer) {
      if (h < 1 || h > 12) return null;
      if (mer === 'pm' && h !== 12) h += 12;
      if (mer === 'am' && h === 12) h = 0;
    } else if (h < 0 || h > 23) {
      return null;
    }
    const time = `${pad2(h)}:${pad2(min)}`;
    const label = (m[4] || '').trim() || 'Quick Alarm';
    return { time, label };
  }

  function formatAlarmTime(hhmm, is24h = false) {
    const [hRaw, mRaw] = String(hhmm || '07:00').split(':').map(Number);
    const h = Number.isFinite(hRaw) ? ((Math.floor(hRaw) % 24) + 24) % 24 : 7;
    const m = Number.isFinite(mRaw) ? ((Math.floor(mRaw) % 60) + 60) % 60 : 0;
    if (is24h) return `${pad2(h)}:${pad2(m)}`;
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${pad2(m)} ${ampm}`;
  }

  function formatRepeatDays(days) {
    if (!Array.isArray(days) || days.length === 0) return 'Once';
    const sorted = [...new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
    if (!sorted.length) return 'Once';
    if (sorted.length === 7) return 'Every day';
    if (sorted.length === 5 && sorted.join(',') === '1,2,3,4,5') return 'Weekdays';
    if (sorted.length === 2 && sorted.join(',') === '0,6') return 'Weekends';
    return sorted.map((d) => DAY_SHORT[d]).join(', ');
  }

  function getNextTriggerDateForAlarm(alarm, now = new Date()) {
    if (!alarm || !alarm.enabled) return null;
    const [hRaw, mRaw] = String(alarm.time || '07:00').split(':').map(Number);
    if (!Number.isFinite(hRaw) || !Number.isFinite(mRaw)) return null;
    const days = Array.isArray(alarm.days) ? alarm.days : [];
    for (let offset = 0; offset <= 7; offset++) {
      const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hRaw, mRaw, 0, 0);
      if (candidate.getTime() <= now.getTime()) continue;
      if (days.length === 0 || days.includes(candidate.getDay())) {
        return candidate;
      }
    }
    return null;
  }

  function formatCountdownMs(ms) {
    const totalMin = Math.max(1, Math.ceil(ms / 60000));
    const days = Math.floor(totalMin / 1440);
    const hrs = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) return `In ${days}d ${hrs}h ${mins}m`;
    if (hrs > 0) return `In ${hrs}h ${mins}m`;
    return `In ${mins} min`;
  }

  function computeLunarInfo(date = new Date()) {
    const SYNODIC = 29.53058867;
    const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);
    const daysSince = (date.getTime() - KNOWN_NEW_MOON) / 86400000;
    const phase = (((daysSince % SYNODIC) + SYNODIC) % SYNODIC) / SYNODIC;
    const illum = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);
    const fullPhase = 0.5;
    const daysToFull = Math.round((((fullPhase - phase) + 1) % 1) * SYNODIC);
    let name = 'New Moon';
    if (phase < 0.03 || phase >= 0.97) name = 'New Moon';
    else if (phase < 0.22) name = 'Waxing Crescent';
    else if (phase < 0.28) name = 'First Quarter';
    else if (phase < 0.47) name = 'Waxing Gibbous';
    else if (phase < 0.53) name = 'Full Moon';
    else if (phase < 0.72) name = 'Waning Gibbous';
    else if (phase < 0.78) name = 'Last Quarter';
    else name = 'Waning Crescent';
    return { phase, illum, name, daysToFull };
  }

  function boxesOverlap(a, b, pad = 3) {
    return !(
      a.x + a.w + pad < b.x ||
      b.x + b.w + pad < a.x ||
      a.y + a.h + pad < b.y ||
      b.y + b.h + pad < a.y
    );
  }

  /**
   * Finds a non-overlapping canvas label position inside the planisphere circle
   * and records the chosen bounding box in `placedBoxes`.
   */
  function nudgeLabelPosition(x, y, w, h, align, placedBoxes, cx, cy, R) {
    const offsets = [
      [0, 0],
      [0, 15],
      [0, -14],
      [20, 14],
      [-20, 14],
      [20, -14],
      [-20, -14],
      [0, 28],
      [0, -26],
      [28, 24],
      [-28, 24],
      [0, 40]
    ];
    const toBox = (tx, ty) => {
      const left = align === 'center' ? tx - w / 2 : (align === 'right' ? tx - w : tx);
      return { x: left, y: ty - h + 2, w, h };
    };
    const withinCircle = (box) => {
      const mx = box.x + box.w / 2;
      const my = box.y + box.h / 2;
      return Math.hypot(mx - cx, my - cy) <= R - 10;
    };

    for (const [ox, oy] of offsets) {
      const tx = x + ox;
      const ty = y + oy;
      const box = toBox(tx, ty);
      if (!withinCircle(box)) continue;
      if (!placedBoxes.some((b) => boxesOverlap(box, b))) {
        placedBoxes.push(box);
        return { x: tx, y: ty, box };
      }
    }
    const fallbackBox = toBox(x, y);
    placedBoxes.push(fallbackBox);
    return { x, y, box: fallbackBox };
  }

  function computeLSTHours(date, lonDeg) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const d = jd - 2451545.0;
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    return (((gmst + lonDeg / 15) % 24) + 24) % 24;
  }

  function raDecToAltAz(raHours, decDeg, latDeg, lstHours) {
    const RAD = Math.PI / 180;
    const haRad = ((lstHours - raHours) * 15) * RAD;
    const decRad = decDeg * RAD;
    const latRad = latDeg * RAD;

    const sinAlt = Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAz = (Math.sin(decRad) - Math.sin(alt) * Math.sin(latRad)) / (Math.cos(alt) * Math.cos(latRad) || 1e-6);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(haRad) > 0) az = 2 * Math.PI - az;

    return { altDeg: alt / RAD, azDeg: az / RAD };
  }

  function approxSunRaDec(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const n = jd - 2451545.0;
    const L = (280.460 + 0.9856474 * n) % 360;
    const g = ((357.528 + 0.9856003 * n) % 360) * (Math.PI / 180);
    const lam = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * (Math.PI / 180);
    const eps = 23.439 * (Math.PI / 180);
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * (12 / Math.PI);
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) * (180 / Math.PI);
    return { ra: ((ra % 24) + 24) % 24, dec };
  }

  function approxMoonRaDec(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const d = jd - 2451545.0;
    const L = (218.316 + 13.176396 * d) * (Math.PI / 180);
    const M = (134.963 + 13.064993 * d) * (Math.PI / 180);
    const F = (93.272 + 13.229350 * d) * (Math.PI / 180);
    const lon = L + (6.289 * Math.PI / 180) * Math.sin(M);
    const lat = (5.128 * Math.PI / 180) * Math.sin(F);
    const eps = 23.439 * (Math.PI / 180);
    const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)) * (12 / Math.PI);
    const dec = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon)) * (180 / Math.PI);
    return { ra: ((ra % 24) + 24) % 24, dec };
  }

  /**
   * Low-precision J2000 Keplerian ephemeris for the 4 bright naked-eye planets
   * (Venus, Mars, Jupiter, Saturn) — 100% offline, accurate to ~1 deg for planisphere display.
   */
  function approxVisiblePlanets(date = new Date()) {
    const RAD = Math.PI / 180;
    const d = date.getTime() / 86400000 - 10957.5; // days since J2000.0
    const T = d / 36525;
    const helio = ({ a, e, I, L0, Lr, wbar, Om }) => {
      const L = (L0 + Lr * T) % 360;
      const M = ((L - wbar) % 360) * RAD;
      const E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
      const xv = a * (Math.cos(E) - e);
      const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
      const v = Math.atan2(yv, xv);
      const r = Math.hypot(xv, yv);
      const w = (wbar - Om) * RAD;
      const om = Om * RAD;
      const inc = I * RAD;
      const u = v + w;
      return [
        r * (Math.cos(om) * Math.cos(u) - Math.sin(om) * Math.sin(u) * Math.cos(inc)),
        r * (Math.sin(om) * Math.cos(u) + Math.cos(om) * Math.sin(u) * Math.cos(inc)),
        r * (Math.sin(u) * Math.sin(inc))
      ];
    };
    const earth = helio({ a: 1.0000, e: 0.0167, I: 0.000, L0: 100.464, Lr: 35999.373, wbar: 102.937, Om: 0.0 });
    const eps = 23.4393 * RAD;
    const specs = [
      { id: 'venus', name: 'Venus', color: '#fef08a', radius: 4.5, el: { a: 0.7233, e: 0.0068, I: 3.395, L0: 181.980, Lr: 58517.816, wbar: 131.564, Om: 76.680 } },
      { id: 'mars', name: 'Mars', color: '#f87171', radius: 3.8, el: { a: 1.5237, e: 0.0934, I: 1.850, L0: 355.433, Lr: 19140.300, wbar: 336.060, Om: 49.558 } },
      { id: 'jupiter', name: 'Jupiter', color: '#fdba74', radius: 4.6, el: { a: 5.2026, e: 0.0485, I: 1.303, L0: 34.351, Lr: 3034.906, wbar: 14.331, Om: 100.464 } },
      { id: 'saturn', name: 'Saturn', color: '#fde68a', radius: 4.0, hasRing: true, el: { a: 9.5549, e: 0.0555, I: 2.489, L0: 50.077, Lr: 1222.114, wbar: 93.057, Om: 113.665 } }
    ];
    return specs.map((p) => {
      const pos = helio(p.el);
      const gx = pos[0] - earth[0];
      const gy = pos[1] - earth[1];
      const gz = pos[2] - earth[2];
      const xEq = gx;
      const yEq = gy * Math.cos(eps) - gz * Math.sin(eps);
      const zEq = gy * Math.sin(eps) + gz * Math.cos(eps);
      let ra = (Math.atan2(yEq, xEq) / RAD) / 15;
      while (ra < 0) ra += 24;
      const dec = Math.atan2(zEq, Math.hypot(xEq, yEq)) / RAD;
      return { id: p.id, name: p.name, ra, dec, color: p.color, radius: p.radius, hasRing: Boolean(p.hasRing) };
    });
  }

  function findCityInCatalog(city, catalog) {
    if (!city || !Array.isArray(catalog)) return null;
    const norm = (s) => String(s || '').trim().toLowerCase();
    const targetFull = norm(city.name);
    const targetBase = targetFull.split(',')[0].trim();
    return catalog.find((c) => norm(c.name) === targetFull)
      || catalog.find((c) => norm(c.name).split(',')[0].trim() === targetBase)
      || catalog.find((c) => c.tz === city.tz)
      || null;
  }

  /**
   * Sorts a list of pinned world cities geographically West -> East (-180° to +180°)
   * so city cards mirror left-to-right World Map geography.
   */
  function sortCitiesWestToEast(cities, catalog) {
    if (!Array.isArray(cities)) return [];
    return [...cities].sort((a, b) => {
      const ca = findCityInCatalog(a, catalog);
      const cb = findCityInCatalog(b, catalog);
      const lonA = ca && Number.isFinite(ca.lon) ? ca.lon : 0;
      const lonB = cb && Number.isFinite(cb.lon) ? cb.lon : 0;
      return lonA - lonB;
    });
  }

  function formatMeetingTimesSummary(cities, now = new Date(), is24h = false, offsetLabel = 'Live Now') {
    if (!Array.isArray(cities) || !cities.length) return '';
    const header = offsetLabel && offsetLabel !== 'Live Now'
      ? `World Meeting Times (${offsetLabel}):`
      : 'World Times (Now):';
    const lines = cities.map((c) => {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: c.tz,
          weekday: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hour12: !is24h
        }).formatToParts(now);
        const gp = (t) => parts.find((p) => p.type === t)?.value || '';
        const tStr = `${gp('hour')}:${gp('minute')}${!is24h ? ` ${gp('dayPeriod')}` : ''}`;
        return `• ${c.name}: ${tStr} (${gp('weekday')})`;
      } catch {
        return `• ${c.name}: --:--`;
      }
    });
    return `${header}\n${lines.join('\n')}`;
  }

  function lonLatToXY(lon, lat, W = 720, H = 360) {
    return {
      x: ((lon + 180) / 360) * W,
      y: ((90 - lat) / 180) * H
    };
  }

  function xyToLonLat(x, y, W = 720, H = 360) {
    const lon = Math.max(-180, Math.min(180, (x / W) * 360 - 180));
    const lat = Math.max(-90, Math.min(90, 90 - (y / H) * 180));
    return { lon, lat };
  }

  /**
   * Computes the exact antipodal point (diametrically opposite side of Earth).
   */
  function computeAntipode(lat, lon) {
    const antiLat = Object.is(-lat, -0) ? 0 : -lat;
    let antiLon = lon > 0 ? lon - 180 : lon + 180;
    if (antiLon > 180) antiLon -= 360;
    if (antiLon <= -180) antiLon += 360;
    const coordStr = `${Math.abs(antiLat).toFixed(1)}°${antiLat >= 0 ? 'N' : 'S'}, ${Math.abs(antiLon).toFixed(1)}°${antiLon >= 0 ? 'E' : 'W'}`;
    return { lat: antiLat, lon: antiLon, coordStr };
  }

  function computeSubsolar(date = new Date()) {
    const start = new Date(date.getFullYear(), 0, 0);
    const doy = Math.floor((date - start) / 86400000);
    const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    const declDeg = -23.44 * Math.cos((2 * Math.PI / 365) * (doy + 10));
    let subLon = (12 - utcHours) * 15;
    if (subLon > 180) subLon -= 360;
    if (subLon < -180) subLon += 360;
    return { declDeg, subLon };
  }

  function inspectEarthPoint(lat, lon, date = new Date()) {
    const RAD = Math.PI / 180;
    const { declDeg, subLon } = computeSubsolar(date);
    const sinAlt = Math.sin(lat * RAD) * Math.sin(declDeg * RAD) +
      Math.cos(lat * RAD) * Math.cos(declDeg * RAD) * Math.cos((lon - subLon) * RAD);
    const altDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;

    // Mean local solar time from longitude
    const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes();
    const solarMin = (((utcMin + Math.round(lon * 4)) % 1440) + 1440) % 1440;
    const sh = Math.floor(solarMin / 60);
    const sm = solarMin % 60;

    let phase = 'Night';
    if (altDeg > 6) phase = 'Daylight';
    else if (altDeg > -6) phase = 'Twilight';

    // Astronomical day length & mean local solar sunrise/sunset
    const safeLat = Math.max(-89.9, Math.min(89.9, lat));
    const cosH0 = -Math.tan(safeLat * RAD) * Math.tan(declDeg * RAD);
    let dayHours = 12;
    let dayLengthStr = '12h 00m';
    let sunrise24 = '06:00';
    let sunset24 = '18:00';
    let nextSolarEvent = '';
    if (cosH0 <= -1) {
      dayHours = 24;
      dayLengthStr = '24h (Polar Day)';
      sunrise24 = '--:--';
      sunset24 = '--:--';
      nextSolarEvent = 'Polar Day';
    } else if (cosH0 >= 1) {
      dayHours = 0;
      dayLengthStr = '0h (Polar Night)';
      sunrise24 = '--:--';
      sunset24 = '--:--';
      nextSolarEvent = 'Polar Night';
    } else {
      const halfDayHours = (Math.acos(cosH0) / RAD) / 15;
      dayHours = halfDayHours * 2;
      const totalMin = Math.round(dayHours * 60);
      dayLengthStr = `${Math.floor(totalMin / 60)}h ${pad2(totalMin % 60)}m`;
      const riseMin = Math.max(0, Math.min(1439, Math.round((12 - halfDayHours) * 60)));
      const setMin = Math.max(0, Math.min(1439, Math.round((12 + halfDayHours) * 60)));
      sunrise24 = `${pad2(Math.floor(riseMin / 60))}:${pad2(riseMin % 60)}`;
      sunset24 = `${pad2(Math.floor(setMin / 60))}:${pad2(setMin % 60)}`;
      const curMin = sh * 60 + sm;
      const fmtDelta = (m) => {
        const d = ((m % 1440) + 1440) % 1440;
        const dh = Math.floor(d / 60);
        const dm = d % 60;
        return dh > 0 ? `${dh}h ${pad2(dm)}m` : `${dm}m`;
      };
      if (curMin >= riseMin && curMin < setMin) {
        nextSolarEvent = `Sunset in ${fmtDelta(setMin - curMin)}`;
      } else {
        nextSolarEvent = `Sunrise in ${fmtDelta(riseMin - curMin)}`;
      }
    }

    return {
      lat,
      lon,
      altDeg,
      phase,
      solarTime24: `${pad2(sh)}:${pad2(sm)}`,
      dayHours,
      dayLengthStr,
      sunrise24,
      sunset24,
      nextSolarEvent,
      coordStr: `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`
    };
  }

  function countBusinessHoursCities(cities, date = new Date()) {
    if (!Array.isArray(cities) || !cities.length) return { open: 0, total: 0 };
    let open = 0;
    cities.forEach((c) => {
      try {
        const hr = Number(new Intl.DateTimeFormat('en-US', {
          timeZone: c.tz,
          hour12: false,
          hour: '2-digit'
        }).format(date)) % 24;
        if (hr >= 9 && hr < 17) open++;
      } catch { /* ignore */ }
    });
    return { open, total: cities.length };
  }

  /**
   * Finds the scrubber offset (-720..+720 min) for the nearest Sunset Golden Hour
   * (descending solar altitude ~+3 deg) at (lat, lon), preferring upcoming >= 0 offsets.
   */
  function findNextGoldenHourOffsetMin(lat, lon, baseDate = new Date()) {
    let best = null;
    let bestScore = Infinity;
    for (let offsetMin = -720; offsetMin <= 720; offsetMin += 15) {
      const t0 = new Date(baseDate.getTime() + offsetMin * 60000);
      const t1 = new Date(baseDate.getTime() + (offsetMin + 15) * 60000);
      const a0 = inspectEarthPoint(lat, lon, t0).altDeg;
      const a1 = inspectEarthPoint(lat, lon, t1).altDeg;
      // Prefer descending (sunset) near +3 deg solar altitude
      if (a1 >= a0) continue;
      const distFrom3 = Math.abs(a0 - 3);
      if (distFrom3 > 12) continue;
      // Slightly prefer upcoming offsets >= 0
      const score = distFrom3 + (offsetMin < 0 ? 4 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { offsetMin, altDeg: Number(a0.toFixed(1)) };
      }
    }
    return best;
  }

  function findBestMeetingOffset(cities, baseDate = new Date()) {
    if (!Array.isArray(cities) || !cities.length) return { offsetMin: 0, open: 0, total: 0 };
    let best = { offsetMin: 0, open: -1, total: cities.length };
    // Scan -12h..+12h in 30m steps, preferring highest open count, then future >= 0, then closest to now
    for (let offsetMin = 0; offsetMin <= 720; offsetMin += 30) {
      const candidate = new Date(baseDate.getTime() + offsetMin * 60000);
      const { open, total } = countBusinessHoursCities(cities, candidate);
      if (open > best.open) best = { offsetMin, open, total };
    }
    for (let offsetMin = -30; offsetMin >= -720; offsetMin -= 30) {
      const candidate = new Date(baseDate.getTime() + offsetMin * 60000);
      const { open, total } = countBusinessHoursCities(cities, candidate);
      if (open > best.open) best = { offsetMin, open, total };
    }
    return best;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const RAD = Math.PI / 180;
    const dLat = (lat2 - lat1) * RAD;
    const dLon = (lon2 - lon1) * RAD;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function estimateFlightTime(km) {
    const totalMin = Math.max(25, Math.round((km / 860 + 0.45) * 60));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return h > 0 ? `${h}h ${pad2(m)}m` : `${m}m`;
  }

  /**
   * Finds the nearest city in catalog within maxKm using geodesic haversine distance.
   */
  function findNearestCity(lat, lon, catalog, maxKm = 2500) {
    if (!Array.isArray(catalog) || !catalog.length) return null;
    let best = null;
    let bestKm = Infinity;
    for (const c of catalog) {
      if (typeof c.lat !== 'number' || typeof c.lon !== 'number') continue;
      const d = haversineKm(lat, lon, c.lat, c.lon);
      if (d < bestKm) {
        bestKm = d;
        best = c;
      }
    }
    return best && bestKm <= maxKm ? { city: best, km: Math.round(bestKm) } : null;
  }

  /**
   * Spherical linear interpolation (slerp) returning antimeridian-safe SVG path segments.
   */
  function sampleGreatCirclePaths(lat1, lon1, lat2, lon2, steps = 48, W = 720, H = 360) {
    const RAD = Math.PI / 180;
    const toVec = (lat, lon) => {
      const phi = lat * RAD;
      const lam = lon * RAD;
      return [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
    };
    const v1 = toVec(lat1, lon1);
    const v2 = toVec(lat2, lon2);
    const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
    const omega = Math.acos(dot);
    const sinO = Math.sin(omega);

    const segments = [];
    let current = [];
    let prevX = null;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let vx, vy, vz;
      if (sinO < 1e-5) {
        vx = v1[0] * (1 - t) + v2[0] * t;
        vy = v1[1] * (1 - t) + v2[1] * t;
        vz = v1[2] * (1 - t) + v2[2] * t;
      } else {
        const w1 = Math.sin((1 - t) * omega) / sinO;
        const w2 = Math.sin(t * omega) / sinO;
        vx = v1[0] * w1 + v2[0] * w2;
        vy = v1[1] * w1 + v2[1] * w2;
        vz = v1[2] * w1 + v2[2] * w2;
      }
      const lat = Math.asin(Math.max(-1, Math.min(1, vz))) / RAD;
      const lon = Math.atan2(vy, vx) / RAD;
      const { x, y } = lonLatToXY(lon, lat, W, H);

      // Split cleanly if crossing the ±180° antimeridian
      if (prevX !== null && Math.abs(x - prevX) > W * 0.45) {
        if (current.length > 1) segments.push(current);
        current = [];
      }
      current.push([x, y]);
      prevX = x;
    }
    if (current.length > 1) segments.push(current);

    return segments.map((seg) =>
      seg.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
    );
  }

  const MAP_REGIONS = {
    global: { label: 'Global', vb: [0, 0, 720, 360] },
    americas: { label: 'Americas', vb: [30, 40, 340, 170] },
    europe: { label: 'Europe', vb: [270, 24, 240, 120] },
    asia: { label: 'Asia-Pacific', vb: [320, 70, 400, 200] }
  };

  /**
   * Maps a client pointer coordinate inside an SVG with preserveAspectRatio="xMidYMid meet"
   * into exact SVG viewBox coordinates (accurate at any regional zoom level).
   */
  function clientPointToSvgCoords(clientX, clientY, rect, vb) {
    const [vx, vy, vw, vh] = vb || [0, 0, 720, 360];
    if (!rect || !rect.width || !rect.height) return { x: vx + vw / 2, y: vy + vh / 2 };
    const scale = Math.min(rect.width / vw, rect.height / vh);
    const renderedW = vw * scale;
    const renderedH = vh * scale;
    const padX = (rect.width - renderedW) / 2;
    const padY = (rect.height - renderedH) / 2;
    const x = vx + (clientX - rect.left - padX) / scale;
    const y = vy + (clientY - rect.top - padY) / scale;
    return {
      x: Math.max(0, Math.min(720, x)),
      y: Math.max(0, Math.min(360, y))
    };
  }

  /**
   * Smoothly zooms a 2:1 SVG viewBox around (anchorX, anchorY), clamped to 1x..4x inside 720x360.
   */
  function zoomViewBox(vb, factor, anchorX = 360, anchorY = 180) {
    const [vx, vy, vw, vh] = vb || [0, 0, 720, 360];
    const newW = Math.max(180, Math.min(720, vw * factor));
    const newH = newW / 2;
    const rx = vw > 0 ? (anchorX - vx) / vw : 0.5;
    const ry = vh > 0 ? (anchorY - vy) / vh : 0.5;
    const nx = Math.max(0, Math.min(720 - newW, anchorX - rx * newW));
    const ny = Math.max(0, Math.min(360 - newH, anchorY - ry * newH));
    return [Number(nx.toFixed(2)), Number(ny.toFixed(2)), Number(newW.toFixed(2)), Number(newH.toFixed(2))];
  }

  /**
   * Pans a 2:1 SVG viewBox by (dx, dy) in SVG units, clamped inside 720x360.
   */
  function panViewBox(vb, dx, dy) {
    const [vx, vy, vw, vh] = vb || [0, 0, 720, 360];
    const nx = Math.max(0, Math.min(720 - vw, vx + dx));
    const ny = Math.max(0, Math.min(360 - vh, vy + dy));
    return [Number(nx.toFixed(2)), Number(ny.toFixed(2)), vw, vh];
  }

  /**
   * Computes a centered, exact 2:1, bounds-clamped viewBox focused on (lat, lon) at zoomFactor (1..4).
   */
  function focusCityViewBox(lat, lon, zoomFactor = 2.4) {
    const z = Math.max(1, Math.min(4, Number(zoomFactor) || 2.4));
    const vw = Number((720 / z).toFixed(2));
    const vh = Number((vw / 2).toFixed(2));
    const { x, y } = lonLatToXY(lon, lat, 720, 360);
    const vx = Number(Math.max(0, Math.min(720 - vw, x - vw / 2)).toFixed(2));
    const vy = Number(Math.max(0, Math.min(360 - vh, y - vh / 2)).toFixed(2));
    return [vx, vy, vw, vh];
  }

  /**
   * Linearly interpolates between two SVG viewBox arrays [vx, vy, vw, vh] for t in [0..1].
   */
  function lerpViewBox(fromVb, toVb, t) {
    const a = fromVb || [0, 0, 720, 360];
    const b = toVb || [0, 0, 720, 360];
    const k = Math.max(0, Math.min(1, Number(t) || 0));
    return [
      Number((a[0] + (b[0] - a[0]) * k).toFixed(2)),
      Number((a[1] + (b[1] - a[1]) * k).toFixed(2)),
      Number((a[2] + (b[2] - a[2]) * k).toFixed(2)),
      Number((a[3] + (b[3] - a[3]) * k).toFixed(2))
    ];
  }

  function computeEquationOfTimeMin(doy) {
    const B = (2 * Math.PI / 365) * (doy - 81);
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }

  /**
   * Samples the annual figure-8 Solar Analemma at the given date's UTC time of day,
   * returning antimeridian-safe SVG path segments plus min/max latitude bounds.
   */
  function sampleSolarAnalemma(date = new Date(), steps = 73, W = 720, H = 360) {
    const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    const segments = [];
    let current = [];
    let prevX = null;
    let minLat = 90;
    let maxLat = -90;

    for (let i = 0; i <= steps; i++) {
      const doy = 1 + (i / steps) * 365;
      const declDeg = -23.44 * Math.cos((2 * Math.PI / 365) * (doy + 10));
      const eotHours = computeEquationOfTimeMin(doy) / 60;
      let lon = (12 - (utcHours + eotHours)) * 15;
      while (lon > 180) lon -= 360;
      while (lon < -180) lon += 360;

      if (declDeg < minLat) minLat = declDeg;
      if (declDeg > maxLat) maxLat = declDeg;

      const { x, y } = lonLatToXY(lon, declDeg, W, H);
      if (prevX !== null && Math.abs(x - prevX) > W * 0.45) {
        if (current.length > 1) segments.push(current);
        current = [];
      }
      current.push([x, y]);
      prevX = x;
    }
    if (current.length > 1) segments.push(current);

    const paths = segments.map((seg) =>
      seg.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
    );
    return { paths, minLat, maxLat };
  }

  /**
   * Computes a closed SVG path for the Earth shadow below a given solar altitude
   * (0° horizon, -6° civil twilight, -18° astronomical night).
   */
  function computeTerminatorBandPath(declDeg, subLon, depressionDeg = 0, W = 720, H = 360) {
    const RAD = Math.PI / 180;
    const declRad = (Math.abs(declDeg) < 0.3 ? (declDeg >= 0 ? 0.3 : -0.3) : declDeg) * RAD;
    const k = Math.sin(depressionDeg * RAD);
    const a = Math.sin(declRad);
    const cosD = Math.cos(declRad);
    const nightY = declRad >= 0 ? H : 0;
    const dayY = declRad >= 0 ? 0 : H;
    const latToY = (latRad) => ((90 - (latRad / RAD)) / 180) * H;
    const normPi = (t) => {
      let v = t;
      while (v > Math.PI) v -= 2 * Math.PI;
      while (v < -Math.PI) v += 2 * Math.PI;
      return v;
    };

    const pts = [];
    for (let x = 0; x <= W; x += 6) {
      const lon = (x / W) * 360 - 180;
      const b = cosD * Math.cos((lon - subLon) * RAD);
      const R = Math.hypot(a, b);
      let y;
      if (R < 1e-6) {
        y = nightY;
      } else {
        const ratio = k / R;
        if (ratio <= -1) {
          y = nightY;
        } else if (ratio >= 1) {
          y = dayY;
        } else {
          const phi = Math.atan2(b, a);
          const as = Math.asin(ratio);
          const t1 = normPi(as - phi);
          const t2 = normPi(Math.PI - as - phi);
          const latRad = Math.abs(t1) <= Math.PI / 2 + 1e-5 ? t1 : t2;
          const clamped = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, latRad));
          y = latToY(clamped);
        }
      }
      pts.push([x, y]);
    }
    const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return { lineD, fillD: `${lineD} L ${W} ${nightY} L 0 ${nightY} Z`, pts };
  }

  function computeSublunar(date = new Date()) {
    const { ra, dec } = approxMoonRaDec(date);
    const gmst = computeLSTHours(date, 0);
    let lon = (ra - gmst) * 15;
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    return { lat: dec, lon };
  }

  /**
   * Preserves UTC time-of-day while shifting calendar date to a solstice/equinox
   * for seasonal solar terminator & day-length preview on the World Map.
   */
  function getSeasonPreviewDate(baseDate = new Date(), seasonKey = 'now') {
    if (!seasonKey || seasonKey === 'now') return baseDate;
    const y = baseDate.getUTCFullYear();
    const h = baseDate.getUTCHours();
    const m = baseDate.getUTCMinutes();
    const s = baseDate.getUTCSeconds();
    if (seasonKey === 'jun') return new Date(Date.UTC(y, 5, 21, h, m, s));
    if (seasonKey === 'eqx') return new Date(Date.UTC(y, 2, 20, h, m, s));
    if (seasonKey === 'dec') return new Date(Date.UTC(y, 11, 21, h, m, s));
    return baseDate;
  }

  function searchCityCatalog(query, catalog = [], existingCities = [], limit = 8) {
    if (!Array.isArray(catalog) || !catalog.length) return [];
    const q = String(query || '').trim().toLowerCase();
    const pinnedSet = new Set(
      (Array.isArray(existingCities) ? existingCities : []).map((c) => `${String(c?.name || '').toLowerCase()}|${String(c?.tz || '').toLowerCase()}`)
    );
    const scored = [];
    for (const c of catalog) {
      if (!c || !c.name || !c.tz) continue;
      const nameL = c.name.toLowerCase();
      const tzL = c.tz.toLowerCase().replace(/_/g, ' ');
      if (q && !nameL.includes(q) && !tzL.includes(q)) continue;
      const pinned = pinnedSet.has(`${nameL}|${c.tz.toLowerCase()}`);
      let score = 0;
      if (q) {
        if (nameL === q) score += 100;
        else if (nameL.startsWith(q)) score += 60;
        else if (nameL.includes(q)) score += 30;
        else score += 15;
      }
      if (!pinned) score += 10;
      scored.push({ name: c.name, tz: c.tz, lat: c.lat, lon: c.lon, pinned, score });
    }
    scored.sort((a, b) => (b.score - a.score) || a.name.localeCompare(b.name));
    return scored.slice(0, Math.max(1, limit)).map(({ score, ...rest }) => rest);
  }

  function getCityLocalHour24(tz, now = new Date()) {
    try {
      return Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, hour: '2-digit' }).format(now)) % 24;
    } catch {
      return now.getUTCHours();
    }
  }

  function countWorldCityStates(cities = [], now = new Date()) {
    const counts = { all: 0, day: 0, night: 0, work: 0 };
    if (!Array.isArray(cities)) return counts;
    counts.all = cities.length;
    for (const c of cities) {
      if (!c || !c.tz) continue;
      const hr = getCityLocalHour24(c.tz, now);
      if (hr >= 6 && hr < 19) counts.day++;
      else counts.night++;
      if (hr >= 9 && hr < 17) counts.work++;
    }
    return counts;
  }

  function filterWorldCities(cities = [], filter = 'all', now = new Date()) {
    if (!Array.isArray(cities)) return [];
    const list = cities.map((city, index) => ({ city, index }));
    if (!filter || filter === 'all') return list;
    return list.filter(({ city }) => {
      if (!city || !city.tz) return false;
      const hr = getCityLocalHour24(city.tz, now);
      if (filter === 'day') return hr >= 6 && hr < 19;
      if (filter === 'night') return hr < 6 || hr >= 19;
      if (filter === 'work') return hr >= 9 && hr < 17;
      return true;
    });
  }

  function getTimezoneOffsets(tz, now = new Date(), localUtcOffsetMin = -now.getTimezoneOffset()) {
    let utcOffsetMin = 0;
    try {
      const dtf = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const parts = dtf.formatToParts(now);
      const getNum = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
      const h = getNum('hour') % 24;
      const asUtcMs = Date.UTC(getNum('year'), getNum('month') - 1, getNum('day'), h, getNum('minute'), getNum('second'));
      const nowSecMs = Math.floor(now.getTime() / 1000) * 1000;
      utcOffsetMin = Math.round((asUtcMs - nowSecMs) / 60000);
    } catch {
      utcOffsetMin = 0;
    }

    const absU = Math.abs(utcOffsetMin);
    const uH = Math.floor(absU / 60);
    const uM = absU % 60;
    const utcLabel = utcOffsetMin === 0
      ? 'UTC'
      : `UTC${utcOffsetMin > 0 ? '+' : '-'}${uH}${uM ? `:${String(uM).padStart(2, '0')}` : ''}`;

    const relMinutes = utcOffsetMin - localUtcOffsetMin;
    let relLabel = 'Local';
    if (relMinutes !== 0) {
      const sign = relMinutes > 0 ? '+' : '-';
      const absR = Math.abs(relMinutes);
      const rH = Math.floor(absR / 60);
      const rM = absR % 60;
      relLabel = rM === 0 ? `${sign}${rH}h` : `${sign}${(absR / 60).toFixed(1).replace(/\.0$/, '')}h`;
    }

    return { utcOffsetMin, utcLabel, relMinutes, relLabel };
  }

  function fitCitiesViewBox(cities = [], catalog = [], paddingPct = 0.2, W = 720, H = 360) {
    if (!Array.isArray(cities) || !cities.length) return [0, 0, W, H];
    const pts = [];
    for (const c of cities) {
      const cat = findCityInCatalog(c, catalog);
      if (!cat || !Number.isFinite(cat.lat) || !Number.isFinite(cat.lon)) continue;
      pts.push(lonLatToXY(cat.lon, cat.lat, W, H));
    }
    if (!pts.length) return [0, 0, W, H];
    if (pts.length === 1) {
      const first = findCityInCatalog(cities[0], catalog);
      return first ? focusCityViewBox(first.lat, first.lon, 240, W, H) : [0, 0, W, H];
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    if (spanX > W * 0.85) return [0, 0, W, H];
    const padMult = 1 + Math.max(0.05, Math.min(0.6, paddingPct)) * 2;
    let vw = Math.max(180, spanX * padMult, spanY * padMult * 2);
    vw = Math.min(W, vw);
    const vh = vw / 2;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const vx = Math.max(0, Math.min(W - vw, cx - vw / 2));
    const vy = Math.max(0, Math.min(H - vh, cy - vh / 2));
    return [Number(vx.toFixed(1)), Number(vy.toFixed(1)), Number(vw.toFixed(1)), Number(vh.toFixed(1))];
  }

  const api = {
    APP_VERSION,
    VALID_THEMES,
    VALID_FACES,
    VALID_MODES,
    VALID_SIZES,
    DAY_SHORT,
    MAX_ALARM_RING_MS,
    pad2,
    escapeHtml,
    sanitizeState,
    parseQuickTimerQuery,
    parseQuickAlarmQuery,
    formatAlarmTime,
    formatRepeatDays,
    getNextTriggerDateForAlarm,
    formatCountdownMs,
    computeLunarInfo,
    computeLSTHours,
    raDecToAltAz,
    approxSunRaDec,
    approxMoonRaDec,
    approxVisiblePlanets,
    findCityInCatalog,
    sortCitiesWestToEast,
    searchCityCatalog,
    countWorldCityStates,
    filterWorldCities,
    getTimezoneOffsets,
    formatMeetingTimesSummary,
    lonLatToXY,
    xyToLonLat,
    computeAntipode,
    computeSubsolar,
    computeEquationOfTimeMin,
    sampleSolarAnalemma,
    computeTerminatorBandPath,
    computeSublunar,
    getSeasonPreviewDate,
    inspectEarthPoint,
    countBusinessHoursCities,
    findNextGoldenHourOffsetMin,
    findBestMeetingOffset,
    haversineKm,
    estimateFlightTime,
    findNearestCity,
    sampleGreatCirclePaths,
    MAP_REGIONS,
    clientPointToSvgCoords,
    zoomViewBox,
    panViewBox,
    focusCityViewBox,
    fitCitiesViewBox,
    lerpViewBox,
    boxesOverlap,
    nudgeLabelPosition
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SuperClockCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
