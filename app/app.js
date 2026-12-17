/* ==========================================================================
   SUPER CLOCK — Precision Horology, Multi-Timer, World Clock & Weather Engine
   ========================================================================== */

(() => {
  'use strict';

  const isElectron = Boolean(window.superClockNative);
  if (isElectron) {
    document.body.classList.add('is-electron');
    if (window.superClockNative?.platform === 'win32') {
      document.body.classList.add('is-win');
    }
  }

  // ==================== STATE & PERSISTENCE ====================
  const STORAGE_KEY = 'super_clock_state_v1';

  const DEFAULT_STATE = {
    theme: 'obsidian',
    face: 'chrono',
    grandfatherDial: 'westminster',
    mode: 'clock',
    size: 'standard', // micro | compact | standard | zen
    opacity: 100,
    is24h: false,
    sweep: true,
    showSeconds: true,
    hourlyChime: false,
    quarterChime: false,
    hourStrikes: true,
    quietHours: false,
    chimeVolume: 80,
    chimeType: 'westminster-soft',
    tempUnit: 'F',
    onTop: false,
    keepAwake: false,
    runAtLogin: false,
    systemTray: false,
    dockCollapsed: false,
    bgPhoto: null,
    bgDim: 45,
    bgBlur: 2,
    weatherLocation: { name: 'New York', lat: 40.7128, lon: -74.0060, auto: true },
    worldCities: [
      { name: 'Austin, TX', tz: 'America/Chicago' },
      { name: 'New York', tz: 'America/New_York' },
      { name: 'London', tz: 'Europe/London' },
      { name: 'Tokyo', tz: 'Asia/Tokyo' },
      { name: 'Sydney', tz: 'Australia/Sydney' }
    ],
    austinSeeded: true
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const merged = { ...structuredClone(DEFAULT_STATE), ...parsed };
      if (!parsed.austinSeeded && Array.isArray(merged.worldCities)) {
        const hasAustin = merged.worldCities.some((c) => /^austin\b/i.test(c.name || ''));
        if (!hasAustin) {
          merged.worldCities.unshift({ name: 'Austin, TX', tz: 'America/Chicago' });
        }
        merged.austinSeeded = true;
      }
      return merged;
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  const state = loadState();

  // ==================== WORLD CITIES CATALOG ====================
  const CITY_CATALOG = [
    { name: 'Honolulu', tz: 'Pacific/Honolulu', lat: 21.31, lon: -157.86 },
    { name: 'Anchorage', tz: 'America/Anchorage', lat: 61.22, lon: -149.90 },
    { name: 'Los Angeles', tz: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
    { name: 'San Francisco', tz: 'America/Los_Angeles', lat: 37.77, lon: -122.42 },
    { name: 'Denver', tz: 'America/Denver', lat: 39.74, lon: -104.99 },
    { name: 'Chicago', tz: 'America/Chicago', lat: 41.88, lon: -87.63 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'Mexico City', tz: 'America/Mexico_City', lat: 19.43, lon: -99.13 },
    { name: 'New York', tz: 'America/New_York', lat: 40.71, lon: -74.01 },
    { name: 'Toronto', tz: 'America/Toronto', lat: 43.65, lon: -79.38 },
    { name: 'Miami', tz: 'America/New_York', lat: 25.76, lon: -80.19 },
    { name: 'Sao Paulo', tz: 'America/Sao_Paulo', lat: -23.55, lon: -46.63 },
    { name: 'Buenos Aires', tz: 'America/Argentina/Buenos_Aires', lat: -34.60, lon: -58.38 },
    { name: 'Reykjavik', tz: 'Atlantic/Reykjavik', lat: 64.15, lon: -21.94 },
    { name: 'London', tz: 'Europe/London', lat: 51.51, lon: -0.13 },
    { name: 'Dublin', tz: 'Europe/Dublin', lat: 53.35, lon: -6.26 },
    { name: 'Lisbon', tz: 'Europe/Lisbon', lat: 38.72, lon: -9.14 },
    { name: 'Paris', tz: 'Europe/Paris', lat: 48.86, lon: 2.35 },
    { name: 'Berlin', tz: 'Europe/Berlin', lat: 52.52, lon: 13.40 },
    { name: 'Zurich', tz: 'Europe/Zurich', lat: 47.37, lon: 8.54 },
    { name: 'Amsterdam', tz: 'Europe/Amsterdam', lat: 52.37, lon: 4.90 },
    { name: 'Madrid', tz: 'Europe/Madrid', lat: 40.42, lon: -3.70 },
    { name: 'Rome', tz: 'Europe/Rome', lat: 41.90, lon: 12.50 },
    { name: 'Stockholm', tz: 'Europe/Stockholm', lat: 59.33, lon: 18.07 },
    { name: 'Athens', tz: 'Europe/Athens', lat: 37.98, lon: 23.73 },
    { name: 'Cairo', tz: 'Africa/Cairo', lat: 30.04, lon: 31.24 },
    { name: 'Johannesburg', tz: 'Africa/Johannesburg', lat: -26.20, lon: 28.05 },
    { name: 'Istanbul', tz: 'Europe/Istanbul', lat: 41.01, lon: 28.98 },
    { name: 'Dubai', tz: 'Asia/Dubai', lat: 25.20, lon: 55.27 },
    { name: 'Mumbai', tz: 'Asia/Kolkata', lat: 19.08, lon: 72.88 },
    { name: 'Bengaluru', tz: 'Asia/Kolkata', lat: 12.97, lon: 77.59 },
    { name: 'Bangkok', tz: 'Asia/Bangkok', lat: 13.76, lon: 100.50 },
    { name: 'Singapore', tz: 'Asia/Singapore', lat: 1.35, lon: 103.82 },
    { name: 'Hong Kong', tz: 'Asia/Hong_Kong', lat: 22.32, lon: 114.17 },
    { name: 'Taipei', tz: 'Asia/Taipei', lat: 25.03, lon: 121.57 },
    { name: 'Shanghai', tz: 'Asia/Shanghai', lat: 31.23, lon: 121.47 },
    { name: 'Seoul', tz: 'Asia/Seoul', lat: 37.57, lon: 126.98 },
    { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65 },
    { name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21 },
    { name: 'Melbourne', tz: 'Australia/Melbourne', lat: -37.81, lon: 144.96 },
    { name: 'Auckland', tz: 'Pacific/Auckland', lat: -36.85, lon: 174.76 },
    { name: 'UTC', tz: 'UTC', lat: 0, lon: 0 }
  ];

  // ==================== DOM REFERENCES ====================
  const $ = (id) => document.getElementById(id);

  const els = {
    html: document.documentElement,
    app: $('app'),
    modeBtns: document.querySelectorAll('.mode-btn'),
    views: document.querySelectorAll('.view'),
    faceChips: document.querySelectorAll('#faceSwitcher .chip'),
    clockFaces: document.querySelectorAll('.clock-face'),
    timerBadge: $('timerBadge'),

    // Topbar controls
    btnPin: $('btnPin'),
    btnAwake: $('btnAwake'),
    btnSizeCycle: $('btnSizeCycle'),
    btnHelp: $('btnHelp'),
    btnSettings: $('btnSettings'),
    pillOnTop: $('pillOnTop'),
    pillAwake: $('pillAwake'),
    btnWinMin: $('btnWinMin'),
    btnWinMax: $('btnWinMax'),
    btnWinClose: $('btnWinClose'),

    // Micro pill
    microTime: $('microTime'),
    microTimerLabel: $('microTimerLabel'),
    microTemp: $('microTemp'),
    btnMicroExpand: $('btnMicroExpand'),

    // Chrono SVG
    chronoTicks: $('chronoTicks'),
    chronoNumerals: $('chronoNumerals'),
    handHour: $('handHour'),
    handMinute: $('handMinute'),
    handSecond: $('handSecond'),
    chronoDateNum: $('chronoDateNum'),
    dayProgressArc: $('dayProgressArc'),
    subdialPct: $('subdialPct'),
    dialCaliber: $('dialCaliber'),

    // Grandfather Clock
    faceGrandfather: $('face-grandfather'),
    gfDialImg: $('gfDialImg'),
    gfHandHour: $('gfHandHour'),
    gfHandMinute: $('gfHandMinute'),
    gfHandSecond: $('gfHandSecond'),
    gfDialBtns: document.querySelectorAll('#gfDialSwitcher .gf-dial-btn'),

    // Flip
    flipCards: {
      h1: document.querySelector('[data-unit="h1"]'),
      h2: document.querySelector('[data-unit="h2"]'),
      m1: document.querySelector('[data-unit="m1"]'),
      m2: document.querySelector('[data-unit="m2"]'),
      s1: document.querySelector('[data-unit="s1"]'),
      s2: document.querySelector('[data-unit="s2"]')
    },
    flipAmPm: $('flipAmPm'),

    // Orbital
    orbSecArc: $('orbSecArc'),
    orbMinArc: $('orbMinArc'),
    orbHrArc: $('orbHrArc'),
    orbitalTime: $('orbitalTime'),
    orbitalSec: $('orbitalSec'),
    orbitalDate: $('orbitalDate'),

    // Editorial
    edDayName: $('edDayName'),
    edFullDate: $('edFullDate'),
    edWeekNum: $('edWeekNum'),
    edHours: $('edHours'),
    edMinutes: $('edMinutes'),
    edAmPm: $('edAmPm'),
    edSeconds: $('edSeconds'),
    edSecBar: $('edSecBar'),

    // Word Matrix
    wordMatrix: $('wordMatrix'),

    // Telemetry / Weather
    btnDockToggle: $('btnDockToggle'),
    dockSummary: $('dockSummary'),
    dockToggleText: $('dockToggleText'),
    weatherIcon: $('weatherIcon'),
    weatherTemp: $('weatherTemp'),
    btnTempUnit: $('btnTempUnit'),
    weatherDesc: $('weatherDesc'),
    weatherCity: $('weatherCity'),
    weatherDetails: $('weatherDetails'),
    btnChangeCity: $('btnChangeCity'),
    dockDate: $('dockDate'),
    dockYearInfo: $('dockYearInfo'),
    dockSolar: $('dockSolar'),
    dockSolarSub: $('dockSolarSub'),
    moonSvg: $('moonSvg'),
    dockMoonName: $('dockMoonName'),
    dockMoonSub: $('dockMoonSub'),
    dockSeason: $('dockSeason'),
    seasonBarFill: $('seasonBarFill'),
    dockSeasonSub: $('dockSeasonSub'),
    dockAllergy: $('dockAllergy'),
    dockAllergySub: $('dockAllergySub'),

    // World Map
    mapGrid: $('mapGrid'),
    sunArcPath: $('sunArcPath'),
    nightTerminator: $('nightTerminator'),
    terminatorLine: $('terminatorLine'),
    mapSunGlow: $('mapSunGlow'),
    mapSunCore: $('mapSunCore'),
    mapCityPins: $('mapCityPins'),
    subsolarCoords: $('subsolarCoords'),

    // Night Sky
    skyCanvas: $('skyCanvas'),
    skyLocLabel: $('skyLocLabel'),
    skyLstLabel: $('skyLstLabel'),
    skyScrubber: $('skyScrubber'),
    skyScrubberLabel: $('skyScrubberLabel'),
    btnSkyReset: $('btnSkyReset'),
    chkConstLines: $('chkConstLines'),
    chkSkyLabels: $('chkSkyLabels'),
    skyViewing: $('skyViewing'),
    skyClouds: $('skyClouds'),
    skyMoonAlt: $('skyMoonAlt'),
    skyState: $('skyState'),
    skyConstCount: $('skyConstCount'),
    skyConstList: $('skyConstList'),

    // Timers
    heroTimerArc: $('heroTimerArc'),
    heroTimerName: $('heroTimerName'),
    heroTimerTime: $('heroTimerTime'),
    btnHeroToggle: $('btnHeroToggle'),
    btnHeroReset: $('btnHeroReset'),
    presetBtns: document.querySelectorAll('.preset-btn'),
    customTimerForm: $('customTimerForm'),
    customTimerName: $('customTimerName'),
    customH: $('customH'),
    customM: $('customM'),
    customS: $('customS'),
    timerList: $('timerList'),
    btnTestChime: $('btnTestChime'),

    // Stopwatch
    swDisplay: $('swDisplay'),
    btnSwStart: $('btnSwStart'),
    btnSwLap: $('btnSwLap'),
    btnSwReset: $('btnSwReset'),
    btnSwCopy: $('btnSwCopy'),
    lapList: $('lapList'),

    // World Clock
    worldScrubber: $('worldScrubber'),
    scrubberLabel: $('scrubberLabel'),
    btnScrubberReset: $('btnScrubberReset'),
    worldCitySelect: $('worldCitySelect'),
    btnAddCity: $('btnAddCity'),
    worldGrid: $('worldGrid'),

    // Settings Drawer
    drawer: $('settingsDrawer'),
    btnCloseSettings: $('btnCloseSettings'),
    themeSwatches: document.querySelectorAll('.theme-swatch'),
    sizeBtns: document.querySelectorAll('#sizeSegmented button'),
    opacitySlider: $('opacitySlider'),
    opacityVal: $('opacityVal'),
    photoBg: $('photoBg'),
    photoBgImg: $('photoBgImg'),
    photoBgScrim: $('photoBgScrim'),
    bgPhotoInput: $('bgPhotoInput'),
    btnChoosePhoto: $('btnChoosePhoto'),
    btnClearPhoto: $('btnClearPhoto'),
    photoSliders: $('photoSliders'),
    photoDimSlider: $('photoDimSlider'),
    photoDimVal: $('photoDimVal'),
    photoBlurSlider: $('photoBlurSlider'),
    photoBlurVal: $('photoBlurVal'),
    chk24h: $('chk24h'),
    chkSweep: $('chkSweep'),
    chkSeconds: $('chkSeconds'),
    chkHourlyChime: $('chkHourlyChime'),
    chkQuarterChime: $('chkQuarterChime'),
    chkHourStrikes: $('chkHourStrikes'),
    chkQuietHours: $('chkQuietHours'),
    chkRunAtLogin: $('chkRunAtLogin'),
    chkSystemTray: $('chkSystemTray'),
    chimeSelect: $('chimeSelect'),
    chimeVolSlider: $('chimeVolSlider'),
    chimeVolVal: $('chimeVolVal'),
    btnPreviewQuarter: $('btnPreviewQuarter'),
    btnPreviewHour: $('btnPreviewHour'),
    citySearchForm: $('citySearchForm'),
    citySearchInput: $('citySearchInput'),

    // Help Center Modal
    helpModal: $('helpModal'),
    btnCloseHelp: $('btnCloseHelp'),
    helpSearchInput: $('helpSearchInput'),
    helpTabs: document.querySelectorAll('#helpTabs .chip'),
    helpBody: $('helpBody'),
    helpSections: document.querySelectorAll('.help-section'),
    btnResetPrefs: $('btnResetPrefs'),

    // Toast & Alarm
    toast: $('toast'),
    alarmBanner: $('alarmBanner'),
    alarmTitle: $('alarmTitle'),
    btnDismissAlarm: $('btnDismissAlarm')
  };

  // ==================== UTILITIES ====================
  const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2400);
  }

  function getISOWeek(d) {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  }

  function getDayOfYear(d) {
    const start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }

  // ==================== HIGH-QUALITY ELEVENLABS STUDIO AUDIO ENGINE ====================
  const SOUND_FILES = {
    'westminster-soft': 'sounds/westminster-soft.mp3',
    'winchester-soft': 'sounds/winchester-soft.mp3',
    'bong-soft': 'sounds/grandfather-bong-soft.mp3',
    winchester: 'sounds/winchester-chime.mp3',
    westminster: 'sounds/westminster-chime.mp3',
    bong: 'sounds/grandfather-bong.mp3',
    zen: 'sounds/zen-bowl.mp3',
    chime: 'sounds/crystal-chime.mp3',
    bell: 'sounds/horological-bell.mp3',
    pulse: 'sounds/modern-pulse.mp3'
  };

  const GRANDFATHER_STYLES = new Set(['westminster-soft', 'winchester-soft', 'winchester', 'westminster']);

  let alarmInterval = null;
  let activeAudios = [];
  let scheduledTimeouts = [];

  function ensureAudio() {
    // Kept for compatibility with UI click handlers
    return true;
  }

  function getMasterChimeGain() {
    return Math.max(0.1, Math.min(1, (state.chimeVolume ?? 80) / 100));
  }

  function stopActiveChimes() {
    scheduledTimeouts.forEach((id) => clearTimeout(id));
    scheduledTimeouts = [];
    activeAudios.forEach((a) => {
      try {
        a.pause();
        a.currentTime = 0;
      } catch { /* ignore */ }
    });
    activeAudios = [];
  }

  function playSoundFile(key, volScale = 1.0) {
    const src = SOUND_FILES[key];
    if (!src) return null;
    const audio = new Audio(src);
    audio.volume = Math.max(0, Math.min(1, getMasterChimeGain() * volScale));
    activeAudios.push(audio);
    audio.addEventListener('ended', () => {
      activeAudios = activeAudios.filter((x) => x !== audio);
    });
    audio.play().catch(() => {});
    return audio;
  }

  function playGrandfatherChime(style = 'westminster-soft', quarter = 1, strikeHours = 0) {
    stopActiveChimes();
    const isSoft = style === 'westminster-soft' || style === 'winchester-soft';
    const chimeKey = SOUND_FILES[style] ? style : 'westminster-soft';
    const bongKey = isSoft ? 'bong-soft' : 'bong';
    // Play studio-recorded grandfather clock quarter melody
    playSoundFile(chimeKey, isSoft ? 0.92 : 1.0);

    // If top-of-the-hour or previewing hour strikes, toll the cathedral gong 1..12 times
    if (strikeHours > 0) {
      const count = Math.max(1, Math.min(12, strikeHours));
      const chimeLeadMs = 4600;
      const bongSpacingMs = 2150;
      for (let i = 0; i < count; i++) {
        const tid = setTimeout(() => {
          playSoundFile(bongKey, isSoft ? 0.9 : 1.0);
        }, chimeLeadMs + i * bongSpacingMs);
        scheduledTimeouts.push(tid);
      }
    }
  }

  function playChime(type = state.chimeType) {
    if (GRANDFATHER_STYLES.has(type)) {
      playGrandfatherChime(type, 1, 1);
      return;
    }
    stopActiveChimes();
    playSoundFile(SOUND_FILES[type] ? type : 'zen', 1.0);
  }

  function isQuietHour(hr24) {
    return state.quietHours && (hr24 >= 22 || hr24 < 7);
  }

  function triggerScheduledClockChime(hr24, min) {
    if (isQuietHour(hr24)) return;
    const isGrandfather = GRANDFATHER_STYLES.has(state.chimeType);
    const gfStyle = isGrandfather ? state.chimeType : 'westminster-soft';

    if (min === 0 && state.hourlyChime) {
      if (isGrandfather) {
        const strikes = state.hourStrikes ? (hr24 % 12 || 12) : 0;
        playGrandfatherChime(gfStyle, 4, strikes);
      } else {
        playChime(state.chimeType);
      }
    } else if (state.quarterChime && (min === 15 || min === 30 || min === 45)) {
      playGrandfatherChime(gfStyle, min / 15, 0);
    }
  }

  function triggerAlarmBanner(label) {
    els.alarmTitle.textContent = `${label} — Complete!`;
    els.alarmBanner.classList.remove('hidden');
    playChime();
    clearInterval(alarmInterval);
    const isLong = GRANDFATHER_STYLES.has(state.chimeType);
    alarmInterval = setInterval(() => playChime(), isLong ? 8500 : 4200);
  }

  function dismissAlarm() {
    els.alarmBanner.classList.add('hidden');
    clearInterval(alarmInterval);
    alarmInterval = null;
    stopActiveChimes();
    timers.forEach((t) => { if (t.done) t.done = false; });
    renderTimerList();
  }

  // ==================== CHRONOGRAPH SVG BUILDER ====================
  function buildChronoDial() {
    const NS = 'http://www.w3.org/2000/svg';
    els.chronoTicks.innerHTML = '';
    els.chronoNumerals.innerHTML = '';

    for (let i = 0; i < 60; i++) {
      const angle = (i * 6) * (Math.PI / 180);
      const isHour = i % 5 === 0;
      const rOuter = 182;
      const rInner = isHour ? 164 : 174;

      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', 210 + rInner * Math.sin(angle));
      line.setAttribute('y1', 210 - rInner * Math.cos(angle));
      line.setAttribute('x2', 210 + rOuter * Math.sin(angle));
      line.setAttribute('y2', 210 - rOuter * Math.cos(angle));
      line.setAttribute('stroke', isHour ? 'var(--text-primary)' : 'var(--text-muted)');
      line.setAttribute('stroke-width', isHour ? '3' : '1.2');
      line.setAttribute('stroke-linecap', 'round');
      els.chronoTicks.appendChild(line);
    }

    const nums = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    nums.forEach((n, idx) => {
      if (n === 3 || n === 6) return; // Keep clean for date aperture & subdial
      const angle = (idx * 30) * (Math.PI / 180);
      const r = 142;
      const text = document.createElementNS(NS, 'text');
      text.setAttribute('x', 210 + r * Math.sin(angle));
      text.setAttribute('y', 210 - r * Math.cos(angle) + 7);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'chrono-numeral');
      text.textContent = n;
      els.chronoNumerals.appendChild(text);
    });
  }

  // ==================== WORD MATRIX CLOCK ====================
  const WORD_GRID = [
    'ITLISASAMPM',
    'ACQUARTERDC',
    'TWENTYFIVEX',
    'HALFSTENFTO',
    'PASTERUNINE',
    'ONESIXTHREE',
    'FOURFIVETWO',
    'EIGHTELEVEN',
    'SEVENTWELVE',
    'TENSEOCLOCK'
  ];

  const WORD_MAP = {
    IT: [0, 0, 2], IS: [0, 3, 2],
    QUARTER: [1, 2, 7], TWENTY: [2, 0, 6], FIVE_M: [2, 6, 4],
    HALF: [3, 0, 4], TEN_M: [3, 5, 3], TO: [3, 9, 2],
    PAST: [4, 0, 4],
    NINE: [4, 7, 4], ONE: [5, 0, 3], SIX: [5, 3, 3], THREE: [5, 6, 5],
    FOUR: [6, 0, 4], FIVE: [6, 4, 4], TWO: [6, 8, 3],
    EIGHT: [7, 0, 5], ELEVEN: [7, 5, 6],
    SEVEN: [8, 0, 5], TWELVE: [8, 5, 6],
    TEN: [9, 0, 3], OCLOCK: [9, 5, 6]
  };

  let wmCells = [];
  function buildWordMatrix() {
    els.wordMatrix.innerHTML = '';
    wmCells = [];
    WORD_GRID.forEach((row) => {
      const rowArr = [];
      for (const ch of row) {
        const span = document.createElement('span');
        span.className = 'wm-cell';
        span.textContent = ch;
        els.wordMatrix.appendChild(span);
        rowArr.push(span);
      }
      wmCells.push(rowArr);
    });
  }

  function updateWordMatrix(now) {
    wmCells.forEach((row) => row.forEach((c) => c.classList.remove('lit')));
    const lit = ['IT', 'IS'];
    let h = now.getHours();
    const m = now.getMinutes();
    const rounded = Math.round(m / 5) * 5;

    if (rounded === 0 || rounded === 60) {
      if (rounded === 60) h += 1;
      lit.push('OCLOCK');
    } else if (rounded === 5) {
      lit.push('FIVE_M', 'PAST');
    } else if (rounded === 10) {
      lit.push('TEN_M', 'PAST');
    } else if (rounded === 15) {
      lit.push('QUARTER', 'PAST');
    } else if (rounded === 20) {
      lit.push('TWENTY', 'PAST');
    } else if (rounded === 25) {
      lit.push('TWENTY', 'FIVE_M', 'PAST');
    } else if (rounded === 30) {
      lit.push('HALF', 'PAST');
    } else if (rounded === 35) {
      lit.push('TWENTY', 'FIVE_M', 'TO'); h += 1;
    } else if (rounded === 40) {
      lit.push('TWENTY', 'TO'); h += 1;
    } else if (rounded === 45) {
      lit.push('QUARTER', 'TO'); h += 1;
    } else if (rounded === 50) {
      lit.push('TEN_M', 'TO'); h += 1;
    } else if (rounded === 55) {
      lit.push('FIVE_M', 'TO'); h += 1;
    }

    const hourWords = ['TWELVE', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN'];
    lit.push(hourWords[h % 12]);

    lit.forEach((key) => {
      const def = WORD_MAP[key];
      if (!def) return;
      const [r, c, len] = def;
      for (let i = 0; i < len; i++) {
        if (wmCells[r]?.[c + i]) wmCells[r][c + i].classList.add('lit');
      }
    });
  }

  // ==================== FLIP CLOCK HELPER ====================
  const lastFlipDigits = {};
  function setFlipDigit(key, val) {
    const card = els.flipCards[key];
    if (!card || lastFlipDigits[key] === val) return;
    lastFlipDigits[key] = val;
    card.querySelector('.flip-val').textContent = val;
    card.classList.remove('flipping');
    void card.offsetWidth;
    card.classList.add('flipping');
  }

  // ==================== WEATHER ENGINE (Open-Meteo, Privacy-First) ====================
  let weatherData = null;
  let weatherReqId = 0;
  let airReqId = 0;

  const WMO_CODES = {
    0: ['Clear Sky', '☀️'],
    1: ['Mainly Clear', '🌤️'],
    2: ['Partly Cloudy', '⛅'],
    3: ['Overcast', '☁️'],
    45: ['Foggy', '🌫️'],
    48: ['Rime Fog', '🌫️'],
    51: ['Light Drizzle', '🌦️'],
    53: ['Drizzle', '🌦️'],
    55: ['Heavy Drizzle', '🌧️'],
    61: ['Light Rain', '🌧️'],
    63: ['Rain', '🌧️'],
    65: ['Heavy Rain', '🌧️'],
    71: ['Light Snow', '🌨️'],
    73: ['Snow', '❄️'],
    75: ['Heavy Snow', '❄️'],
    80: ['Rain Showers', '🌦️'],
    81: ['Showers', '🌧️'],
    82: ['Heavy Showers', '⛈️'],
    95: ['Thunderstorm', '⛈️'],
    96: ['Storm + Hail', '⛈️'],
    99: ['Severe Storm', '⛈️']
  };

  function cToF(c) { return (c * 9 / 5) + 32; }

  function renderWeather() {
    els.btnTempUnit.textContent = `°${state.tempUnit}`;
    els.weatherCity.textContent = state.weatherLocation.name;

    if (!weatherData) {
      els.microTemp.textContent = `--°${state.tempUnit}`;
      updateDockSummary();
      return;
    }

    const isF = state.tempUnit === 'F';
    const temp = Math.round(isF ? cToF(weatherData.tempC) : weatherData.tempC);
    const feels = Math.round(isF ? cToF(weatherData.feelsC) : weatherData.feelsC);
    const wind = isF ? `${Math.round(weatherData.windKmh * 0.621371)} mph` : `${Math.round(weatherData.windKmh)} km/h`;
    const [desc, icon] = WMO_CODES[weatherData.code] || ['Clear', '🌤️'];

    els.weatherIcon.textContent = icon;
    els.weatherTemp.textContent = `${temp}°`;
    els.weatherDesc.textContent = desc;
    els.weatherDetails.textContent = `Feels ${feels}° · Wind ${wind}`;
    els.microTemp.textContent = `${icon} ${temp}°${state.tempUnit}`;

    if (weatherData.sunrise && weatherData.sunset) {
      els.dockSolar.textContent = `${weatherData.sunrise} / ${weatherData.sunset}`;
    }
    updateDockSummary();
  }

  function updateDockSummary() {
    if (!els.dockSummary) return;
    const parts = [];
    if (weatherData) {
      const isF = state.tempUnit === 'F';
      const temp = Math.round(isF ? cToF(weatherData.tempC) : weatherData.tempC);
      const [, icon] = WMO_CODES[weatherData.code] || ['Clear', '🌤️'];
      parts.push(`${icon} ${temp}°${state.tempUnit}`);
    } else {
      parts.push(`⛅ --°${state.tempUnit}`);
    }
    const dateTxt = els.dockDate?.textContent;
    if (dateTxt) parts.push(dateTxt);
    const moonTxt = els.dockMoonName?.textContent;
    if (moonTxt && moonTxt !== '--') parts.push(`🌙 ${moonTxt}`);
    const seasonTxt = els.dockSeason?.textContent;
    if (seasonTxt && seasonTxt !== '--') parts.push(seasonTxt.split(' (')[0]);
    els.dockSummary.textContent = parts.join('  ·  ') || 'Info';
  }

  async function fetchWeather() {
    const reqId = ++weatherReqId;
    const { lat, lon } = state.weatherLocation;
    renderWeather();
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,cloud_cover&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      if (reqId !== weatherReqId) return;
      const cur = data.current;
      const fmtSun = (iso) => iso ? iso.split('T')[1].slice(0, 5) : '--:--';
      weatherData = {
        tempC: cur.temperature_2m,
        feelsC: cur.apparent_temperature,
        code: cur.weather_code,
        windKmh: cur.wind_speed_10m,
        cloudCover: cur.cloud_cover ?? null,
        sunrise: fmtSun(data.daily?.sunrise?.[0]),
        sunset: fmtSun(data.daily?.sunset?.[0])
      };
      renderWeather();
      if (state.mode === 'sky') renderNightSky();
    } catch {
      if (reqId !== weatherReqId) return;
      els.weatherDesc.textContent = 'Offline / Retry later';
    }
    if (reqId === weatherReqId) fetchAirAndAllergy();
  }

  // ==================== ALLERGY / POLLEN, AQI & UV ENGINE ====================
  async function fetchAirAndAllergy() {
    const reqId = ++airReqId;
    const { lat, lon } = state.weatherLocation;
    try {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,uv_index,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('AQI fetch failed');
      const data = await res.json();
      if (reqId !== airReqId) return;
      const cur = data.current || {};

      const pollens = [
        ['Grass', cur.grass_pollen],
        ['Ragweed', cur.ragweed_pollen],
        ['Birch', cur.birch_pollen],
        ['Alder', cur.alder_pollen],
        ['Mugwort', cur.mugwort_pollen],
        ['Olive', cur.olive_pollen]
      ].filter(([, v]) => typeof v === 'number' && v >= 0);

      let maxPollen = 0;
      let topName = 'None';
      pollens.forEach(([name, val]) => {
        if (val > maxPollen) {
          maxPollen = val;
          topName = name;
        }
      });

      let level = 'Low';
      let pillCls = 'allergy-low';
      if (maxPollen >= 80) { level = 'High'; pillCls = 'allergy-high'; }
      else if (maxPollen >= 20) { level = 'Moderate'; pillCls = 'allergy-mod'; }

      const aqi = cur.us_aqi != null ? Math.round(cur.us_aqi) : '--';
      const uv = cur.uv_index != null ? Number(cur.uv_index).toFixed(1) : '--';
      const aqiLabel = aqi === '--' ? '' : aqi <= 50 ? 'Good' : aqi <= 100 ? 'Fair' : 'Poor';

      els.dockAllergy.innerHTML = `${maxPollen > 0 ? topName : 'Pollen'} <span class="allergy-pill ${pillCls}">${level}</span>`;
      els.dockAllergySub.textContent = `AQI ${aqi}${aqiLabel ? ` (${aqiLabel})` : ''} · UV ${uv}`;
    } catch {
      els.dockAllergy.textContent = 'Unavailable';
      els.dockAllergySub.textContent = 'Air quality offline';
    }
  }

  // ==================== LUNAR CYCLE ENGINE (100% Local Astronomy) ====================
  function renderLunarCycle(now) {
    const SYNODIC = 29.53058867;
    const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);
    const daysSince = (now.getTime() - REF_NEW_MOON) / 86400000;
    const age = ((daysSince % SYNODIC) + SYNODIC) % SYNODIC;
    const phase = age / SYNODIC; // 0 = New, 0.5 = Full
    const illum = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);

    let name = 'New Moon';
    if (phase < 0.03 || phase >= 0.97) name = 'New Moon';
    else if (phase < 0.22) name = 'Waxing Crescent';
    else if (phase < 0.28) name = 'First Quarter';
    else if (phase < 0.47) name = 'Waxing Gibbous';
    else if (phase < 0.53) name = 'Full Moon';
    else if (phase < 0.72) name = 'Waning Gibbous';
    else if (phase < 0.78) name = 'Last Quarter';
    else name = 'Waning Crescent';

    const daysToFull = ((SYNODIC * 0.5 - age) + SYNODIC) % SYNODIC;
    const nextEvent = daysToFull < 1
      ? 'Full Moon tonight!'
      : `Full in ${Math.round(daysToFull)}d`;

    els.dockMoonName.textContent = name;
    els.dockMoonSub.textContent = `${illum}% lit · ${nextEvent}`;

    // Draw accurate geometric SVG Moon disc
    const r = 15;
    const cx = 18;
    const cy = 18;
    const waxing = phase <= 0.5;
    const k = Math.cos(phase * 2 * Math.PI); // 1 (new) -> 0 (quarter) -> -1 (full)
    const rx = Math.abs(k) * r;
    const sweepOuter = waxing ? 1 : 0;
    const sweepInner = (waxing ? k > 0 : k < 0) ? 0 : 1;

    let litPath = '';
    if (illum <= 1) {
      litPath = '';
    } else if (illum >= 99) {
      litPath = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--lume)" />`;
    } else {
      litPath = `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z" fill="var(--lume)" />`;
    }

    els.moonSvg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--dial-edge)" stroke="var(--dial-ring)" stroke-width="1.2" />
      ${litPath}
    `;
  }

  // ==================== SEASONS ENGINE (Hemisphere-Aware) ====================
  function renderSeason(now) {
    const year = now.getFullYear();
    const isSouth = (state.weatherLocation?.lat ?? 40) < 0;

    // Approximate astronomical solstices & equinoxes
    const events = [
      { date: new Date(year - 1, 11, 21), north: 'Winter', south: 'Summer', iconN: '❄️', iconS: '☀️', labelN: 'Winter Solstice', labelS: 'Summer Solstice' },
      { date: new Date(year, 2, 20), north: 'Spring', south: 'Autumn', iconN: '🌸', iconS: '🍂', labelN: 'Spring Equinox', labelS: 'Autumn Equinox' },
      { date: new Date(year, 5, 21), north: 'Summer', south: 'Winter', iconN: '☀️', iconS: '❄️', labelN: 'Summer Solstice', labelS: 'Winter Solstice' },
      { date: new Date(year, 8, 22), north: 'Autumn', south: 'Spring', iconN: '🍂', iconS: '🌸', labelN: 'Autumn Equinox', labelS: 'Spring Equinox' },
      { date: new Date(year, 11, 21), north: 'Winter', south: 'Summer', iconN: '❄️', iconS: '☀️', labelN: 'Winter Solstice', labelS: 'Summer Solstice' },
      { date: new Date(year + 1, 2, 20), north: 'Spring', south: 'Autumn', iconN: '🌸', iconS: '🍂', labelN: 'Spring Equinox', labelS: 'Autumn Equinox' }
    ];

    let curIdx = 0;
    for (let i = 0; i < events.length - 1; i++) {
      if (now >= events[i].date && now < events[i + 1].date) {
        curIdx = i;
        break;
      }
    }

    const curEv = events[curIdx];
    const nextEv = events[curIdx + 1];
    const total = nextEv.date - curEv.date;
    const elapsed = now - curEv.date;
    const pct = Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
    const daysLeft = Math.max(1, Math.ceil((nextEv.date - now) / 86400000));

    const seasonName = isSouth ? curEv.south : curEv.north;
    const icon = isSouth ? curEv.iconS : curEv.iconN;
    const nextLabel = isSouth ? nextEv.labelS : nextEv.labelN;

    els.dockSeason.textContent = `${icon} ${seasonName} (${pct}%)`;
    els.seasonBarFill.style.width = `${pct}%`;
    els.dockSeasonSub.textContent = `${nextLabel} in ${daysLeft}d`;
    updateDockSummary();
  }

  async function searchAndSetCity(query) {
    if (!query.trim()) return;
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
      const data = await res.json();
      if (!data.results?.length) {
        showToast(`City "${query}" not found`);
        return;
      }
      const r = data.results[0];
      state.weatherLocation = {
        name: r.admin1 ? `${r.name}, ${r.admin1}` : r.name,
        lat: r.latitude,
        lon: r.longitude,
        auto: false
      };
      saveState();
      await fetchWeather();
      showToast(`Weather set to ${state.weatherLocation.name}`);
    } catch {
      showToast('Could not reach geocoding service');
    }
  }

  function tryInitialGeolocation() {
    if (!state.weatherLocation.auto || !navigator.geolocation) {
      fetchWeather();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!state.weatherLocation.auto) return;
        state.weatherLocation.lat = pos.coords.latitude;
        state.weatherLocation.lon = pos.coords.longitude;
        state.weatherLocation.name = 'Local';
        saveState();
        fetchWeather();
      },
      () => {
        if (state.weatherLocation.auto) fetchWeather();
      },
      { timeout: 3500 }
    );
  }

  // ==================== MULTI-TIMER ENGINE ====================
  let timers = [
    { id: 1, name: 'Pomodoro Focus', totalMs: 25 * 60000, remainingMs: 25 * 60000, running: false, endAt: 0, done: false }
  ];
  let selectedTimerId = 1;
  let nextTimerId = 2;

  function formatDuration(ms) {
    const clamped = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(clamped / 3600);
    const m = Math.floor((clamped % 3600) / 60);
    const s = clamped % 60;
    return h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
  }

  function addTimer(name, seconds, autoStart = true) {
    if (seconds <= 0) return;
    const totalMs = seconds * 1000;
    const t = {
      id: nextTimerId++,
      name: name || `Timer ${nextTimerId - 1}`,
      totalMs,
      remainingMs: totalMs,
      running: autoStart,
      endAt: autoStart ? Date.now() + totalMs : 0,
      done: false
    };
    timers.unshift(t);
    selectedTimerId = t.id;
    renderTimerList();
    updateHeroTimer();
  }

  function toggleTimer(id) {
    const t = timers.find((x) => x.id === id);
    if (!t) return;
    ensureAudio();
    if (t.done) {
      t.remainingMs = t.totalMs;
      t.done = false;
    }
    if (t.running) {
      t.remainingMs = Math.max(0, t.endAt - Date.now());
      t.running = false;
    } else {
      t.endAt = Date.now() + t.remainingMs;
      t.running = true;
    }
    renderTimerList();
    updateHeroTimer();
  }

  function resetTimer(id) {
    const t = timers.find((x) => x.id === id);
    if (!t) return;
    t.running = false;
    t.done = false;
    t.remainingMs = t.totalMs;
    renderTimerList();
    updateHeroTimer();
  }

  function deleteTimer(id) {
    timers = timers.filter((x) => x.id !== id);
    if (selectedTimerId === id) selectedTimerId = timers[0]?.id ?? null;
    renderTimerList();
    updateHeroTimer();
  }

  function tickTimers() {
    const now = Date.now();
    let activeCount = 0;
    timers.forEach((t) => {
      if (t.running) {
        activeCount++;
        t.remainingMs = Math.max(0, t.endAt - now);
        if (t.remainingMs <= 0) {
          t.running = false;
          t.done = true;
          triggerAlarmBanner(t.name);
        }
      }
    });

    if (activeCount > 0) {
      els.timerBadge.textContent = activeCount;
      els.timerBadge.classList.remove('hidden');
    } else {
      els.timerBadge.classList.add('hidden');
    }

    updateHeroTimer();
    // Lightweight text update in list
    timers.forEach((t) => {
      const el = document.querySelector(`[data-timer-time="${t.id}"]`);
      if (el) el.textContent = formatDuration(t.remainingMs);
    });
  }

  function updateHeroTimer() {
    const t = timers.find((x) => x.id === selectedTimerId) || timers[0];
    if (!t) {
      els.heroTimerName.textContent = 'No Timer';
      els.heroTimerTime.textContent = '00:00';
      els.heroTimerArc.style.strokeDashoffset = '779.11';
      els.btnHeroToggle.textContent = 'Start';
      return;
    }
    selectedTimerId = t.id;
    els.heroTimerName.textContent = t.name;
    els.heroTimerTime.textContent = formatDuration(t.remainingMs);
    els.btnHeroToggle.textContent = t.running ? 'Pause' : 'Start';
    const pct = t.totalMs > 0 ? t.remainingMs / t.totalMs : 0;
    const circ = 779.11;
    els.heroTimerArc.style.strokeDashoffset = String(circ * (1 - pct));
  }

  function renderTimerList() {
    if (!timers.length) {
      els.timerList.innerHTML = '<div class="empty-state">Pick a preset or create a custom timer above.</div>';
      return;
    }
    els.timerList.innerHTML = timers.map((t) => `
      <div class="timer-item ${t.id === selectedTimerId ? 'selected' : ''} ${t.done ? 'done' : ''}" data-select-timer="${t.id}">
        <div class="timer-item-info">
          <span class="timer-item-name">${t.name}</span>
          <span class="timer-item-sub">${t.running ? 'Running' : t.done ? 'Finished!' : 'Paused'}</span>
        </div>
        <div class="timer-item-time" data-timer-time="${t.id}">${formatDuration(t.remainingMs)}</div>
        <div class="timer-item-btns">
          <button class="icon-btn" data-toggle-timer="${t.id}" title="${t.running ? 'Pause' : 'Start'}">
            ${t.running ? '⏸' : '▶'}
          </button>
          <button class="icon-btn" data-del-timer="${t.id}" title="Delete">✕</button>
        </div>
      </div>
    `).join('');
  }

  // ==================== STOPWATCH ENGINE ====================
  let swRunning = false;
  let swStartPerf = 0;
  let swAccumMs = 0;
  let swLaps = [];

  function getSwMs() {
    return swRunning ? swAccumMs + (performance.now() - swStartPerf) : swAccumMs;
  }

  function formatSw(ms) {
    const totalCs = Math.floor(ms / 10);
    const cs = totalCs % 100;
    const totalSec = Math.floor(totalCs / 100);
    const s = totalSec % 60;
    const m = Math.floor(totalSec / 60) % 60;
    const h = Math.floor(totalSec / 3600);
    const main = h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
    return { main, cs: pad2(cs) };
  }

  function updateStopwatchDisplay() {
    const { main, cs } = formatSw(getSwMs());
    els.swDisplay.innerHTML = `${main}<span class="sw-ms">.${cs}</span>`;
  }

  function renderLaps() {
    if (!swLaps.length) {
      els.lapList.innerHTML = '<div class="empty-state">Press Start and tap Lap to record splits.</div>';
      return;
    }
    const splits = swLaps.map((l) => l.split);
    const minSplit = swLaps.length > 1 ? Math.min(...splits) : -1;
    const maxSplit = swLaps.length > 1 ? Math.max(...splits) : -1;

    els.lapList.innerHTML = swLaps.slice().reverse().map((l) => {
      const cls = l.split === minSplit ? 'fastest' : l.split === maxSplit ? 'slowest' : '';
      const fSplit = formatSw(l.split);
      const fTotal = formatSw(l.total);
      return `
        <div class="lap-row ${cls}">
          <span>#${pad2(l.num)}</span>
          <span>+${fSplit.main}.${fSplit.cs}</span>
          <span style="text-align:right">${fTotal.main}.${fTotal.cs}</span>
        </div>
      `;
    }).join('');
  }

  // ==================== WORLD CLOCK + TIME SCRUBBER ====================
  let worldOffsetMin = 0;

  function populateWorldCitySelect() {
    els.worldCitySelect.innerHTML = CITY_CATALOG.map((c) =>
      `<option value="${c.tz}|${c.name}">${c.name} (${c.tz.split('/')[0]})</option>`
    ).join('');
  }

  // ==================== WORLD MAP & FOLLOW-THE-SUN TERMINATOR ====================
  function buildWorldMapGrid() {
    if (!els.mapGrid) return;
    const NS = 'http://www.w3.org/2000/svg';
    els.mapGrid.innerHTML = '';
    // Lat lines (-60, -30, 0, 30, 60)
    [-60, -30, 0, 30, 60].forEach((lat) => {
      const y = ((90 - lat) / 180) * 320;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', '0');
      line.setAttribute('x2', '720');
      line.setAttribute('y1', y);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', lat === 0 ? 'var(--accent)' : 'var(--dial-ring)');
      line.setAttribute('stroke-width', lat === 0 ? '1' : '0.6');
      els.mapGrid.appendChild(line);
    });
    // Lon lines every 30 deg
    for (let lon = -150; lon <= 150; lon += 30) {
      const x = ((lon + 180) / 360) * 720;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', x);
      line.setAttribute('x2', x);
      line.setAttribute('y1', '0');
      line.setAttribute('y2', '320');
      line.setAttribute('stroke', 'var(--dial-ring)');
      line.setAttribute('stroke-width', '0.6');
      els.mapGrid.appendChild(line);
    }
  }

  function renderWorldMap(now) {
    if (!els.nightTerminator) return;
    const W = 720;
    const H = 320;
    const RAD = Math.PI / 180;

    // Solar declination (deg) & subsolar longitude (deg)
    const doy = getDayOfYear(now);
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    const declDeg = -23.44 * Math.cos((2 * Math.PI / 365) * (doy + 10));
    const declRad = declDeg * RAD;
    let subLon = (12 - utcHours) * 15;
    if (subLon > 180) subLon -= 360;
    if (subLon < -180) subLon += 360;

    const lonToX = (lon) => ((lon + 180) / 360) * W;
    const latToY = (lat) => ((90 - lat) / 180) * H;

    // Subsolar Sun marker
    const sunX = lonToX(subLon);
    const sunY = latToY(declDeg);
    els.mapSunGlow.setAttribute('cx', sunX.toFixed(1));
    els.mapSunGlow.setAttribute('cy', sunY.toFixed(1));
    els.mapSunCore.setAttribute('cx', sunX.toFixed(1));
    els.mapSunCore.setAttribute('cy', sunY.toFixed(1));

    const latStr = `${Math.abs(declDeg).toFixed(1)}°${declDeg >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(subLon).toFixed(1)}°${subLon >= 0 ? 'E' : 'W'}`;
    els.subsolarCoords.textContent = `${latStr}, ${lonStr}`;

    // Follow-the-Sun solar declination path across the globe
    els.sunArcPath.setAttribute('d', `M 0 ${sunY.toFixed(1)} L ${W} ${sunY.toFixed(1)}`);

    // Real astronomical terminator curve: tan(lat) = -cos(lon - subLon) / tan(decl)
    const tanDecl = Math.tan(Math.abs(declRad) < 0.005 ? (declRad >= 0 ? 0.005 : -0.005) : declRad);
    const pts = [];
    for (let x = 0; x <= W; x += 6) {
      const lon = (x / W) * 360 - 180;
      const latRad = Math.atan(-Math.cos((lon - subLon) * RAD) / tanDecl);
      const latDeg = latRad / RAD;
      pts.push([x, latToY(latDeg)]);
    }

    const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    els.terminatorLine.setAttribute('d', lineD);

    // Night hemisphere sits toward South Pole when decl > 0 (Northern summer), North Pole when decl < 0
    const nightY = declDeg >= 0 ? H : 0;
    const polyD = `${lineD} L ${W} ${nightY} L 0 ${nightY} Z`;
    els.nightTerminator.setAttribute('d', polyD);

    // Plot World Clock City Pins with strict bounding-box anti-overlap & leader lines
    const NS = 'http://www.w3.org/2000/svg';
    els.mapCityPins.innerHTML = '';

    const pinItems = [];
    state.worldCities.forEach((city) => {
      const cat = CITY_CATALOG.find((c) => c.name === city.name || c.tz === city.tz);
      if (!cat) return;
      const cx = lonToX(cat.lon);
      const cy = latToY(cat.lat);
      const sinAlt = Math.sin(cat.lat * RAD) * Math.sin(declRad) +
        Math.cos(cat.lat * RAD) * Math.cos(declRad) * Math.cos((cat.lon - subLon) * RAD);
      pinItems.push({ name: city.name, cx, cy, isDay: sinAlt > 0 });
    });

    // Reserve every pin dot box first so no label can ever cover another city's dot
    const occupied = pinItems.map((p) => ({
      x1: p.cx - 8, y1: p.cy - 8, x2: p.cx + 8, y2: p.cy + 8
    }));

    const boxesOverlap = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

    // Draw all dots first, then place non-overlapping labels
    const labelGroup = document.createElementNS(NS, 'g');
    pinItems.forEach((p) => {
      const halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('cx', p.cx.toFixed(1));
      halo.setAttribute('cy', p.cy.toFixed(1));
      halo.setAttribute('r', '7');
      halo.setAttribute('fill', p.isDay ? 'var(--accent)' : 'var(--accent-2)');
      halo.setAttribute('opacity', '0.28');

      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', p.cx.toFixed(1));
      dot.setAttribute('cy', p.cy.toFixed(1));
      dot.setAttribute('r', '3.5');
      dot.setAttribute('fill', p.isDay ? '#fde047' : '#38bdf8');
      dot.setAttribute('stroke', '#090b10');
      dot.setAttribute('stroke-width', '1');

      els.mapCityPins.appendChild(halo);
      els.mapCityPins.appendChild(dot);

      const estW = p.name.length * 5.8 + 8;
      const estH = 13;

      // 16 candidate slots: 8 close slots + 8 outer slots (with leader line)
      const candidates = [
        { dx: 8, dy: 3, anchor: 'start', leader: false },
        { dx: -8, dy: 3, anchor: 'end', leader: false },
        { dx: 0, dy: -10, anchor: 'middle', leader: false },
        { dx: 0, dy: 16, anchor: 'middle', leader: false },
        { dx: 10, dy: -9, anchor: 'start', leader: false },
        { dx: -10, dy: -9, anchor: 'end', leader: false },
        { dx: 10, dy: 15, anchor: 'start', leader: false },
        { dx: -10, dy: 15, anchor: 'end', leader: false },
        // Outer leader-line ring for crowded clusters
        { dx: 24, dy: -16, anchor: 'start', leader: true },
        { dx: -24, dy: -16, anchor: 'end', leader: true },
        { dx: 24, dy: 22, anchor: 'start', leader: true },
        { dx: -24, dy: 22, anchor: 'end', leader: true },
        { dx: 0, dy: -24, anchor: 'middle', leader: true },
        { dx: 0, dy: 29, anchor: 'middle', leader: true },
        { dx: 36, dy: 3, anchor: 'start', leader: true },
        { dx: -36, dy: 3, anchor: 'end', leader: true }
      ];

      let chosen = null;
      for (const c of candidates) {
        const lx = p.cx + c.dx;
        const ly = p.cy + c.dy;
        const x1 = c.anchor === 'start' ? lx : c.anchor === 'end' ? lx - estW : lx - estW / 2;
        const box = { x1: x1 - 2, y1: ly - estH + 2, x2: x1 + estW + 2, y2: ly + 3 };
        if (box.x1 < 4 || box.x2 > W - 4 || box.y1 < 4 || box.y2 > H - 4) continue;
        if (!occupied.some((o) => boxesOverlap(box, o))) {
          chosen = { lx, ly, anchor: c.anchor, leader: c.leader, box };
          break;
        }
      }

      if (!chosen) {
        // Fallback: stack below without clipping
        const lx = Math.max(estW / 2 + 4, Math.min(W - estW / 2 - 4, p.cx));
        const ly = Math.min(H - 6, p.cy + 18);
        chosen = { lx, ly, anchor: 'middle', leader: true, box: { x1: lx - estW / 2, y1: ly - estH, x2: lx + estW / 2, y2: ly } };
      }

      occupied.push(chosen.box);

      if (chosen.leader) {
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', p.cx.toFixed(1));
        line.setAttribute('y1', p.cy.toFixed(1));
        line.setAttribute('x2', chosen.lx.toFixed(1));
        line.setAttribute('y2', (chosen.ly - 3).toFixed(1));
        line.setAttribute('class', 'map-leader-line');
        labelGroup.appendChild(line);
      }

      const lbl = document.createElementNS(NS, 'text');
      lbl.setAttribute('x', chosen.lx.toFixed(1));
      lbl.setAttribute('y', chosen.ly.toFixed(1));
      lbl.setAttribute('text-anchor', chosen.anchor);
      lbl.setAttribute('class', 'map-pin-label');
      lbl.textContent = p.name;
      labelGroup.appendChild(lbl);
    });
    els.mapCityPins.appendChild(labelGroup);
  }

  // ==================== NIGHT SKY PLANISPHERE ENGINE (Location-Based Astronomy) ====================
  let skyOffsetMin = 0;

  // Real J2000 Bright Star Catalog: [id, name, raHours, decDeg, mag, color]
  const STAR_CATALOG = [
    // Orion
    ['betelgeuse', 'Betelgeuse', 5.92, 7.41, 0.5, '#ffb07c'],
    ['rigel', 'Rigel', 5.24, -8.20, 0.1, '#bcd8ff'],
    ['bellatrix', 'Bellatrix', 5.42, 6.35, 1.6, '#cfe2ff'],
    ['saiph', 'Saiph', 5.80, -9.67, 2.1, '#d2e4ff'],
    ['alnitak', '', 5.68, -1.94, 1.7, '#cfe2ff'],
    ['alnilam', '', 5.60, -1.20, 1.7, '#d5e6ff'],
    ['mintaka', '', 5.53, -0.30, 2.2, '#d5e6ff'],
    // Canis Major
    ['sirius', 'Sirius', 6.75, -16.72, -1.46, '#e3efff'],
    ['adhara', '', 6.98, -28.97, 1.5, '#cfe2ff'],
    ['wezen', '', 7.14, -26.39, 1.8, '#fff4d6'],
    ['mirzam', '', 6.38, -17.96, 2.0, '#cfe2ff'],
    // Ursa Major (Big Dipper)
    ['dubhe', 'Dubhe', 11.06, 61.75, 1.8, '#ffdca8'],
    ['merak', '', 11.03, 56.38, 2.3, '#e8f1ff'],
    ['phecda', '', 11.90, 53.69, 2.4, '#e8f1ff'],
    ['megrez', '', 12.26, 57.03, 3.3, '#e8f1ff'],
    ['alioth', 'Alioth', 12.90, 55.96, 1.8, '#e8f1ff'],
    ['mizar', '', 13.40, 54.93, 2.2, '#e8f1ff'],
    ['alkaid', '', 13.79, 49.31, 1.9, '#cfe2ff'],
    // Ursa Minor (Polaris)
    ['polaris', 'Polaris', 2.53, 89.26, 2.0, '#fff4d2'],
    ['kochab', '', 14.85, 74.16, 2.1, '#ffd09c'],
    // Cassiopeia
    ['caph', '', 0.15, 59.15, 2.3, '#fff3d6'],
    ['schedar', 'Schedar', 0.68, 56.54, 2.2, '#ffd6a1'],
    ['gamma_cas', '', 0.95, 60.72, 2.2, '#cfe2ff'],
    ['ruchbah', '', 1.43, 60.24, 2.7, '#e4eeff'],
    ['segin', '', 1.91, 63.67, 3.3, '#cfe2ff'],
    // Taurus
    ['aldebaran', 'Aldebaran', 4.60, 16.51, 0.85, '#ffba82'],
    ['elnath', '', 5.44, 28.61, 1.65, '#d5e6ff'],
    ['pleiades', 'Pleiades', 3.79, 24.12, 1.6, '#b8d7ff'],
    // Gemini
    ['castor', 'Castor', 7.58, 31.89, 1.6, '#e6f0ff'],
    ['pollux', 'Pollux', 7.76, 28.03, 1.1, '#ffd8a6'],
    ['alhena', '', 6.63, 16.40, 1.9, '#eaf2ff'],
    // Auriga
    ['capella', 'Capella', 5.28, 46.00, 0.08, '#ffebb8'],
    ['menkalinan', '', 5.99, 44.95, 1.9, '#e6f0ff'],
    // Canis Minor
    ['procyon', 'Procyon', 7.66, 5.22, 0.34, '#fff6dc'],
    // Leo
    ['regulus', 'Regulus', 10.14, 11.97, 1.35, '#cfe2ff'],
    ['denebola', '', 11.82, 14.57, 2.1, '#e6f0ff'],
    ['algieba', '', 10.33, 19.84, 2.0, '#ffdfa8'],
    ['zosma', '', 11.24, 20.52, 2.6, '#e8f1ff'],
    // Boötes
    ['arcturus', 'Arcturus', 14.26, 19.18, -0.05, '#ffbe7b'],
    ['izar', '', 14.75, 27.07, 2.4, '#ffd7a1'],
    // Virgo
    ['spica', 'Spica', 13.42, -11.16, 0.98, '#c4ddff'],
    // Cygnus
    ['deneb', 'Deneb', 20.69, 45.28, 1.25, '#e6f0ff'],
    ['sadr', '', 20.37, 40.26, 2.2, '#fff1cf'],
    ['gienah_cyg', '', 20.77, 33.97, 2.5, '#ffdba6'],
    ['delta_cyg', '', 19.75, 45.13, 2.9, '#dcebff'],
    ['albireo', '', 19.51, 27.96, 3.1, '#ffcf8f'],
    // Lyra & Aquila (Summer Triangle)
    ['vega', 'Vega', 18.62, 38.78, 0.03, '#d6e8ff'],
    ['altair', 'Altair', 19.85, 8.87, 0.77, '#eef5ff'],
    // Scorpius
    ['antares', 'Antares', 16.49, -26.43, 1.06, '#ff8e66'],
    ['shaula', '', 17.56, -37.10, 1.6, '#c7dfff'],
    ['sargas', '', 17.62, -43.00, 1.9, '#fff0c8'],
    ['dschubba', '', 16.01, -22.62, 2.3, '#cfe2ff'],
    // Pegasus
    ['markab', '', 23.08, 15.21, 2.5, '#dcebff'],
    ['scheat', '', 23.06, 28.08, 2.4, '#ffbe82'],
    ['algenib', '', 0.22, 15.18, 2.8, '#cfe2ff'],
    ['alpheratz', 'Alpheratz', 0.14, 29.09, 2.1, '#d6e8ff'],
    // Piscis Austrinus
    ['fomalhaut', 'Fomalhaut', 22.96, -29.62, 1.16, '#e6f0ff'],
    // Southern Hemisphere Icons (Crux, Centaurus, Carina, Eridanus)
    ['acrux', 'Acrux', 12.44, -63.10, 0.77, '#c4ddff'],
    ['mimosa', '', 12.80, -59.69, 1.25, '#c4ddff'],
    ['gacrux', '', 12.52, -57.11, 1.6, '#ffab78'],
    ['imai', '', 12.25, -58.75, 2.8, '#cfe2ff'],
    ['alpha_cen', 'Alpha Cen', 14.66, -60.83, -0.01, '#fff0c2'],
    ['hadar', '', 14.06, -60.37, 0.61, '#c4ddff'],
    ['canopus', 'Canopus', 6.40, -52.70, -0.72, '#fff7e0'],
    ['achernar', 'Achernar', 1.63, -57.24, 0.46, '#c7dfff']
  ];

  const CONSTELLATIONS = [
    { name: 'Orion', lines: [['betelgeuse', 'bellatrix'], ['bellatrix', 'mintaka'], ['mintaka', 'alnilam'], ['alnilam', 'alnitak'], ['alnitak', 'betelgeuse'], ['mintaka', 'rigel'], ['alnitak', 'saiph'], ['rigel', 'saiph']] },
    { name: 'Ursa Major', lines: [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']] },
    { name: 'Cassiopeia', lines: [['caph', 'schedar'], ['schedar', 'gamma_cas'], ['gamma_cas', 'ruchbah'], ['ruchbah', 'segin']] },
    { name: 'Canis Major', lines: [['mirzam', 'sirius'], ['sirius', 'wezen'], ['wezen', 'adhara']] },
    { name: 'Cygnus', lines: [['deneb', 'sadr'], ['sadr', 'albireo'], ['delta_cyg', 'sadr'], ['sadr', 'gienah_cyg']] },
    { name: 'Gemini', lines: [['castor', 'pollux'], ['pollux', 'alhena']] },
    { name: 'Taurus', lines: [['pleiades', 'aldebaran'], ['aldebaran', 'elnath']] },
    { name: 'Leo', lines: [['regulus', 'algieba'], ['algieba', 'zosma'], ['zosma', 'denebola'], ['regulus', 'denebola']] },
    { name: 'Scorpius', lines: [['dschubba', 'antares'], ['antares', 'sargas'], ['sargas', 'shaula']] },
    { name: 'Pegasus', lines: [['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'], ['algenib', 'markab']] },
    { name: 'Auriga', lines: [['capella', 'menkalinan'], ['menkalinan', 'elnath']] },
    { name: 'Crux', lines: [['acrux', 'gacrux'], ['mimosa', 'imai']] },
    { name: 'Centaurus', lines: [['alpha_cen', 'hadar']] },
    { name: 'Summer Triangle', lines: [['vega', 'deneb'], ['deneb', 'altair'], ['altair', 'vega']] }
  ];

  // Deterministic faint background starfield (in RA/Dec)
  const BG_STARS = Array.from({ length: 140 }, (_, i) => {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
    const ra = ((s1 - Math.floor(s1)) * 24);
    const dec = (Math.asin(2 * (s2 - Math.floor(s2)) - 1)) * (180 / Math.PI);
    const r = 0.6 + ((i * 7) % 10) * 0.08;
    return { ra, dec, r };
  });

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

  function renderNightSky() {
    const canvas = els.skyCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = canvas.width;
    const cx = S / 2;
    const cy = S / 2;
    const R = S * 0.44;

    const now = new Date(Date.now() + skyOffsetMin * 60000);
    const lat = state.weatherLocation?.lat ?? 40.7128;
    const lon = state.weatherLocation?.lon ?? -74.0060;
    const lst = computeLSTHours(now, lon);

    const sunPos = approxSunRaDec(now);
    const sunHz = raDecToAltAz(sunPos.ra, sunPos.dec, lat, lst);
    const moonPos = approxMoonRaDec(now);
    const moonHz = raDecToAltAz(moonPos.ra, moonPos.dec, lat, lst);

    // Project (alt, az) onto sky dome (North up, East LEFT as looking up at sky)
    const project = (altDeg, azDeg) => {
      const r = R * ((90 - altDeg) / 90);
      const rad = azDeg * (Math.PI / 180);
      return {
        x: cx - r * Math.sin(rad),
        y: cy - r * Math.cos(rad)
      };
    };

    ctx.clearRect(0, 0, S, S);

    // Sky dome background gradient based on Sun altitude (Day / Twilight / Night)
    const skyGrad = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
    if (sunHz.altDeg > 6) {
      skyGrad.addColorStop(0, '#0f2847');
      skyGrad.addColorStop(1, '#1d4d7c');
    } else if (sunHz.altDeg > -12) {
      skyGrad.addColorStop(0, '#0b152b');
      skyGrad.addColorStop(0.7, '#162544');
      skyGrad.addColorStop(1, '#3b2c40');
    } else {
      skyGrad.addColorStop(0, '#040814');
      skyGrad.addColorStop(0.75, '#070e20');
      skyGrad.addColorStop(1, '#0e1930');
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = skyGrad;
    ctx.fill();
    ctx.clip();

    // Altitude guide circles (30 deg, 60 deg) & cardinal crosshairs
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    [30, 60].forEach((alt) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * ((90 - alt) / 90), 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // Faint background stars
    const starAlpha = sunHz.altDeg > 6 ? 0.25 : sunHz.altDeg > -6 ? 0.55 : 0.85;
    BG_STARS.forEach((bs) => {
      const hz = raDecToAltAz(bs.ra, bs.dec, lat, lst);
      if (hz.altDeg <= 1) return;
      const pt = project(hz.altDeg, hz.azDeg);
      ctx.fillStyle = `rgba(226, 232, 240, ${(starAlpha * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, bs.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Compute visible catalog stars
    const starMap = new Map();
    STAR_CATALOG.forEach(([id, name, ra, dec, mag, color]) => {
      const hz = raDecToAltAz(ra, dec, lat, lst);
      if (hz.altDeg > 0) {
        const pt = project(hz.altDeg, hz.azDeg);
        starMap.set(id, { id, name, mag, color, ...pt, altDeg: hz.altDeg });
      }
    });

    // Draw constellation lines
    const showLines = els.chkConstLines?.checked ?? true;
    const showLabels = els.chkSkyLabels?.checked ?? true;
    const visibleConsts = [];

    CONSTELLATIONS.forEach((c) => {
      let anyVisible = false;
      let sumX = 0, sumY = 0, count = 0;

      c.lines.forEach(([aId, bId]) => {
        const a = starMap.get(aId);
        const b = starMap.get(bId);
        if (a && b) {
          anyVisible = true;
          sumX += a.x + b.x;
          sumY += a.y + b.y;
          count += 2;
          if (showLines) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      });

      if (anyVisible) {
        visibleConsts.push(c.name);
        if (showLabels && count > 0) {
          let lx = sumX / count;
          let ly = sumY / count - 12;
          // Gently pull labels inward if too close to the circular horizon edge
          const dx = lx - cx;
          const dy = ly - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > R - 26) {
            const scale = (R - 26) / dist;
            lx = cx + dx * scale;
            ly = cy + dy * scale;
          }
          ctx.font = '600 10px Inter, sans-serif';
          ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
          ctx.textAlign = 'center';
          ctx.fillText(c.name.toUpperCase(), lx, ly);
        }
      }
    });

    // Draw bright stars with glow
    starMap.forEach((s) => {
      const radius = Math.max(1.6, 4.4 - s.mag * 0.72);
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius * 3.4);
      glow.addColorStop(0, s.color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, radius * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
      ctx.fill();

      if (showLabels && s.name && s.mag <= 1.35 && s.altDeg >= 7) {
        ctx.font = '500 10.5px Inter, sans-serif';
        ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
        const onRightHalf = s.x > cx + R * 0.45;
        ctx.textAlign = onRightHalf ? 'right' : 'left';
        const tx = onRightHalf ? s.x - radius - 4 : s.x + radius + 4;
        ctx.fillText(s.name, tx, s.y + 3);
      }
    });

    // Draw Moon if above horizon
    if (moonHz.altDeg > 0) {
      const mp = project(moonHz.altDeg, moonHz.azDeg);
      const mg = ctx.createRadialGradient(mp.x, mp.y, 2, mp.x, mp.y, 18);
      mg.addColorStop(0, 'rgba(253, 230, 138, 0.9)');
      mg.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      if (showLabels) {
        ctx.font = '700 11px Inter, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'left';
        ctx.fillText('Moon', mp.x + 9, mp.y + 4);
      }
    }

    // Draw Sun if above horizon
    if (sunHz.altDeg > 0) {
      const sp = project(sunHz.altDeg, sunHz.azDeg);
      const sg = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, 26);
      sg.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
      sg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Horizon ring & Cardinal Labels (N / E / S / W)
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '700 14px "Space Grotesk", Inter, sans-serif';
    ctx.fillStyle = '#f59e0b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', cx, cy - R - 16);
    ctx.fillText('S', cx, cy + R + 16);
    ctx.fillText('E', cx - R - 16, cy);
    ctx.fillText('W', cx + R + 16, cy);

    // Update Telemetry Panel
    const lstH = Math.floor(lst);
    const lstM = Math.floor((lst - lstH) * 60);
    const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
    els.skyLocLabel.textContent = `${state.weatherLocation.name} (${latStr}, ${lonStr})`;
    els.skyLstLabel.textContent = `LST ${pad2(lstH)}:${pad2(lstM)}`;

    const skyState = sunHz.altDeg > 0 ? 'Daylight' : sunHz.altDeg > -6 ? 'Civil Twilight' : sunHz.altDeg > -18 ? 'Astro Twilight' : 'Dark Night';
    els.skyState.textContent = skyState;
    els.skyMoonAlt.textContent = moonHz.altDeg > 0 ? `${Math.round(moonHz.altDeg)}° Up` : 'Below Horizon';

    const cc = weatherData?.cloudCover;
    if (cc != null) {
      els.skyClouds.textContent = `${Math.round(cc)}%`;
      els.skyViewing.textContent = cc <= 20 ? '✨ Excellent' : cc <= 50 ? '🌤️ Good' : cc <= 80 ? '⛅ Fair' : '☁️ Overcast';
    } else {
      els.skyClouds.textContent = '--%';
      els.skyViewing.textContent = 'Check Weather';
    }

    els.skyConstCount.textContent = `${visibleConsts.length} above horizon`;
    els.skyConstList.innerHTML = visibleConsts.length
      ? visibleConsts.map((n) => `<span class="const-chip">${n}</span>`).join('')
      : '<span class="hint">None above horizon</span>';
  }

  function renderWorldClock() {
    const now = new Date(Date.now() + worldOffsetMin * 60000);
    const localDay = now.getDate();
    renderWorldMap(now);

    els.worldGrid.innerHTML = state.worldCities.map((city, idx) => {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: city.tz,
        hour12: !state.is24h,
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        day: 'numeric'
      }).formatToParts(now);

      const getP = (t) => parts.find((p) => p.type === t)?.value || '';
      const hr24 = Number(new Intl.DateTimeFormat('en-US', { timeZone: city.tz, hour12: false, hour: '2-digit' }).format(now)) % 24;
      const min = Number(getP('minute'));
      const solarPct = ((hr24 * 60 + min) / 1440) * 100;
      const isDay = hr24 >= 6 && hr24 < 19;
      const cityDay = Number(getP('day'));
      const dayDiff = cityDay === localDay ? 'Today' : (cityDay > localDay || (localDay > 25 && cityDay === 1)) ? 'Tomorrow' : 'Yesterday';

      return `
        <div class="world-card">
          <div class="world-card-top">
            <div>
              <div class="world-city">${isDay ? '☀️' : '🌙'} ${city.name}</div>
              <div class="world-meta">${getP('weekday')} · ${dayDiff} · ${city.tz.replace('_', ' ')}</div>
            </div>
            <button class="icon-btn subtle world-remove" data-remove-city="${idx}" title="Remove city">✕</button>
          </div>
          <div class="world-time">
            ${getP('hour')}:${getP('minute')}${!state.is24h ? `<span class="world-ampm">${getP('dayPeriod')}</span>` : ''}
          </div>
          <div class="solar-strip" title="24h Daylight Cycle">
            <div class="solar-marker" style="left:${solarPct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==================== MASTER 60FPS CLOCK LOOP ====================
  let lastSecond = -1;
  let lastMinute = -1;

  function renderFrame() {
    const now = new Date();
    const ms = now.getMilliseconds();
    const sec = now.getSeconds();
    const min = now.getMinutes();
    const hr24 = now.getHours();
    const hr12 = hr24 % 12 || 12;
    const displayHr = state.is24h ? hr24 : hr12;
    const ampm = hr24 >= 12 ? 'PM' : 'AM';

    const smoothSec = state.sweep ? sec + ms / 1000 : sec;
    const smoothMin = min + smoothSec / 60;
    const smoothHr = (hr24 % 12) + smoothMin / 60;

    // 1. Chronograph Analog
    if (state.face === 'chrono' && state.mode === 'clock') {
      els.handSecond.setAttribute('transform', `rotate(${smoothSec * 6} 210 210)`);
      els.handMinute.setAttribute('transform', `rotate(${smoothMin * 6} 210 210)`);
      els.handHour.setAttribute('transform', `rotate(${smoothHr * 30} 210 210)`);
      els.handSecond.style.display = state.showSeconds ? '' : 'none';
    }

    // 1b. Grandfather Clock Analog
    if (state.face === 'grandfather' && state.mode === 'clock' && els.gfHandHour) {
      els.gfHandSecond.setAttribute('transform', `rotate(${smoothSec * 6} 210 210)`);
      els.gfHandMinute.setAttribute('transform', `rotate(${smoothMin * 6} 210 210)`);
      els.gfHandHour.setAttribute('transform', `rotate(${smoothHr * 30} 210 210)`);
      els.gfHandSecond.style.display = state.showSeconds ? '' : 'none';
    }

    // 2. Orbital Solar
    if (state.face === 'orbital' && state.mode === 'clock') {
      els.orbSecArc.style.strokeDashoffset = String(1143.54 * (1 - smoothSec / 60));
      els.orbMinArc.style.strokeDashoffset = String(967.61 * (1 - smoothMin / 60));
      els.orbHrArc.style.strokeDashoffset = String(791.68 * (1 - ((hr24 % 12) + min / 60) / 12));
    }

    // 3. Editorial progress bar
    if (state.face === 'editorial' && state.mode === 'clock') {
      els.edSecBar.style.width = `${(smoothSec / 60) * 100}%`;
    }

    // Per-second updates
    if (sec !== lastSecond) {
      lastSecond = sec;
      const hStr = pad2(displayHr);
      const mStr = pad2(min);
      const sStr = pad2(sec);

      // Flip clock
      setFlipDigit('h1', hStr[0]);
      setFlipDigit('h2', hStr[1]);
      setFlipDigit('m1', mStr[0]);
      setFlipDigit('m2', mStr[1]);
      setFlipDigit('s1', sStr[0]);
      setFlipDigit('s2', sStr[1]);
      els.flipAmPm.textContent = ampm;
      els.flipAmPm.classList.toggle('hidden', state.is24h);
      document.querySelector('.seconds-group').classList.toggle('hidden', !state.showSeconds);
      document.querySelector('.flip-colon.small').classList.toggle('hidden', !state.showSeconds);

      // Orbital text
      els.orbitalTime.textContent = `${hStr}:${mStr}`;
      els.orbitalSec.textContent = state.showSeconds ? sStr : ampm;

      // Editorial text
      els.edHours.textContent = hStr;
      els.edMinutes.textContent = mStr;
      els.edSeconds.textContent = state.showSeconds ? sStr : '';
      els.edAmPm.textContent = state.is24h ? '24H' : ampm;

      // Micro Pill: if a timer is actively running, show the timer countdown in micro pill!
      const runningTimer = timers.find((t) => t.running);
      if (runningTimer) {
        els.microTime.textContent = formatDuration(runningTimer.remainingMs);
        els.microTimerLabel.textContent = runningTimer.name.slice(0, 10).toUpperCase();
        els.microTimerLabel.classList.remove('hidden');
      } else {
        els.microTime.textContent = state.showSeconds ? `${hStr}:${mStr}:${sStr}` : `${hStr}:${mStr}`;
        els.microTimerLabel.classList.add('hidden');
      }

      // Chrono date & day progress
      els.chronoDateNum.textContent = pad2(now.getDate());
      const dayPct = ((hr24 * 3600 + min * 60 + sec) / 86400);
      els.dayProgressArc.style.strokeDashoffset = String(169.65 * (1 - dayPct));
      els.subdialPct.textContent = `${Math.round(dayPct * 100)}%`;

      tickTimers();
    }

    // Per-minute updates
    if (min !== lastMinute) {
      const prevMin = lastMinute;
      lastMinute = min;
      const dayName = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
      const shortDay = now.toLocaleDateString('en-US', { weekday: 'short' });
      const monthLong = now.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
      const monthShort = now.toLocaleDateString('en-US', { month: 'short' });
      const week = getISOWeek(now);
      const doy = getDayOfYear(now);

      els.edDayName.textContent = dayName;
      els.edFullDate.textContent = `${monthLong} ${now.getDate()}, ${now.getFullYear()}`;
      els.edWeekNum.textContent = `WEEK ${week}`;
      els.orbitalDate.textContent = `${shortDay.toUpperCase()} · ${monthShort.toUpperCase()} ${now.getDate()}`;
      els.dockDate.textContent = `${shortDay}, ${monthShort} ${now.getDate()}`;
      els.dockYearInfo.textContent = `Day ${doy} · Week ${week}`;

      updateWordMatrix(now);
      renderLunarCycle(now);
      renderSeason(now);
      if (state.mode === 'world') renderWorldClock();
      if (state.mode === 'sky') renderNightSky();

      // Only trigger scheduled chimes on real minute transitions (not initial app load)
      if (prevMin !== -1) {
        triggerScheduledClockChime(hr24, min);
      }
    }

    if (swRunning) updateStopwatchDisplay();

    requestAnimationFrame(renderFrame);
  }

  // ==================== WAKE LOCK & NATIVE WINDOW BRIDGE ====================
  let webWakeLock = null;

  async function applyKeepAwake(enabled) {
    state.keepAwake = enabled;
    els.btnAwake.classList.toggle('active', enabled);
    els.btnAwake.setAttribute('aria-pressed', String(enabled));
    els.pillAwake.classList.toggle('hidden', !enabled);

    if (isElectron) {
      window.superClockNative.setKeepAwake(enabled);
    } else if ('wakeLock' in navigator) {
      try {
        if (enabled) {
          webWakeLock = await navigator.wakeLock.request('screen');
        } else if (webWakeLock) {
          await webWakeLock.release();
          webWakeLock = null;
        }
      } catch { /* ignore */ }
    }
    saveState();
  }

  function applyOnTop(enabled) {
    state.onTop = enabled;
    els.btnPin.classList.toggle('active', enabled);
    els.btnPin.setAttribute('aria-pressed', String(enabled));
    els.pillOnTop.classList.toggle('hidden', !enabled);

    if (isElectron) {
      window.superClockNative.setAlwaysOnTop(enabled);
    }
    saveState();
  }

  function applyRunAtLogin(enabled, notifyNative = true) {
    state.runAtLogin = Boolean(enabled);
    if (els.chkRunAtLogin) els.chkRunAtLogin.checked = state.runAtLogin;
    if (isElectron && notifyNative && window.superClockNative?.setRunAtLogin) {
      window.superClockNative.setRunAtLogin(state.runAtLogin);
    }
    saveState();
  }

  function applySystemTray(enabled, notifyNative = true) {
    state.systemTray = Boolean(enabled);
    if (els.chkSystemTray) els.chkSystemTray.checked = state.systemTray;
    if (isElectron && notifyNative && window.superClockNative?.setSystemTray) {
      window.superClockNative.setSystemTray(state.systemTray);
    }
    saveState();
  }

  function applyOpacity(val) {
    state.opacity = Number(val);
    els.opacitySlider.value = state.opacity;
    els.opacityVal.textContent = `${state.opacity}%`;
    if (isElectron) {
      window.superClockNative.setOpacity(state.opacity / 100);
    } else {
      els.app.style.opacity = String(state.opacity / 100);
    }
    saveState();
  }

  const SIZE_ORDER = ['micro', 'compact', 'standard', 'zen'];
  function setDrawerOpen(open) {
    els.drawer.classList.toggle('open', open);
    els.drawer.setAttribute('aria-hidden', String(!open));
    els.btnSettings.classList.toggle('active', open);
    els.btnSettings.setAttribute('aria-expanded', String(open));
  }

  function setHelpOpen(open) {
    els.helpModal.classList.toggle('hidden', !open);
    els.helpModal.setAttribute('aria-hidden', String(!open));
    els.btnHelp?.classList.toggle('active', open);
    if (open) {
      setDrawerOpen(false);
      els.helpSearchInput.value = '';
      filterHelp('');
      setTimeout(() => els.helpSearchInput.focus(), 60);
    }
  }

  function filterHelp(query) {
    const q = query.trim().toLowerCase();
    els.helpBody.classList.toggle('searching', Boolean(q));
    els.helpBody.querySelectorAll('.help-card, .help-shortcut-table').forEach((card) => {
      const match = !q || card.textContent.toLowerCase().includes(q);
      card.classList.toggle('hidden', !match);
    });
  }

  function applySize(size) {
    state.size = size;
    els.html.setAttribute('data-size', size);
    els.sizeBtns.forEach((b) => b.classList.toggle('active', b.dataset.size === size));
    if (size === 'micro') setDrawerOpen(false);

    if (isElectron) {
      window.superClockNative.setSizeMode(size);
    } else if (size === 'zen' && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (size !== 'zen' && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    saveState();
  }

  function applyPhotoBackground() {
    const hasPhoto = Boolean(state.bgPhoto);
    els.photoBg.classList.toggle('hidden', !hasPhoto);
    els.btnClearPhoto.classList.toggle('hidden', !hasPhoto);
    els.photoSliders.classList.toggle('hidden', !hasPhoto);
    els.btnChoosePhoto.textContent = hasPhoto ? 'Change Photo…' : 'Choose Photo…';

    if (hasPhoto) {
      els.photoBgImg.style.backgroundImage = `url("${state.bgPhoto}")`;
      els.photoBgImg.style.filter = `blur(${state.bgBlur}px)`;
      els.photoBgScrim.style.background = `rgba(6, 8, 13, ${(state.bgDim / 100).toFixed(2)})`;
    } else {
      els.photoBgImg.style.backgroundImage = '';
    }

    els.photoDimSlider.value = state.bgDim;
    els.photoDimVal.textContent = `${state.bgDim}%`;
    els.photoBlurSlider.value = state.bgBlur;
    els.photoBlurVal.textContent = `${state.bgBlur}px`;
  }

  function loadPhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please select a valid image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize large images cleanly to <= 1920px so localStorage persists reliably
        const maxDim = 1920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        try {
          state.bgPhoto = canvas.toDataURL('image/jpeg', 0.85);
          saveState();
          applyPhotoBackground();
          showToast('Background photo updated');
        } catch {
          showToast('Image too large to save — try a smaller photo');
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function applyDockCollapsed(collapsed) {
    state.dockCollapsed = Boolean(collapsed);
    els.html.setAttribute('data-dock-collapsed', String(state.dockCollapsed));
    if (els.btnDockToggle) {
      els.btnDockToggle.setAttribute('aria-expanded', String(!state.dockCollapsed));
      els.dockToggleText.textContent = state.dockCollapsed ? 'Show Info' : 'Hide Info';
    }
    updateDockSummary();
    saveState();
  }

  function applyTheme(theme) {
    state.theme = theme;
    els.html.setAttribute('data-theme', theme);
    els.themeSwatches.forEach((s) => s.classList.toggle('active', s.dataset.theme === theme));
    saveState();
  }

  const GRANDFATHER_DIALS = {
    westminster: { name: 'Westminster (Big Ben)', img: 'dials/westminster.jpg' },
    astronomer: { name: "Royal Astronomer's Orrery", img: 'dials/astronomer.jpg' },
    tudor: { name: 'Tudor Manor Brass', img: 'dials/tudor.jpg' },
    fae: { name: 'Enchanted Fae Forest', img: 'dials/fae.jpg' },
    porcelain: { name: 'Royal Kensington Porcelain', img: 'dials/porcelain.jpg' },
    cathedral: { name: 'Gothic Cathedral Alchemy', img: 'dials/cathedral.jpg' },
    aztec: { name: 'Aztec / Mayan Sun Stone', img: 'dials/aztec.jpg' }
  };

  function applyGrandfatherDial(dialKey) {
    const key = GRANDFATHER_DIALS[dialKey] ? dialKey : 'westminster';
    state.grandfatherDial = key;
    const dial = GRANDFATHER_DIALS[key];
    if (els.faceGrandfather) els.faceGrandfather.dataset.gfDial = key;
    if (els.gfDialImg) els.gfDialImg.setAttribute('href', dial.img);
    els.gfDialBtns.forEach((b) => b.classList.toggle('active', b.dataset.gfDial === key));
    saveState();
  }

  function applyFace(face) {
    state.face = face;
    els.faceChips.forEach((c) => c.classList.toggle('active', c.dataset.face === face));
    els.clockFaces.forEach((f) => f.classList.toggle('active', f.id === `face-${face}`));
    saveState();
  }

  function applyMode(mode) {
    state.mode = mode;
    els.modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    els.views.forEach((v) => v.classList.toggle('active', v.id === `view-${mode}`));
    if (mode === 'world') renderWorldClock();
    if (mode === 'sky') renderNightSky();
    saveState();
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    // Mode switcher
    els.modeBtns.forEach((b) => b.addEventListener('click', () => applyMode(b.dataset.mode)));

    // Face switcher
    els.faceChips.forEach((c) => c.addEventListener('click', () => applyFace(c.dataset.face)));
    els.gfDialBtns.forEach((b) => b.addEventListener('click', () => {
      applyGrandfatherDial(b.dataset.gfDial);
    }));

    // Collapsible Telemetry Info Dock
    els.btnDockToggle?.addEventListener('click', () => {
      applyDockCollapsed(!state.dockCollapsed);
    });

    // Topbar toggles
    els.btnPin.addEventListener('click', () => {
      applyOnTop(!state.onTop);
      showToast(state.onTop ? (isElectron ? 'Pinned Always on Top' : 'Always on Top (active in Windows .exe)') : 'Unpinned');
    });

    els.btnAwake.addEventListener('click', () => {
      applyKeepAwake(!state.keepAwake);
      showToast(state.keepAwake ? 'Keep Awake Enabled' : 'Keep Awake Disabled');
    });

    els.btnSizeCycle.addEventListener('click', () => {
      const next = SIZE_ORDER[(SIZE_ORDER.indexOf(state.size) + 1) % SIZE_ORDER.length];
      applySize(next);
      showToast(`Size: ${next.toUpperCase()}`);
    });

    els.btnMicroExpand.addEventListener('click', () => applySize('standard'));

    els.btnHelp?.addEventListener('click', () => {
      setHelpOpen(els.helpModal.classList.contains('hidden'));
    });
    els.btnCloseHelp?.addEventListener('click', () => setHelpOpen(false));
    els.helpModal?.addEventListener('click', (e) => {
      if (e.target === els.helpModal) setHelpOpen(false);
    });
    els.helpTabs.forEach((tab) => tab.addEventListener('click', () => {
      els.helpSearchInput.value = '';
      filterHelp('');
      els.helpTabs.forEach((t) => t.classList.toggle('active', t === tab));
      els.helpSections.forEach((sec) => sec.classList.toggle('active', sec.dataset.helpSection === tab.dataset.helpTab));
    }));
    els.helpSearchInput?.addEventListener('input', (e) => filterHelp(e.target.value));
    els.btnResetPrefs?.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    });

    els.btnSettings.addEventListener('click', () => {
      setDrawerOpen(!els.drawer.classList.contains('open'));
    });
    els.btnCloseSettings.addEventListener('click', () => setDrawerOpen(false));

    // Electron window buttons
    els.btnWinMin.addEventListener('click', () => window.superClockNative?.minimize());
    els.btnWinMax.addEventListener('click', () => window.superClockNative?.toggleMaximize());
    els.btnWinClose.addEventListener('click', () => window.superClockNative?.close());

    // Frameless bottom-right resize grip for Windows (thickFrame: false)
    // Windows DPI-safe native window drag (uses pointer capture so fast drags never drop, works with thickFrame:false, Micro Pill & drag-to-unmaximize)
    if (isElectron && window.superClockNative?.platform === 'win32' && window.superClockNative?.dragStart) {
      let draggingWindow = false;
      let activeDragEl = null;
      let activePointerId = null;

      const stopWindowDrag = () => {
        if (!draggingWindow) return;
        draggingWindow = false;
        if (activeDragEl) {
          activeDragEl.classList.remove('is-dragging');
          if (activePointerId !== null) {
            try { activeDragEl.releasePointerCapture(activePointerId); } catch { /* ignore */ }
          }
        }
        activeDragEl = null;
        activePointerId = null;
        window.superClockNative.dragEnd();
      };

      document.querySelectorAll('.drag-region').forEach((region) => {
        region.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          if (e.target.closest('.no-drag, button, a, input, select, textarea')) return;
          e.preventDefault();
          draggingWindow = true;
          activeDragEl = region;
          activePointerId = e.pointerId;
          region.classList.add('is-dragging');
          try { region.setPointerCapture(e.pointerId); } catch { /* ignore */ }
          window.superClockNative.dragStart();
        });

        region.addEventListener('pointermove', () => {
          if (!draggingWindow) return;
          window.superClockNative.dragMove();
        });

        region.addEventListener('pointerup', stopWindowDrag);
        region.addEventListener('pointercancel', stopWindowDrag);
        region.addEventListener('lostpointercapture', stopWindowDrag);

        // Double-click empty topbar to toggle Maximize / Restore
        if (region.id === 'topbar') {
          region.addEventListener('dblclick', (e) => {
            if (e.target.closest('.no-drag, button, a, input, select, textarea')) return;
            window.superClockNative.toggleMaximize();
          });
        }
      });

      window.addEventListener('blur', stopWindowDrag);
    }

    const resizeGrip = $('winResizeGrip');
    if (resizeGrip && isElectron && window.superClockNative?.resizeTo) {
      let resizing = false;
      let startX = 0, startY = 0, startW = 0, startH = 0;
      resizeGrip.addEventListener('pointerdown', (e) => {
        resizing = true;
        startX = e.screenX;
        startY = e.screenY;
        startW = window.outerWidth;
        startH = window.outerHeight;
        resizeGrip.setPointerCapture(e.pointerId);
      });
      resizeGrip.addEventListener('pointermove', (e) => {
        if (!resizing) return;
        window.superClockNative.resizeTo(startW + (e.screenX - startX), startH + (e.screenY - startY));
      });
      const stopResize = () => { resizing = false; };
      resizeGrip.addEventListener('pointerup', stopResize);
      resizeGrip.addEventListener('pointercancel', stopResize);
    }

    // Settings controls
    els.themeSwatches.forEach((s) => s.addEventListener('click', () => applyTheme(s.dataset.theme)));
    els.sizeBtns.forEach((b) => b.addEventListener('click', () => applySize(b.dataset.size)));
    els.opacitySlider.addEventListener('input', (e) => applyOpacity(e.target.value));

    // Custom Photo Background
    els.btnChoosePhoto.addEventListener('click', () => els.bgPhotoInput.click());
    els.bgPhotoInput.addEventListener('change', (e) => {
      if (e.target.files?.[0]) loadPhotoFile(e.target.files[0]);
      e.target.value = '';
    });
    els.btnClearPhoto.addEventListener('click', () => {
      state.bgPhoto = null;
      saveState();
      applyPhotoBackground();
      showToast('Background photo removed');
    });
    els.photoDimSlider.addEventListener('input', (e) => {
      state.bgDim = Number(e.target.value);
      applyPhotoBackground();
      saveState();
    });
    els.photoBlurSlider.addEventListener('input', (e) => {
      state.bgBlur = Number(e.target.value);
      applyPhotoBackground();
      saveState();
    });

    // Drag & Drop photo directly onto Super Clock
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        e.preventDefault();
        els.app.classList.add('drag-over');
      }
    });
    window.addEventListener('dragleave', (e) => {
      if (e.relatedTarget === null) els.app.classList.remove('drag-over');
    });
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      els.app.classList.remove('drag-over');
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) loadPhotoFile(file);
    });

    els.chk24h.addEventListener('change', (e) => {
      state.is24h = e.target.checked;
      saveState();
      lastSecond = -1;
      renderWorldClock();
    });
    els.chkSweep.addEventListener('change', (e) => {
      state.sweep = e.target.checked;
      els.dialCaliber.textContent = state.sweep ? 'HI-BEAT 60FPS' : 'QUARTZ 1HZ';
      saveState();
    });
    els.chkSeconds.addEventListener('change', (e) => {
      state.showSeconds = e.target.checked;
      saveState();
      lastSecond = -1;
    });
    els.chkHourlyChime.addEventListener('change', (e) => {
      state.hourlyChime = e.target.checked;
      saveState();
      if (state.hourlyChime) ensureAudio();
    });
    els.chkQuarterChime?.addEventListener('change', (e) => {
      state.quarterChime = e.target.checked;
      saveState();
      if (state.quarterChime) ensureAudio();
    });
    els.chkHourStrikes?.addEventListener('change', (e) => {
      state.hourStrikes = e.target.checked;
      saveState();
    });
    els.chkQuietHours?.addEventListener('change', (e) => {
      state.quietHours = e.target.checked;
      saveState();
    });
    els.chimeVolSlider?.addEventListener('input', (e) => {
      state.chimeVolume = Number(e.target.value);
      els.chimeVolVal.textContent = `${state.chimeVolume}%`;
      saveState();
    });
    els.btnPreviewQuarter?.addEventListener('click', () => {
      const style = GRANDFATHER_STYLES.has(state.chimeType) ? state.chimeType : 'westminster-soft';
      playGrandfatherChime(style, 1, 0);
      showToast('Previewing Grandfather Quarter Chime');
    });
    els.btnPreviewHour?.addEventListener('click', () => {
      const style = GRANDFATHER_STYLES.has(state.chimeType) ? state.chimeType : 'westminster-soft';
      playGrandfatherChime(style, 2, 3);
      showToast('Previewing Grandfather Hour + 3 Bongs');
    });
    els.chkRunAtLogin?.addEventListener('change', (e) => {
      applyRunAtLogin(e.target.checked);
      showToast(e.target.checked ? 'Run on Startup enabled' : 'Run on Startup disabled');
    });
    els.chkSystemTray?.addEventListener('change', (e) => {
      applySystemTray(e.target.checked);
      showToast(e.target.checked ? 'System Tray enabled — close/minimize hides to tray' : 'System Tray disabled');
    });

    if (isElectron && window.superClockNative?.onNativeSync) {
      window.superClockNative.onNativeSync((payload) => {
        if (!payload || typeof payload !== 'object') return;
        if (payload.size) applySize(payload.size);
        if (typeof payload.onTop === 'boolean') applyOnTop(payload.onTop);
        if (typeof payload.keepAwake === 'boolean') applyKeepAwake(payload.keepAwake);
        if (typeof payload.runAtLogin === 'boolean') applyRunAtLogin(payload.runAtLogin, false);
        if (typeof payload.systemTray === 'boolean') applySystemTray(payload.systemTray, false);
      });
    }
    els.chimeSelect.addEventListener('change', (e) => {
      state.chimeType = e.target.value;
      saveState();
      playChime();
    });

    // Weather unit & city search
    els.btnTempUnit.addEventListener('click', (e) => {
      e.stopPropagation();
      state.tempUnit = state.tempUnit === 'F' ? 'C' : 'F';
      saveState();
      renderWeather();
    });
    els.btnChangeCity.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrawerOpen(true);
      setTimeout(() => els.citySearchInput.focus(), 200);
    });
    els.citySearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      searchAndSetCity(els.citySearchInput.value);
      els.citySearchInput.value = '';
    });

    // Timers
    els.btnHeroToggle.addEventListener('click', () => {
      if (selectedTimerId) toggleTimer(selectedTimerId);
    });
    els.btnHeroReset.addEventListener('click', () => {
      if (selectedTimerId) resetTimer(selectedTimerId);
    });
    els.presetBtns.forEach((b) => b.addEventListener('click', () => {
      ensureAudio();
      addTimer(b.dataset.name, Number(b.dataset.sec), true);
      showToast(`Started ${b.dataset.name} timer`);
    }));
    els.customTimerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      ensureAudio();
      const totalSec = (Number(els.customH.value) || 0) * 3600 +
        (Number(els.customM.value) || 0) * 60 +
        (Number(els.customS.value) || 0);
      if (totalSec <= 0) {
        showToast('Enter a duration greater than 0');
        return;
      }
      addTimer(els.customTimerName.value.trim() || 'Custom Timer', totalSec, true);
      els.customTimerName.value = '';
    });
    els.timerList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-timer]');
      if (del) { deleteTimer(Number(del.dataset.delTimer)); return; }
      const tog = e.target.closest('[data-toggle-timer]');
      if (tog) { toggleTimer(Number(tog.dataset.toggleTimer)); return; }
      const sel = e.target.closest('[data-select-timer]');
      if (sel) {
        selectedTimerId = Number(sel.dataset.selectTimer);
        renderTimerList();
        updateHeroTimer();
      }
    });
    els.btnTestChime.addEventListener('click', () => playChime());
    els.btnDismissAlarm.addEventListener('click', dismissAlarm);

    // Stopwatch
    els.btnSwStart.addEventListener('click', () => {
      if (swRunning) {
        swAccumMs += performance.now() - swStartPerf;
        swRunning = false;
        els.btnSwStart.textContent = 'Resume';
        els.btnSwLap.disabled = true;
      } else {
        swStartPerf = performance.now();
        swRunning = true;
        els.btnSwStart.textContent = 'Pause';
        els.btnSwLap.disabled = false;
      }
    });
    els.btnSwLap.addEventListener('click', () => {
      if (!swRunning) return;
      const total = getSwMs();
      const prevTotal = swLaps.length ? swLaps[swLaps.length - 1].total : 0;
      swLaps.push({ num: swLaps.length + 1, split: total - prevTotal, total });
      renderLaps();
    });
    els.btnSwReset.addEventListener('click', () => {
      swRunning = false;
      swAccumMs = 0;
      swLaps = [];
      els.btnSwStart.textContent = 'Start';
      els.btnSwLap.disabled = true;
      updateStopwatchDisplay();
      renderLaps();
    });
    els.btnSwCopy.addEventListener('click', () => {
      if (!swLaps.length) return showToast('No laps to copy');
      const text = swLaps.map((l) => {
        const s = formatSw(l.split);
        const t = formatSw(l.total);
        return `Lap ${l.num}: +${s.main}.${s.cs} (Total ${t.main}.${t.cs})`;
      }).join('\n');
      navigator.clipboard?.writeText(text).then(() => showToast('Laps copied to clipboard'));
    });

    // World Clock
    els.worldScrubber.addEventListener('input', (e) => {
      worldOffsetMin = Number(e.target.value);
      if (worldOffsetMin === 0) {
        els.scrubberLabel.textContent = 'Live Now';
        els.btnScrubberReset.classList.add('hidden');
      } else {
        const sign = worldOffsetMin > 0 ? '+' : '-';
        const abs = Math.abs(worldOffsetMin);
        const h = Math.floor(abs / 60);
        const m = abs % 60;
        els.scrubberLabel.textContent = `${sign}${h}h ${m ? `${m}m` : ''}`;
        els.btnScrubberReset.classList.remove('hidden');
      }
      renderWorldClock();
    });
    els.btnScrubberReset.addEventListener('click', () => {
      worldOffsetMin = 0;
      els.worldScrubber.value = 0;
      els.scrubberLabel.textContent = 'Live Now';
      els.btnScrubberReset.classList.add('hidden');
      renderWorldClock();
    });
    els.btnAddCity.addEventListener('click', () => {
      const [tz, name] = els.worldCitySelect.value.split('|');
      if (state.worldCities.some((c) => c.name === name && c.tz === tz)) {
        showToast(`${name} is already added`);
        return;
      }
      state.worldCities.push({ name, tz });
      saveState();
      renderWorldClock();
      showToast(`Added ${name}`);
    });
    els.worldGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-city]');
      if (!btn) return;
      state.worldCities.splice(Number(btn.dataset.removeCity), 1);
      saveState();
      renderWorldClock();
    });

    // Night Sky Scrubber & Toggles
    els.skyScrubber.addEventListener('input', (e) => {
      skyOffsetMin = Number(e.target.value);
      if (skyOffsetMin === 0) {
        els.skyScrubberLabel.textContent = 'Live Now';
        els.btnSkyReset.classList.add('hidden');
      } else {
        const sign = skyOffsetMin > 0 ? '+' : '-';
        const abs = Math.abs(skyOffsetMin);
        const h = Math.floor(abs / 60);
        const m = abs % 60;
        els.skyScrubberLabel.textContent = `${sign}${h}h ${m ? `${m}m` : ''}`;
        els.btnSkyReset.classList.remove('hidden');
      }
      renderNightSky();
    });
    els.btnSkyReset.addEventListener('click', () => {
      skyOffsetMin = 0;
      els.skyScrubber.value = 0;
      els.skyScrubberLabel.textContent = 'Live Now';
      els.btnSkyReset.classList.add('hidden');
      renderNightSky();
    });
    els.chkConstLines.addEventListener('change', renderNightSky);
    els.chkSkyLabels.addEventListener('change', renderNightSky);

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (!els.alarmBanner.classList.contains('hidden')) dismissAlarm();
        else if (!els.helpModal.classList.contains('hidden')) setHelpOpen(false);
        else if (els.drawer.classList.contains('open')) setDrawerOpen(false);
        else if (state.size === 'zen') applySize('standard');
        return;
      }
      if (k === 'f1' || k === '?' || k === 'h') {
        e.preventDefault();
        setHelpOpen(els.helpModal.classList.contains('hidden'));
        return;
      }
      if (k === '1') applyMode('clock');
      else if (k === '2') applyMode('timers');
      else if (k === '3') applyMode('stopwatch');
      else if (k === '4') applyMode('world');
      else if (k === '5') applyMode('sky');
      else if (k === 'f') {
        const faces = ['chrono', 'flip', 'orbital', 'editorial', 'word', 'grandfather'];
        applyFace(faces[(faces.indexOf(state.face) + 1) % faces.length]);
      } else if (k === 'g') {
        const dials = Object.keys(GRANDFATHER_DIALS);
        if (state.face !== 'grandfather') {
          applyMode('clock');
          applyFace('grandfather');
          showToast(`Grandfather: ${GRANDFATHER_DIALS[state.grandfatherDial]?.name || 'Westminster'}`);
        } else {
          const next = dials[(dials.indexOf(state.grandfatherDial) + 1) % dials.length];
          applyGrandfatherDial(next);
          showToast(`Grandfather: ${GRANDFATHER_DIALS[next].name}`);
        }
      } else if (k === 't') {
        const themes = ['obsidian', 'braun', 'cyber', 'solaris', 'arctic'];
        const next = themes[(themes.indexOf(state.theme) + 1) % themes.length];
        applyTheme(next);
        showToast(`Theme: ${next.toUpperCase()}`);
      } else if (k === 'm') {
        els.btnSizeCycle.click();
      } else if (k === 'i') {
        applyDockCollapsed(!state.dockCollapsed);
        showToast(state.dockCollapsed ? 'Info Cards Collapsed' : 'Info Cards Expanded');
      } else if (k === 'p') {
        els.btnPin.click();
      } else if (k === 'k') {
        els.btnAwake.click();
      } else if (k === 's') {
        setDrawerOpen(!els.drawer.classList.contains('open'));
      } else if (e.code === 'Space') {
        if (state.mode === 'timers' && selectedTimerId) {
          e.preventDefault();
          toggleTimer(selectedTimerId);
        } else if (state.mode === 'stopwatch') {
          e.preventDefault();
          els.btnSwStart.click();
        }
      }
    });
  }

  // ==================== INITIALIZATION ====================
  function init() {
    buildChronoDial();
    buildWordMatrix();
    buildWorldMapGrid();
    populateWorldCitySelect();
    renderTimerList();
    updateHeroTimer();

    // Hydrate UI from saved state
    els.chk24h.checked = state.is24h;
    els.chkSweep.checked = state.sweep;
    els.chkSeconds.checked = state.showSeconds;
    els.chkHourlyChime.checked = state.hourlyChime;
    if (els.chkQuarterChime) els.chkQuarterChime.checked = Boolean(state.quarterChime);
    if (els.chkHourStrikes) els.chkHourStrikes.checked = state.hourStrikes !== false;
    if (els.chkQuietHours) els.chkQuietHours.checked = Boolean(state.quietHours);
    if (els.chimeVolSlider) {
      els.chimeVolSlider.value = state.chimeVolume ?? 80;
      els.chimeVolVal.textContent = `${state.chimeVolume ?? 80}%`;
    }
    els.chimeSelect.value = state.chimeType;
    els.dialCaliber.textContent = state.sweep ? 'HI-BEAT 60FPS' : 'QUARTZ 1HZ';

    applyTheme(state.theme);
    applyPhotoBackground();
    renderWeather();
    applyDockCollapsed(state.dockCollapsed);
    applyGrandfatherDial(state.grandfatherDial);
    applyFace(state.face);
    applyMode(state.mode);
    applySize(state.size);
    applyOpacity(state.opacity);
    applyOnTop(state.onTop);
    applyKeepAwake(state.keepAwake);
    if (isElectron) {
      applySystemTray(state.systemTray);
      if (window.superClockNative?.getDesktopPrefs) {
        window.superClockNative.getDesktopPrefs().then((prefs) => {
          if (prefs && typeof prefs.runAtLogin === 'boolean') {
            applyRunAtLogin(prefs.runAtLogin, false);
          }
        }).catch(() => {});
      } else {
        applyRunAtLogin(state.runAtLogin, false);
      }
    }

    bindEvents();
    tryInitialGeolocation();
    setInterval(fetchWeather, 15 * 60 * 1000); // Refresh weather every 15m

    requestAnimationFrame(renderFrame);
  }

  init();
})();
