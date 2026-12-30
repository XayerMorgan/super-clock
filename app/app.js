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
    muted: false,
    chimeType: 'abbey-mellow',
    timerSound: 'felt-piano',
    gentleFade: true,
    sundialView: 'auto',
    sundialUseSanMarcos: true,
    alarms: [],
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
    austinSeeded: true,
    mapTzBands: false,
    mapAnalemma: false,
    mapShowHome: true
  };

  const Core = window.SuperClockCore || {};
  const esc = (s) => (Core.escapeHtml ? Core.escapeHtml(s) : String(s ?? ''));

  function sanitizeState(rawObj) {
    return Core.sanitizeState ? Core.sanitizeState(rawObj, DEFAULT_STATE) : { ...structuredClone(DEFAULT_STATE), ...(rawObj || {}) };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return sanitizeState(JSON.parse(raw));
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
    { name: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.45, lon: -112.07 },
    { name: 'Denver', tz: 'America/Denver', lat: 39.74, lon: -104.99 },
    { name: 'Chicago', tz: 'America/Chicago', lat: 41.88, lon: -87.63 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'San Marcos, TX', tz: 'America/Chicago', lat: 29.8833, lon: -97.9414 },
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
    alarmBadge: $('alarmBadge'),
    timerBadge: $('timerBadge'),

    // Topbar controls
    btnPin: $('btnPin'),
    btnAwake: $('btnAwake'),
    btnSizeCycle: $('btnSizeCycle'),
    btnHelp: $('btnHelp'),
    btnSettings: $('btnSettings'),
    pillOnTop: $('pillOnTop'),
    pillAwake: $('pillAwake'),
    pillMuted: $('pillMuted'),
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
    worldMapCard: $('worldMapCard'),
    worldMapSvg: $('worldMapSvg'),
    worldMapTooltip: $('worldMapTooltip'),
    mapRegionBtns: document.querySelectorAll('#mapRegionBar .map-region-btn[data-map-region]'),
    mapSeasonBtns: document.querySelectorAll('#mapSeasonBar .map-region-btn[data-map-season]'),
    btnMapLayers: $('btnMapLayers'),
    btnMapZoomReset: $('btnMapZoomReset'),
    mapLayersMenu: $('mapLayersMenu'),
    mapLayersDot: $('mapLayersDot'),
    btnMapGoldenHour: $('btnMapGoldenHour'),
    btnMapResetAll: $('btnMapResetAll'),
    btnExportMapSvg: $('btnExportMapSvg'),
    btnMapZones: $('btnMapZones'),
    btnMapAnalemma: $('btnMapAnalemma'),
    btnMapHome: $('btnMapHome'),
    mapTzBands: $('mapTzBands'),
    mapAnalemma: $('mapAnalemma'),
    mapHomeMarker: $('mapHomeMarker'),
    mapProbeGroup: $('mapProbeGroup'),
    mapProbeRing: $('mapProbeRing'),
    mapProbeDot: $('mapProbeDot'),
    mapAntipodeGroup: $('mapAntipodeGroup'),
    mapAntipodeRing: $('mapAntipodeRing'),
    mapAntipodeDot: $('mapAntipodeDot'),
    mapGrid: $('mapGrid'),
    mapContinents: $('mapContinents'),
    mapLakes: $('mapLakes'),
    sunArcPath: $('sunArcPath'),
    solarNoonLine: $('solarNoonLine'),
    nightTerminator: $('nightTerminator'),
    nightCivil: $('nightCivil'),
    nightAstro: $('nightAstro'),
    terminatorGlow: $('terminatorGlow'),
    terminatorLine: $('terminatorLine'),
    mapSunGlow: $('mapSunGlow'),
    mapSunCore: $('mapSunCore'),
    mapMoonGlow: $('mapMoonGlow'),
    mapMoonCore: $('mapMoonCore'),
    mapCityPins: $('mapCityPins'),
    mapFlightArc: $('mapFlightArc'),
    subsolarCoords: $('subsolarCoords'),
    worldOverlapPill: $('worldOverlapPill'),
    btnBestOverlap: $('btnBestOverlap'),
    btnMapRoute: $('btnMapRoute'),

    // Night Sky
    skyCanvas: $('skyCanvas'),
    skyInspectPill: $('skyInspectPill'),
    skyLocLabel: $('skyLocLabel'),
    skyLstLabel: $('skyLstLabel'),
    skyScrubber: $('skyScrubber'),
    skyScrubberLabel: $('skyScrubberLabel'),
    btnSkyPlay: $('btnSkyPlay'),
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
    timerSoundQuick: $('timerSoundQuick'),
    btnTestChime: $('btnTestChime'),

    // Sundial & Lunar Moondial (True 3D WebGL)
    faceSundial: $('face-sundial'),
    sundial3dViewport: $('sundial3dViewport'),
    sdModeBadge: $('sdModeBadge'),
    sdHudTime: $('sdHudTime'),
    sdSolarTime: $('sdSolarTime'),
    sdAltAz: $('sdAltAz'),
    sdMoonStat: $('sdMoonStat'),
    sdEot: $('sdEot'),
    sdModeBtns: document.querySelectorAll('#sdModeSwitcher .gf-dial-btn'),
    sdSeasonBtns: document.querySelectorAll('#sdSeasonBar .gf-dial-btn'),
    btnSdOrbit: $('btnSdOrbit'),
    btnSdLocation: $('btnSdLocation'),
    btnSdPlay: $('btnSdPlay'),
    sdTimeScrub: $('sdTimeScrub'),
    btnSdScrubReset: $('btnSdScrubReset'),

    // Alarm Clock
    nextAlarmTime: $('nextAlarmTime'),
    nextAlarmMeta: $('nextAlarmMeta'),
    nextAlarmCountdown: $('nextAlarmCountdown'),
    alarmCreateForm: $('alarmCreateForm'),
    alarmTimeInput: $('alarmTimeInput'),
    alarmLabelInput: $('alarmLabelInput'),
    alarmDayPills: document.querySelectorAll('#alarmDayPills .day-pill'),
    alarmDayPresets: document.querySelectorAll('[data-day-preset]'),
    alarmSoundSelect: $('alarmSoundSelect'),
    btnPreviewAlarmSound: $('btnPreviewAlarmSound'),
    alarmFadeInput: $('alarmFadeInput'),
    alarmSnoozeInput: $('alarmSnoozeInput'),
    alarmCountLabel: $('alarmCountLabel'),
    alarmList: $('alarmList'),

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
    btnScrubberPlay: $('btnScrubberPlay'),
    btnScrubberReset: $('btnScrubberReset'),
    worldCitySelect: $('worldCitySelect'),
    btnAddCity: $('btnAddCity'),
    btnCopyWorldTimes: $('btnCopyWorldTimes'),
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
    timerSoundSelect: $('timerSoundSelect'),
    chkGentleFade: $('chkGentleFade'),
    chkMuted: $('chkMuted'),
    chimeVolSlider: $('chimeVolSlider'),
    chimeVolVal: $('chimeVolVal'),
    btnPreviewQuarter: $('btnPreviewQuarter'),
    btnPreviewHour: $('btnPreviewHour'),
    citySearchForm: $('citySearchForm'),
    citySearchInput: $('citySearchInput'),

    // Command Palette
    cmdPalette: $('cmdPalette'),
    cmdInput: $('cmdInput'),
    cmdList: $('cmdList'),
    cmdCount: $('cmdCount'),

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
    alarmSub: $('alarmSub'),
    btnSnoozeAlarm: $('btnSnoozeAlarm'),
    btnDismissAlarm: $('btnDismissAlarm')
  };

  // ==================== UTILITIES ====================
  const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');

  let toastTimer = null;
  function showToast(msg, opts = {}) {
    els.toast.innerHTML = '';
    const textSpan = document.createElement('span');
    textSpan.textContent = msg;
    els.toast.appendChild(textSpan);
    if (opts && opts.actionLabel && typeof opts.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', () => {
        clearTimeout(toastTimer);
        els.toast.classList.add('hidden');
        opts.onAction();
      });
      els.toast.appendChild(btn);
    }
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    const ms = opts.duration || (opts.actionLabel ? 5000 : 2400);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), ms);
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
  const SOUND_GROUPS = [
    {
      label: 'Ultra-Soothing · Dog-Safe (Whisper)',
      items: [
        { id: 'felt-piano', name: 'Warm Felt Piano Chord' },
        { id: 'raindrop-marimba', name: 'Raindrop Wood Marimba' },
        { id: 'bamboo-wind', name: 'Bamboo Wind Chime' },
        { id: 'harp-breeze', name: 'Celtic Harp Breeze' },
        { id: 'zen', name: 'Zen Singing Bowl' }
      ]
    },
    {
      label: 'Warm & Melodic (Pomodoro & Gentle Wake)',
      items: [
        { id: 'kalimba-lullaby', name: 'Kalimba Lullaby' },
        { id: 'rhodes-dawn', name: 'Warm Rhodes Sunrise' },
        { id: 'acoustic-harmonics', name: 'Nylon Guitar Harmonics' },
        { id: 'san-marcos-creek', name: 'San Marcos Spring River Chime' }
      ]
    },
    {
      label: 'Mellow Grandfather (Soft-Attack, Dog-Friendly)',
      items: [
        { id: 'abbey-mellow', name: 'Abbey Velvet Chime (Ultra-Soft)' },
        { id: 'westminster-soft', name: 'Warm Parlor Westminster (Soft)' },
        { id: 'winchester-soft', name: 'Soft Cathedral Winchester (Mellow)' }
      ]
    },
    {
      label: 'Classic & Crisp',
      items: [
        { id: 'chime', name: 'Crystal Chime' },
        { id: 'bell', name: 'Horological Bell' },
        { id: 'pulse', name: 'Modern Pulse' },
        { id: 'winchester', name: 'Winchester Grandfather (Bold)' },
        { id: 'westminster', name: 'Westminster Big Ben (Bold)' }
      ]
    }
  ];

  const SOUND_FILES = {
    // Ultra-Soothing (Dog-Safe)
    'felt-piano': 'sounds/felt-piano.mp3',
    'raindrop-marimba': 'sounds/raindrop-marimba.mp3',
    'bamboo-wind': 'sounds/bamboo-wind.mp3',
    'harp-breeze': 'sounds/harp-breeze.mp3',
    zen: 'sounds/zen-bowl.mp3',
    // Warm & Melodic
    'kalimba-lullaby': 'sounds/kalimba-lullaby.mp3',
    'rhodes-dawn': 'sounds/rhodes-dawn.mp3',
    'acoustic-harmonics': 'sounds/acoustic-harmonics.mp3',
    'san-marcos-creek': 'sounds/san-marcos-creek.mp3',
    // Grandfather & Horological
    'abbey-mellow': 'sounds/abbey-mellow.mp3',
    'mantel-velvet-bong': 'sounds/mantel-velvet-bong.mp3',
    'westminster-soft': 'sounds/westminster-soft.mp3',
    'winchester-soft': 'sounds/winchester-soft.mp3',
    'bong-soft': 'sounds/grandfather-bong-soft.mp3',
    winchester: 'sounds/winchester-chime.mp3',
    westminster: 'sounds/westminster-chime.mp3',
    bong: 'sounds/grandfather-bong.mp3',
    // Classic
    chime: 'sounds/crystal-chime.mp3',
    bell: 'sounds/horological-bell.mp3',
    pulse: 'sounds/modern-pulse.mp3'
  };

  const GRANDFATHER_STYLES = new Set(['abbey-mellow', 'westminster-soft', 'winchester-soft', 'winchester', 'westminster']);

  const Synth = window.SuperClockSynth || { SYNTH_GROUPS: [], SYNTH_IDS: new Set(), getContext: () => null, stopAll: () => {}, playSynthTone: () => false, playMp3ViaWebAudio: async () => false };
  const ALL_SOUND_GROUPS = [...SOUND_GROUPS, ...(Synth.SYNTH_GROUPS || [])];

  function isValidSound(id) {
    return Boolean(SOUND_FILES[id] || Synth.SYNTH_IDS?.has(id));
  }

  function getSoundLabel(id) {
    for (const grp of ALL_SOUND_GROUPS) {
      const found = grp.items.find((x) => x.id === id);
      if (found) return found.name;
    }
    return id || 'Warm Felt Piano Chord';
  }

  function populateSoundSelects() {
    const selects = [els.chimeSelect, els.timerSoundSelect, els.timerSoundQuick, els.alarmSoundSelect].filter(Boolean);
    selects.forEach((sel) => {
      sel.innerHTML = '';
      ALL_SOUND_GROUPS.forEach((grp) => {
        const og = document.createElement('optgroup');
        og.label = grp.label;
        grp.items.forEach((item) => {
          const opt = document.createElement('option');
          opt.value = item.id;
          opt.textContent = item.name;
          og.appendChild(opt);
        });
        sel.appendChild(og);
      });
    });
    if (els.chimeSelect) els.chimeSelect.value = isValidSound(state.chimeType) ? state.chimeType : 'abbey-mellow';
    if (els.timerSoundSelect) els.timerSoundSelect.value = isValidSound(state.timerSound) ? state.timerSound : 'felt-piano';
    if (els.timerSoundQuick) els.timerSoundQuick.value = isValidSound(state.timerSound) ? state.timerSound : 'felt-piano';
    if (els.alarmSoundSelect) els.alarmSoundSelect.value = 'rhodes-dawn';
  }

  let alarmInterval = null;
  let alarmAutoStopTimeout = null;
  let activeAudios = [];
  let scheduledTimeouts = [];
  let fadeIntervals = [];
  let activeRingingAlarm = null;
  let snoozedAlarm = null;

  function ensureAudio() {
    Synth.getContext?.();
    return true;
  }

  function getMasterChimeGain() {
    return Math.max(0.1, Math.min(1, (state.chimeVolume ?? 80) / 100));
  }

  function stopActiveChimes() {
    Synth.stopAll?.();
    scheduledTimeouts.forEach((id) => clearTimeout(id));
    scheduledTimeouts = [];
    fadeIntervals.forEach((id) => clearInterval(id));
    fadeIntervals = [];
    activeAudios.forEach((a) => {
      try {
        a.pause();
        a.currentTime = 0;
      } catch { /* ignore */ }
    });
    activeAudios = [];
  }

  function playHtmlAudioFallback(src, targetVol, fadeMs) {
    const audio = new Audio(src);
    audio.volume = fadeMs > 0 ? Math.max(0.08, targetVol * 0.28) : targetVol;
    activeAudios.push(audio);

    let fadeId = null;
    if (fadeMs > 0) {
      const startTs = performance.now();
      const startVol = audio.volume;
      fadeId = setInterval(() => {
        const t = Math.min(1, (performance.now() - startTs) / fadeMs);
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
        if (t >= 1) {
          clearInterval(fadeId);
          fadeIntervals = fadeIntervals.filter((x) => x !== fadeId);
        }
      }, 50);
      fadeIntervals.push(fadeId);
    }

    audio.addEventListener('ended', () => {
      if (fadeId) {
        clearInterval(fadeId);
        fadeIntervals = fadeIntervals.filter((x) => x !== fadeId);
      }
      activeAudios = activeAudios.filter((x) => x !== audio);
    });
    audio.play().catch(() => {
      // Ultimate fallback: play a clean Web Audio chime so audio never fails silently
      Synth.playSynthTone?.('lullaby-bell', targetVol, fadeMs);
    });
    return audio;
  }

  function playSoundFile(key, volScale = 1.0, fadeMs = 0) {
    const src = SOUND_FILES[key];
    const targetVol = Math.max(0.05, Math.min(1, getMasterChimeGain() * volScale));
    if (!src) {
      Synth.playSynthTone?.(key, targetVol, fadeMs);
      return null;
    }
    // Primary path: Web Audio buffer decode (100% immune to Electron ASAR <audio> range bugs)
    if (typeof Synth.playMp3ViaWebAudio === 'function') {
      Synth.playMp3ViaWebAudio(src, targetVol, fadeMs).then((ok) => {
        if (!ok) playHtmlAudioFallback(src, targetVol, fadeMs);
      });
      return null;
    }
    return playHtmlAudioFallback(src, targetVol, fadeMs);
  }

  function playGrandfatherChime(style = 'abbey-mellow', quarter = 1, strikeHours = 0, useFade = state.gentleFade !== false, force = false) {
    if (state.muted && !force) return;
    ensureAudio();
    stopActiveChimes();
    const isVelvet = style === 'abbey-mellow';
    const isSoft = isVelvet || style === 'westminster-soft' || style === 'winchester-soft';
    const chimeKey = SOUND_FILES[style] ? style : 'abbey-mellow';
    const bongKey = isVelvet ? 'mantel-velvet-bong' : (isSoft ? 'bong-soft' : 'bong');
    const fadeMs = useFade ? 1000 : 0;
    playSoundFile(chimeKey, isSoft ? 0.92 : 1.0, fadeMs);

    if (strikeHours > 0) {
      const count = Math.max(1, Math.min(12, strikeHours));
      const chimeLeadMs = 4600;
      const bongSpacingMs = 2150;
      for (let i = 0; i < count; i++) {
        const tid = setTimeout(() => {
          playSoundFile(bongKey, isSoft ? 0.9 : 1.0, useFade ? 250 : 0);
        }, chimeLeadMs + i * bongSpacingMs);
        scheduledTimeouts.push(tid);
      }
    }
  }

  function playChime(type = state.chimeType, options = {}) {
    if (state.muted && !options.force) return;
    ensureAudio();
    const useFade = options.fadeIn !== undefined ? options.fadeIn : (state.gentleFade !== false);
    if (GRANDFATHER_STYLES.has(type)) {
      playGrandfatherChime(type, 1, options.strikeHours ?? 1, useFade, Boolean(options.force));
      return;
    }
    stopActiveChimes();
    const targetVol = Math.max(0.05, Math.min(1, getMasterChimeGain() * (options.volScale ?? 1.0)));
    const fadeMs = useFade ? (options.fadeMs || 900) : 0;
    if (Synth.SYNTH_IDS?.has(type)) {
      Synth.playSynthTone(type, targetVol, fadeMs);
      return;
    }
    const key = SOUND_FILES[type] ? type : 'felt-piano';
    playSoundFile(key, options.volScale ?? 1.0, fadeMs);
  }

  function isQuietHour(hr24) {
    return state.quietHours && (hr24 >= 22 || hr24 < 7);
  }

  function triggerScheduledClockChime(hr24, min) {
    if (isQuietHour(hr24)) return;
    const isGrandfather = GRANDFATHER_STYLES.has(state.chimeType);
    const gfStyle = isGrandfather ? state.chimeType : 'abbey-mellow';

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

  function triggerAlarmBanner(label, options = {}) {
    const kind = options.kind || 'timer';
    const soundKey = options.sound || (kind === 'timer' ? (state.timerSound || 'felt-piano') : (state.chimeType || 'rhodes-dawn'));
    const useFade = options.fadeIn !== undefined ? options.fadeIn : (state.gentleFade !== false);
    const snoozeMin = options.snoozeMin || 9;
    const maxRingMs = options.maxRingMs || Core.MAX_ALARM_RING_MS || (5 * 60 * 1000);
    const ringStartMs = Date.now();

    activeRingingAlarm = kind === 'alarm' ? {
      alarmId: options.alarmId || null,
      label,
      sound: soundKey,
      fadeIn: useFade,
      snoozeMin
    } : null;

    els.alarmTitle.textContent = kind === 'alarm' ? `${label || 'Alarm'}` : `${label} — Complete!`;
    if (els.alarmSub) {
      els.alarmSub.textContent = kind === 'alarm'
        ? `${options.timeText || ''} · ${getSoundLabel(soundKey)} · Auto-stops in 5m · Esc to Dismiss`
        : `${getSoundLabel(soundKey)} · Auto-stops in 5m · Esc to Dismiss`;
    }
    if (els.btnSnoozeAlarm) {
      if (kind === 'alarm') {
        els.btnSnoozeAlarm.textContent = `Snooze ${snoozeMin}m`;
        els.btnSnoozeAlarm.classList.remove('hidden');
      } else {
        els.btnSnoozeAlarm.classList.add('hidden');
      }
    }
    els.alarmBanner.classList.remove('hidden');

    const autoSilence = () => {
      const missedLabel = label || 'Alarm';
      dismissAlarm();
      showToast(`"${missedLabel}" auto-stopped after 5 min`, { duration: 6000 });
    };

    clearTimeout(alarmAutoStopTimeout);
    alarmAutoStopTimeout = setTimeout(autoSilence, maxRingMs);

    let ringCycle = 0;
    const ringOnce = () => {
      if (Date.now() - ringStartMs >= maxRingMs) {
        autoSilence();
        return;
      }
      ringCycle++;
      // Progressive dog-safe volume ramp across alarm cycles when Gentle Fade-In is on
      const cycleScale = useFade ? Math.min(1.0, 0.38 + (ringCycle - 1) * 0.22) : 1.0;
      const cycleFadeMs = useFade ? (ringCycle === 1 ? 2600 : 900) : 0;
      playChime(soundKey, { fadeIn: useFade, fadeMs: cycleFadeMs, volScale: cycleScale, strikeHours: 1 });
    };
    ringOnce();
    clearInterval(alarmInterval);
    const isLong = GRANDFATHER_STYLES.has(soundKey);
    alarmInterval = setInterval(ringOnce, isLong ? 8500 : 4800);
    renderAlarms();
  }

  function snoozeActiveAlarm() {
    if (!activeRingingAlarm) return;
    const mins = activeRingingAlarm.snoozeMin || 9;
    snoozedAlarm = {
      ...activeRingingAlarm,
      wakeAt: Date.now() + mins * 60000
    };
    const label = activeRingingAlarm.label || 'Alarm';
    dismissAlarm();
    showToast(`Snoozed "${label}" for ${mins} min`);
    updateNextAlarmHero();
  }

  function dismissAlarm() {
    els.alarmBanner.classList.add('hidden');
    clearInterval(alarmInterval);
    alarmInterval = null;
    clearTimeout(alarmAutoStopTimeout);
    alarmAutoStopTimeout = null;
    activeRingingAlarm = null;
    stopActiveChimes();
    timers.forEach((t) => { if (t.done) t.done = false; });
    renderTimerList();
    renderAlarms();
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
      els.weatherDesc.textContent = 'Offline · Local mode active';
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
    const idx = timers.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = { ...timers[idx], running: false };
    timers = timers.filter((x) => x.id !== id);
    if (selectedTimerId === id) selectedTimerId = timers[0]?.id ?? null;
    renderTimerList();
    updateHeroTimer();
    showToast(`Deleted "${removed.name}"`, {
      actionLabel: 'Undo',
      onAction: () => {
        timers.splice(Math.min(idx, timers.length), 0, removed);
        selectedTimerId = removed.id;
        renderTimerList();
        updateHeroTimer();
        showToast(`Restored "${removed.name}"`);
      }
    });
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
          triggerAlarmBanner(t.name, {
            kind: 'timer',
            sound: state.timerSound || 'felt-piano',
            fadeIn: state.gentleFade !== false
          });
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
          <span class="timer-item-name">${esc(t.name)}</span>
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
  const WorldMap = window.SuperWorldMap || null;
  let highlightedMapCity = '';
  let currentMapRegion = 'global';
  let currentMapSeason = 'now';
  let currentMapViewBox = [0, 0, 720, 360];

  function getWorldMapDate() {
    const base = new Date(Date.now() + worldOffsetMin * 60000);
    return Core.getSeasonPreviewDate ? Core.getSeasonPreviewDate(base, currentMapSeason) : base;
  }
  let routeMeasureActive = false;
  let routeOriginCity = null;
  let routeDestCity = null;

  let worldPlayRaf = null;
  let worldPlayLastTs = 0;

  function syncScrubberUi() {
    if (els.worldScrubber) els.worldScrubber.value = Math.round(worldOffsetMin);
    const rounded = Math.round(worldOffsetMin);
    if (rounded === 0) {
      if (els.scrubberLabel) els.scrubberLabel.textContent = 'Live Now';
      els.btnScrubberReset?.classList.add('hidden');
    } else {
      const sign = rounded > 0 ? '+' : '-';
      const abs = Math.abs(rounded);
      const h = Math.floor(abs / 60);
      const m = abs % 60;
      if (els.scrubberLabel) els.scrubberLabel.textContent = `${sign}${h}h ${m ? `${m}m` : ''}`;
      els.btnScrubberReset?.classList.remove('hidden');
    }
  }

  function stopWorldScrubberPlay() {
    if (worldPlayRaf) {
      cancelAnimationFrame(worldPlayRaf);
      worldPlayRaf = null;
    }
    worldPlayLastTs = 0;
    els.btnScrubberPlay?.classList.remove('active');
    els.btnScrubberPlay?.setAttribute('aria-pressed', 'false');
    if (els.btnScrubberPlay) els.btnScrubberPlay.textContent = '▶ Play 24h';
  }

  function toggleWorldScrubberPlay(forcePlay) {
    const shouldPlay = typeof forcePlay === 'boolean' ? forcePlay : !worldPlayRaf;
    if (!shouldPlay) {
      stopWorldScrubberPlay();
      return false;
    }
    els.btnScrubberPlay?.classList.add('active');
    els.btnScrubberPlay?.setAttribute('aria-pressed', 'true');
    if (els.btnScrubberPlay) els.btnScrubberPlay.textContent = '⏸ Pause';
    worldPlayLastTs = performance.now();
    const step = (ts) => {
      if (state.mode !== 'world') {
        stopWorldScrubberPlay();
        return;
      }
      const dtSec = Math.min(0.1, (ts - worldPlayLastTs) / 1000);
      worldPlayLastTs = ts;
      // 24 hours (1440 min) in 12 seconds = 120 min/sec
      worldOffsetMin += dtSec * 120;
      if (worldOffsetMin > 720) worldOffsetMin -= 1440;
      syncScrubberUi();
      renderWorldClock();
      worldPlayRaf = requestAnimationFrame(step);
    };
    worldPlayRaf = requestAnimationFrame(step);
    return true;
  }

  function exportWorldMapSvg() {
    if (!WorldMap?.exportSvg?.(els.worldMapSvg, Core.APP_VERSION || '1.16.0')) return false;
    setMapLayersOpen(false);
    showToast('Exported World Map SVG poster');
    return true;
  }

  function clearMapRoute() {
    routeMeasureActive = false;
    routeOriginCity = null;
    routeDestCity = null;
    els.btnMapRoute?.classList.remove('active');
    if (els.btnMapRoute) els.btnMapRoute.textContent = 'Measure Route';
    if (els.mapFlightArc) els.mapFlightArc.innerHTML = '';
  }

  function buildWorldMapGrid() {
    WorldMap?.buildGrid(els.mapGrid);
    WorldMap?.buildTzBands?.(els.mapTzBands);
  }

  function syncMapLayersIndicator() {
    const anyActive = Boolean(
      (els.mapTzBands && !els.mapTzBands.classList.contains('hidden')) ||
      (els.mapAnalemma && !els.mapAnalemma.classList.contains('hidden')) ||
      currentMapSeason !== 'now'
    );
    els.mapLayersDot?.classList.toggle('hidden', !anyActive);
  }

  function setMapLayersOpen(open) {
    if (!els.mapLayersMenu || !els.btnMapLayers) return;
    els.mapLayersMenu.classList.toggle('hidden', !open);
    els.btnMapLayers.classList.toggle('active', open);
    els.btnMapLayers.setAttribute('aria-expanded', String(open));
  }

  function toggleMapTzBands(forceState, persist = true) {
    if (!els.mapTzBands) return false;
    const show = typeof forceState === 'boolean' ? forceState : els.mapTzBands.classList.contains('hidden');
    els.mapTzBands.classList.toggle('hidden', !show);
    els.btnMapZones?.classList.toggle('active', show);
    els.btnMapZones?.setAttribute('aria-pressed', String(show));
    if (persist) {
      state.mapTzBands = show;
      saveState();
    }
    syncMapLayersIndicator();
    return show;
  }

  function toggleMapAnalemma(forceState, persist = true) {
    if (!els.mapAnalemma) return false;
    const show = typeof forceState === 'boolean' ? forceState : els.mapAnalemma.classList.contains('hidden');
    els.mapAnalemma.classList.toggle('hidden', !show);
    els.btnMapAnalemma?.classList.toggle('active', show);
    els.btnMapAnalemma?.setAttribute('aria-pressed', String(show));
    if (show) WorldMap?.renderAnalemma?.(els.mapAnalemma, getWorldMapDate(), Core);
    if (persist) {
      state.mapAnalemma = show;
      saveState();
    }
    syncMapLayersIndicator();
    return show;
  }

  function toggleMapHomeBeacon(forceState, persist = true) {
    const show = typeof forceState === 'boolean' ? forceState : !state.mapShowHome;
    state.mapShowHome = show;
    els.btnMapHome?.classList.toggle('active', show);
    els.btnMapHome?.setAttribute('aria-pressed', String(show));
    if (persist) saveState();
    renderWorldMap(getWorldMapDate());
    return show;
  }

  function syncProbeReticleScale() {
    WorldMap?.syncReticleScale?.(els, currentMapViewBox[2] / 720);
  }

  function renderWorldMap(now) {
    if (els.worldOverlapPill && Core.countBusinessHoursCities) {
      const { open, total } = Core.countBusinessHoursCities(state.worldCities, now);
      els.worldOverlapPill.textContent = `${open}/${total} Business Hrs`;
      els.worldOverlapPill.classList.toggle('good', total > 0 && open * 2 >= total);
    }
    WorldMap?.render({
      els,
      now,
      cities: state.worldCities,
      catalog: CITY_CATALOG,
      core: Core,
      loadScriptOnce,
      highlightCity: highlightedMapCity,
      zoomScale: currentMapViewBox[2] / 720,
      homeLoc: state.weatherLocation,
      showHome: state.mapShowHome !== false
    });
    if (els.mapAnalemma && !els.mapAnalemma.classList.contains('hidden')) {
      WorldMap?.renderAnalemma?.(els.mapAnalemma, now, Core, currentMapViewBox[2] / 720);
    }
    syncProbeReticleScale();
  }

  // ==================== NIGHT SKY PLANISPHERE ENGINE (Location-Based Astronomy) ====================
  let skyOffsetMin = 0;
  let skyPlayRaf = null;
  let skyPlayLastTs = 0;
  let skyHitTargets = [];

  function syncSkyScrubberUi() {
    if (els.skyScrubber) els.skyScrubber.value = Math.round(skyOffsetMin);
    const rounded = Math.round(skyOffsetMin);
    if (rounded === 0) {
      if (els.skyScrubberLabel) els.skyScrubberLabel.textContent = 'Live Now';
      els.btnSkyReset?.classList.add('hidden');
    } else {
      const sign = rounded > 0 ? '+' : '-';
      const abs = Math.abs(rounded);
      const h = Math.floor(abs / 60);
      const m = abs % 60;
      if (els.skyScrubberLabel) els.skyScrubberLabel.textContent = `${sign}${h}h ${m ? `${m}m` : ''}`;
      els.btnSkyReset?.classList.remove('hidden');
    }
  }

  function stopSkyPlay() {
    if (skyPlayRaf) {
      cancelAnimationFrame(skyPlayRaf);
      skyPlayRaf = null;
    }
    skyPlayLastTs = 0;
    els.btnSkyPlay?.classList.remove('active');
    els.btnSkyPlay?.setAttribute('aria-pressed', 'false');
    if (els.btnSkyPlay) els.btnSkyPlay.textContent = '▶ Play Night';
  }

  function toggleSkyPlay(forcePlay) {
    const shouldPlay = typeof forcePlay === 'boolean' ? forcePlay : !skyPlayRaf;
    if (!shouldPlay) {
      stopSkyPlay();
      return false;
    }
    els.btnSkyPlay?.classList.add('active');
    els.btnSkyPlay?.setAttribute('aria-pressed', 'true');
    if (els.btnSkyPlay) els.btnSkyPlay.textContent = '⏸ Pause';
    skyPlayLastTs = performance.now();
    const step = (ts) => {
      if (state.mode !== 'sky') {
        stopSkyPlay();
        return;
      }
      const dtSec = Math.min(0.1, (ts - skyPlayLastTs) / 1000);
      skyPlayLastTs = ts;
      skyOffsetMin += dtSec * 90; // 24h sky rotation in 16s
      if (skyOffsetMin > 720) skyOffsetMin -= 1440;
      syncSkyScrubberUi();
      renderNightSky();
      skyPlayRaf = requestAnimationFrame(step);
    };
    skyPlayRaf = requestAnimationFrame(step);
    return true;
  }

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
    return Core.computeLSTHours(date, lonDeg);
  }

  function raDecToAltAz(raHours, decDeg, latDeg, lstHours) {
    return Core.raDecToAltAz(raHours, decDeg, latDeg, lstHours);
  }

  function approxSunRaDec(date) {
    return Core.approxSunRaDec(date);
  }

  function approxMoonRaDec(date) {
    return Core.approxMoonRaDec(date);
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
    skyHitTargets = [];
    const starMap = new Map();
    STAR_CATALOG.forEach(([id, name, ra, dec, mag, color]) => {
      const hz = raDecToAltAz(ra, dec, lat, lst);
      if (hz.altDeg > 0) {
        const pt = project(hz.altDeg, hz.azDeg);
        starMap.set(id, { id, name, mag, color, ...pt, altDeg: hz.altDeg, azDeg: hz.azDeg });
        if (name) {
          skyHitTargets.push({ x: pt.x, y: pt.y, name, kind: `Star (mag ${mag.toFixed(1)})`, altDeg: hz.altDeg, azDeg: hz.azDeg });
        }
      }
    });

    // Reserve zenith crosshair box so star/constellation labels never collide with zenith
    const placedLabelBoxes = [{ x: cx - 10, y: cy - 10, w: 20, h: 20 }];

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
          const textUpper = c.name.toUpperCase();
          const tw = ctx.measureText(textUpper).width;
          const pos = Core.nudgeLabelPosition
            ? Core.nudgeLabelPosition(lx, ly, tw, 11, 'center', placedLabelBoxes, cx, cy, R)
            : { x: lx, y: ly };
          ctx.fillText(textUpper, pos.x, pos.y);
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
        const align = onRightHalf ? 'right' : 'left';
        ctx.textAlign = align;
        const tx = onRightHalf ? s.x - radius - 4 : s.x + radius + 4;
        const tw = ctx.measureText(s.name).width;
        const pos = Core.nudgeLabelPosition
          ? Core.nudgeLabelPosition(tx, s.y + 3, tw, 11, align, placedLabelBoxes, cx, cy, R)
          : { x: tx, y: s.y + 3 };
        ctx.fillText(s.name, pos.x, pos.y);
      }
    });

    // Draw bright naked-eye planets (Venus, Mars, Jupiter, Saturn) if above horizon
    if (Core.approxVisiblePlanets) {
      Core.approxVisiblePlanets(now).forEach((pl) => {
        const hz = raDecToAltAz(pl.ra, pl.dec, lat, lst);
        if (hz.altDeg <= 0) return;
        const pt = project(hz.altDeg, hz.azDeg);
        skyHitTargets.push({ x: pt.x, y: pt.y, name: pl.name, kind: 'Planet', altDeg: hz.altDeg, azDeg: hz.azDeg });
        const pg = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, pl.radius * 3.4);
        pg.addColorStop(0, pl.color);
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pl.radius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        if (pl.hasRing) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(-0.35);
          ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, pl.radius * 2.1, pl.radius * 0.65, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = pl.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pl.radius, 0, Math.PI * 2);
        ctx.fill();

        if (showLabels) {
          ctx.font = '700 10.5px Inter, sans-serif';
          ctx.fillStyle = pl.color;
          ctx.textAlign = 'left';
          const tw = ctx.measureText(pl.name).width;
          const pos = Core.nudgeLabelPosition
            ? Core.nudgeLabelPosition(pt.x + pl.radius + 5, pt.y + 3, tw, 11, 'left', placedLabelBoxes, cx, cy, R)
            : { x: pt.x + pl.radius + 5, y: pt.y + 3 };
          ctx.fillText(pl.name, pos.x, pos.y);
        }
      });
    }

    // Draw Moon if above horizon
    if (moonHz.altDeg > 0) {
      const mp = project(moonHz.altDeg, moonHz.azDeg);
      skyHitTargets.push({ x: mp.x, y: mp.y, name: 'Moon', kind: 'Lunar Orb', altDeg: moonHz.altDeg, azDeg: moonHz.azDeg });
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
    renderWorldMap(getWorldMapDate());

    if (!state.worldCities.length) {
      els.worldGrid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:32px 16px;">
          <div>No world cities pinned yet. Add a city above or restore the default global set.</div>
          <button type="button" class="btn secondary" id="btnRestoreDefaultCities">Restore Default Cities</button>
        </div>
      `;
      return;
    }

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

      const timeStr = `${getP('hour')}:${getP('minute')}${!state.is24h ? ` ${getP('dayPeriod')}` : ''}`;
      const safeName = esc(city.name);
      const safeMeta = esc(`${getP('weekday')}, ${city.tz.replace('_', ' ')}`);
      return `
        <div class="world-card" data-copy-city="${safeName}" data-copy-time="${esc(timeStr)}" data-copy-meta="${safeMeta}" title="Click to copy ${safeName} time">
          <div class="world-card-top">
            <div>
              <div class="world-city">${isDay ? '☀️' : '🌙'} ${safeName}</div>
              <div class="world-meta">${esc(getP('weekday'))} · ${dayDiff} · ${esc(city.tz.replace('_', ' '))}</div>
            </div>
            <div class="world-card-actions">
              <button class="icon-btn subtle world-fly" data-fly-city="${idx}" title="Zoom map to ${safeName} &amp; draw flight route from Home" aria-label="Locate ${safeName} on map">◎</button>
              <button class="icon-btn subtle world-remove" data-remove-city="${idx}" title="Remove city" aria-label="Remove ${safeName}">✕</button>
            </div>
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

  // ==================== SAN MARCOS 3D SUNDIAL & NOCTURNAL LUNAR MOONDIAL ====================
  const SAN_MARCOS = { name: 'San Marcos, TX', lat: 29.8833, lon: -97.9414 };
  let sdOffsetMin = 0;
  let sdPlayTimer = null;
  let sundial3d = null;
  let sundialLoadPromise = null;

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.dataset.lazySrc = src;
      s.addEventListener('load', () => {
        s.dataset.loaded = '1';
        resolve();
      }, { once: true });
      s.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      document.body.appendChild(s);
    });
  }

  function loadSundialEngine() {
    if (window.SuperSundial3D) return Promise.resolve();
    if (!sundialLoadPromise) {
      sundialLoadPromise = loadScriptOnce('vendor/three.min.js')
        .then(() => loadScriptOnce('sundial3d.js'))
        .catch((err) => {
          sundialLoadPromise = null;
          throw err;
        });
    }
    return sundialLoadPromise;
  }

  function ensureSundial3D() {
    if (!sundial3d && window.SuperSundial3D && els.sundial3dViewport) {
      try {
        sundial3d = new window.SuperSundial3D(els.sundial3dViewport);
      } catch {
        sundial3d = null;
      }
    }
    return sundial3d;
  }

  function stopSdPlay() {
    if (sdPlayTimer) {
      clearInterval(sdPlayTimer);
      sdPlayTimer = null;
    }
    if (els.btnSdPlay) {
      els.btnSdPlay.textContent = '▶ Play';
      els.btnSdPlay.classList.remove('active');
    }
  }

  function toggleSdPlay() {
    if (sdPlayTimer) {
      stopSdPlay();
      return;
    }
    if (els.btnSdPlay) {
      els.btnSdPlay.textContent = '⏸ Pause';
      els.btnSdPlay.classList.add('active');
    }
    els.btnSdScrubReset?.classList.remove('hidden');
    sdPlayTimer = setInterval(() => {
      sdOffsetMin += 5; // Smooth 24-hour sun & moon orbit sweep
      if (sdOffsetMin > 720) sdOffsetMin = -720;
      if (els.sdTimeScrub) els.sdTimeScrub.value = String(sdOffsetMin);
      updateSundial();
    }, 45);
  }

  function getSundialLocation() {
    if (state.sundialUseSanMarcos !== false) return SAN_MARCOS;
    const wl = state.weatherLocation;
    if (wl && Number.isFinite(wl.lat) && Number.isFinite(wl.lon)) {
      return { name: wl.name || 'Local', lat: wl.lat, lon: wl.lon };
    }
    return SAN_MARCOS;
  }

  function formatCoordDMS(val, posChar, negChar) {
    const abs = Math.abs(val);
    const deg = Math.floor(abs);
    const min = Math.round((abs - deg) * 60);
    return `${deg}°${pad2(min)}′${val >= 0 ? posChar : negChar}`;
  }

  function getEquationOfTimeMin(date) {
    const doy = getDayOfYear(date);
    const B = ((2 * Math.PI) / 365) * (doy - 81);
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }

  function formatHourDecimal(hours24) {
    const hNorm = ((hours24 % 24) + 24) % 24;
    const hr = Math.floor(hNorm);
    const min = Math.floor((hNorm - hr) * 60);
    if (state.is24h) return `${pad2(hr)}:${pad2(min)}`;
    const ampm = hr >= 12 ? 'PM' : 'AM';
    return `${hr % 12 || 12}:${pad2(min)} ${ampm}`;
  }

  function getLunarPhaseInfo(date) {
    const synodic = 29.53058867;
    const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
    const daysSince = (date.getTime() - knownNew) / 86400000;
    const age = ((daysSince % synodic) + synodic) % synodic;
    const phase = age / synodic;
    const illumPct = Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100);

    let phaseName = 'New Moon';
    if (phase < 0.03 || phase > 0.97) phaseName = 'New Moon';
    else if (phase < 0.22) phaseName = 'Waxing Crescent';
    else if (phase < 0.28) phaseName = 'First Quarter';
    else if (phase < 0.47) phaseName = 'Waxing Gibbous';
    else if (phase < 0.53) phaseName = 'Full Moon';
    else if (phase < 0.72) phaseName = 'Waning Gibbous';
    else if (phase < 0.78) phaseName = 'Last Quarter';
    else phaseName = 'Waning Crescent';

    return { illumPct, phaseName, age };
  }

  let sdSeason = 'now';

  function updateSundial(baseNow = new Date()) {
    if (!els.faceSundial) return;
    const shifted = sdOffsetMin ? new Date(baseNow.getTime() + sdOffsetMin * 60000) : baseNow;
    const now = Core.getSeasonPreviewDate ? Core.getSeasonPreviewDate(shifted, sdSeason) : shifted;
    const loc = getSundialLocation();
    const lst = computeLSTHours(now, loc.lon);

    // Real astronomical Sun & Moon positions for San Marcos, TX (or selected city)
    const sunEq = approxSunRaDec(now);
    const sunHor = raDecToAltAz(sunEq.ra, sunEq.dec, loc.lat, lst);
    const moonEq = approxMoonRaDec(now);
    const moonHor = raDecToAltAz(moonEq.ra, moonEq.dec, loc.lat, lst);

    const sunAlt = sunHor.altDeg;
    const sunAz = sunHor.azDeg;
    const moonAlt = moonHor.altDeg;
    const moonAz = moonHor.azDeg;

    const eotMin = getEquationOfTimeMin(now);
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    const solarHours = ((utcHours + loc.lon / 15 + eotMin / 60) % 24 + 24) % 24;
    const lunar = getLunarPhaseInfo(now);

    const isSunUp = sunAlt > -0.83;
    const modePref = state.sundialView || 'auto';
    const isLunar = modePref === 'lunar' || (modePref === 'auto' && !isSunUp);

    els.faceSundial.dataset.sundialMode = isLunar ? 'lunar' : 'solar';
    if (els.btnSdLocation) els.btnSdLocation.textContent = loc.name;

    const coordText = `${formatCoordDMS(loc.lat, 'N', 'S')} · ${formatCoordDMS(loc.lon, 'E', 'W')}`;
    const clockDec = now.getHours() + now.getMinutes() / 60;

    // Update 3D WebGL Sundial Scene
    const sd3 = ensureSundial3D();
    if (sd3) {
      sd3.updateAstronomy({
        latDeg: loc.lat,
        cityName: loc.name,
        coordText,
        sunAltDeg: sunAlt,
        sunAzDeg: sunAz,
        moonAltDeg: moonAlt,
        moonAzDeg: moonAz,
        moonIllumPct: lunar.illumPct,
        isLunar,
        clockHours12: (now.getHours() % 12) + now.getMinutes() / 60
      });
    }

    // Always fill in live HUD & telemetry (never blank / --)
    if (els.sdHudTime) {
      els.sdHudTime.textContent = sdOffsetMin
        ? `${formatHourDecimal(clockDec)} (Preview)`
        : formatHourDecimal(clockDec);
    }
    if (els.sdModeBadge) {
      els.sdModeBadge.textContent = isLunar
        ? (moonAlt > 0 ? 'LUNAR MOONDIAL' : 'NOCTURNAL DIAL')
        : (isSunUp ? '3D SOLAR DIAL' : 'AFTER SUNSET');
    }
    const eotSign = eotMin >= 0 ? '+' : '';
    if (els.sdSolarTime) {
      els.sdSolarTime.textContent = `Solar ${formatHourDecimal(solarHours)}`;
    }
    if (els.sdAltAz) {
      els.sdAltAz.textContent = `Sun ${Math.round(sunAlt)}° alt · ${Math.round(sunAz)}° az`;
    }
    if (els.sdMoonStat) {
      els.sdMoonStat.textContent = `Moon ${Math.round(moonAlt)}° alt · ${lunar.phaseName} (${lunar.illumPct}%)`;
    }
    if (els.sdEot) {
      els.sdEot.textContent = `EoT ${eotSign}${eotMin.toFixed(1)}m`;
    }
  }

  // ==================== ALARM CLOCK ENGINE ====================
  const DAY_SHORT = Core.DAY_SHORT || ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function formatAlarmTime(hhmm) {
    return Core.formatAlarmTime(hhmm, state.is24h);
  }

  function formatRepeatDays(days) {
    return Core.formatRepeatDays(days);
  }

  function getNextTriggerDateForAlarm(alarm, now = new Date()) {
    return Core.getNextTriggerDateForAlarm(alarm, now);
  }

  function formatCountdownMs(ms) {
    return Core.formatCountdownMs(ms);
  }

  function updateNextAlarmHero(now = new Date()) {
    if (!els.nextAlarmTime) return;
    const enabledCount = (state.alarms || []).filter((a) => a.enabled).length;
    if (els.alarmBadge) {
      els.alarmBadge.textContent = String(enabledCount + (snoozedAlarm ? 1 : 0));
      els.alarmBadge.classList.toggle('hidden', enabledCount === 0 && !snoozedAlarm);
    }
    if (els.alarmCountLabel) {
      els.alarmCountLabel.textContent = `${enabledCount} active`;
    }

    let best = null;
    if (snoozedAlarm && snoozedAlarm.wakeAt > now.getTime()) {
      best = {
        date: new Date(snoozedAlarm.wakeAt),
        label: `${snoozedAlarm.label || 'Alarm'} (Snoozed)`,
        sound: snoozedAlarm.sound
      };
    }
    (state.alarms || []).forEach((alarm) => {
      const d = getNextTriggerDateForAlarm(alarm, now);
      if (d && (!best || d.getTime() < best.date.getTime())) {
        best = { date: d, label: alarm.label || 'Alarm', sound: alarm.sound };
      }
    });

    if (!best) {
      els.nextAlarmTime.textContent = '--:--';
      els.nextAlarmMeta.textContent = 'No alarms armed';
      els.nextAlarmCountdown.textContent = 'Add an alarm below for gentle, dog-safe wake-ups';
      return;
    }

    const hhmm = `${pad2(best.date.getHours())}:${pad2(best.date.getMinutes())}`;
    const dayLabel = best.date.toDateString() === now.toDateString()
      ? 'Today'
      : DAY_SHORT[best.date.getDay()];
    els.nextAlarmTime.textContent = formatAlarmTime(hhmm);
    els.nextAlarmMeta.textContent = `${dayLabel} · ${best.label} · ${getSoundLabel(best.sound)}`;
    els.nextAlarmCountdown.textContent = formatCountdownMs(best.date.getTime() - now.getTime());
  }

  const QUICK_ALARM_PRESETS = [
    { time: '07:00', label: 'Gentle Sunrise Wake', days: [1, 2, 3, 4, 5], sound: 'rhodes-dawn', fadeIn: true, snoozeMin: 9, meta: 'Weekdays · Rhodes Dawn · Dog-safe' },
    { time: '08:00', label: 'Morning Walk', days: [0, 1, 2, 3, 4, 5, 6], sound: 'san-marcos-creek', fadeIn: true, snoozeMin: 5, meta: 'Daily · San Marcos Creek · Gentle' },
    { time: '12:30', label: 'Midday Stretch Break', days: [1, 2, 3, 4, 5], sound: 'felt-piano', fadeIn: true, snoozeMin: 5, meta: 'Weekdays · Felt Piano · Gentle' }
  ];

  function renderAlarms() {
    if (!els.alarmList) return;
    const list = [...(state.alarms || [])].sort((a, b) => String(a.time).localeCompare(String(b.time)));
    if (!list.length) {
      els.alarmList.innerHTML = `
        <div class="alarm-empty-wrap">
          <div class="alarm-empty-copy">
            <strong>No alarms armed yet</strong>
            Create a custom alarm on the left, or arm a 1-click gentle wake preset below.
          </div>
          <div class="alarm-quick-presets">
            ${QUICK_ALARM_PRESETS.map((p, i) => `
              <button type="button" class="alarm-preset-card" data-quick-alarm="${i}">
                <span class="alarm-preset-time">${formatAlarmTime(p.time)}</span>
                <span class="alarm-preset-title">${p.label}</span>
                <span class="alarm-preset-sub">${p.meta}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
      updateNextAlarmHero();
      return;
    }

    els.alarmList.innerHTML = list.map((a) => {
      const isRinging = activeRingingAlarm && activeRingingAlarm.alarmId === a.id;
      return `
        <div class="alarm-card ${a.enabled ? '' : 'disabled'} ${isRinging ? 'ringing' : ''}">
          <div class="alarm-card-main">
            <div class="alarm-card-time">${formatAlarmTime(a.time)}</div>
            <div class="alarm-card-label">${esc(a.label || 'Alarm')}</div>
            <div class="alarm-card-tags">
              <span class="alarm-tag">${esc(formatRepeatDays(a.days))}</span>
              <span class="alarm-tag">${esc(getSoundLabel(a.sound))}</span>
              ${a.fadeIn ? '<span class="alarm-tag soft">Gentle Fade</span>' : ''}
              <span class="alarm-tag">Snooze ${a.snoozeMin || 9}m</span>
            </div>
          </div>
          <div class="alarm-card-actions">
            <button class="icon-btn subtle" data-preview-alarm="${a.id}" title="Preview sound">▶</button>
            <label class="alarm-switch" title="${a.enabled ? 'Disable alarm' : 'Enable alarm'}">
              <input type="checkbox" data-toggle-alarm="${a.id}" ${a.enabled ? 'checked' : ''} />
              <span class="alarm-slider"></span>
            </label>
            <button class="icon-btn subtle" data-del-alarm="${a.id}" title="Delete alarm">✕</button>
          </div>
        </div>
      `;
    }).join('');
    updateNextAlarmHero();
  }

  function addAlarm({ time, label, days, sound, fadeIn, snoozeMin }) {
    if (!Array.isArray(state.alarms)) state.alarms = [];
    const alarm = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      time: time || '07:00',
      label: (label || '').trim() || 'Alarm',
      days: Array.isArray(days) ? days : [],
      sound: sound || 'rhodes-dawn',
      fadeIn: fadeIn !== false,
      snoozeMin: Number(snoozeMin) || 9,
      enabled: true,
      lastTriggeredKey: ''
    };
    state.alarms.push(alarm);
    saveState();
    renderAlarms();
    showToast(`Alarm set for ${formatAlarmTime(alarm.time)}`);
  }

  function checkAlarms(now) {
    // Check snoozed alarm first
    if (snoozedAlarm && now.getTime() >= snoozedAlarm.wakeAt) {
      const fired = snoozedAlarm;
      snoozedAlarm = null;
      triggerAlarmBanner(`${fired.label} (Snooze)`, {
        kind: 'alarm',
        alarmId: fired.alarmId,
        sound: fired.sound,
        fadeIn: fired.fadeIn,
        snoozeMin: fired.snoozeMin,
        timeText: formatAlarmTime(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`)
      });
      return;
    }

    const hhmm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const triggerKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${hhmm}`;
    const todayDow = now.getDay();
    let changed = false;

    (state.alarms || []).forEach((alarm) => {
      if (!alarm.enabled) return;
      if (alarm.time !== hhmm) return;
      if (alarm.lastTriggeredKey === triggerKey) return;
      const days = Array.isArray(alarm.days) ? alarm.days : [];
      if (days.length > 0 && !days.includes(todayDow)) return;

      alarm.lastTriggeredKey = triggerKey;
      if (days.length === 0) {
        alarm.enabled = false;
      }
      changed = true;

      triggerAlarmBanner(alarm.label || 'Alarm', {
        kind: 'alarm',
        alarmId: alarm.id,
        sound: alarm.sound || 'rhodes-dawn',
        fadeIn: alarm.fadeIn !== false,
        snoozeMin: alarm.snoozeMin || 9,
        timeText: formatAlarmTime(alarm.time)
      });
    });

    if (changed) {
      saveState();
      renderAlarms();
    }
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

      // Micro Pill: show ringing alarm, or running timer countdown, or live clock
      const runningTimer = timers.find((t) => t.running);
      if (activeRingingAlarm) {
        els.microTime.textContent = activeRingingAlarm.label.slice(0, 12).toUpperCase();
        els.microTimerLabel.textContent = 'ALARM';
        els.microTimerLabel.classList.remove('hidden');
      } else if (runningTimer) {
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
      checkAlarms(now);
      if (state.face === 'sundial' && state.mode === 'clock') {
        updateSundial(now);
      }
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
      updateNextAlarmHero(now);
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
  let lastFocusBeforeOverlay = null;
  function rememberOverlayFocus() {
    if (document.activeElement && document.activeElement !== document.body) {
      lastFocusBeforeOverlay = document.activeElement;
    }
  }
  function restoreOverlayFocus() {
    const el = lastFocusBeforeOverlay;
    lastFocusBeforeOverlay = null;
    if (el && typeof el.focus === 'function' && document.contains(el)) {
      el.focus();
    }
  }

  function setDrawerOpen(open) {
    if (open) rememberOverlayFocus();
    els.drawer.classList.toggle('open', open);
    els.drawer.setAttribute('aria-hidden', String(!open));
    els.btnSettings.classList.toggle('active', open);
    els.btnSettings.setAttribute('aria-expanded', String(open));
    if (!open) restoreOverlayFocus();
  }

  function setHelpOpen(open) {
    if (open) rememberOverlayFocus();
    els.helpModal.classList.toggle('hidden', !open);
    els.helpModal.setAttribute('aria-hidden', String(!open));
    els.btnHelp?.classList.toggle('active', open);
    if (open) {
      els.drawer.classList.remove('open');
      els.drawer.setAttribute('aria-hidden', 'true');
      els.btnSettings.classList.remove('active');
      els.helpSearchInput.value = '';
      filterHelp('');
      setTimeout(() => els.helpSearchInput.focus(), 60);
    } else {
      restoreOverlayFocus();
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

  function applyMuted(muted, notify = false) {
    state.muted = Boolean(muted);
    if (state.muted) stopActiveChimes();
    if (els.chkMuted) els.chkMuted.checked = state.muted;
    els.pillMuted?.classList.toggle('hidden', !state.muted);
    saveState();
    if (notify) showToast(state.muted ? 'Audio muted (Q to unmute)' : 'Audio unmuted');
  }

  function applyGrandfatherDial(dialKey) {
    const key = GRANDFATHER_DIALS[dialKey] ? dialKey : 'westminster';
    state.grandfatherDial = key;
    const dial = GRANDFATHER_DIALS[key];
    if (els.faceGrandfather) els.faceGrandfather.dataset.gfDial = key;
    if (els.gfDialImg && state.face === 'grandfather') {
      els.gfDialImg.setAttribute('href', dial.img);
    }
    els.gfDialBtns.forEach((b) => {
      const isAct = b.dataset.gfDial === key;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', String(isAct));
    });
    saveState();
  }

  function applyFace(face) {
    state.face = face;
    els.faceChips.forEach((c) => {
      const isAct = c.dataset.face === face;
      c.classList.toggle('active', isAct);
      c.setAttribute('aria-pressed', String(isAct));
    });
    els.clockFaces.forEach((f) => f.classList.toggle('active', f.id === `face-${face}`));
    if (face === 'grandfather' && els.gfDialImg) {
      const dial = GRANDFATHER_DIALS[state.grandfatherDial] || GRANDFATHER_DIALS.westminster;
      if (els.gfDialImg.getAttribute('href') !== dial.img) {
        els.gfDialImg.setAttribute('href', dial.img);
      }
    }
    if (face === 'sundial') {
      loadSundialEngine()
        .then(() => {
          if (state.face !== 'sundial') return;
          const sd3 = ensureSundial3D();
          updateSundial();
          if (sd3) setTimeout(() => sd3.resize(), 30);
        })
        .catch(() => {
          showToast('3D Sundial unavailable in this browser');
        });
    }
    saveState();
  }

  function applyMode(mode) {
    state.mode = mode;
    els.modeBtns.forEach((b) => {
      const isAct = b.dataset.mode === mode;
      b.classList.toggle('active', isAct);
      if (isAct) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    els.views.forEach((v) => v.classList.toggle('active', v.id === `view-${mode}`));
    if (mode === 'alarms') renderAlarms();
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

    // Sundial & Lunar Moondial Controls
    els.sdSeasonBtns?.forEach((b) => b.addEventListener('click', () => {
      sdSeason = b.dataset.sdSeason || 'now';
      els.sdSeasonBtns.forEach((x) => {
        const isAct = x === b;
        x.classList.toggle('active', isAct);
        x.setAttribute('aria-pressed', String(isAct));
      });
      updateSundial(new Date());
    }));

    els.sdModeBtns?.forEach((b) => b.addEventListener('click', () => {
      stopSdPlay();
      const nextView = b.dataset.sdView || 'auto';
      state.sundialView = nextView;
      els.sdModeBtns.forEach((x) => x.classList.toggle('active', x === b));

      // If user clicks "Solar" after sunset while on Live time, jump to 2:00 PM daylight preview so the gnomon shadow is immediately visible!
      if (nextView === 'solar' && sdOffsetMin === 0) {
        const now = new Date();
        const loc = getSundialLocation();
        const sunEq = approxSunRaDec(now);
        const sunHor = raDecToAltAz(sunEq.ra, sunEq.dec, loc.lat, computeLSTHours(now, loc.lon));
        if (sunHor.altDeg <= 0) {
          const target2pm = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0, 0);
          sdOffsetMin = Math.max(-720, Math.min(720, Math.round((target2pm.getTime() - now.getTime()) / 60000)));
          if (els.sdTimeScrub) els.sdTimeScrub.value = String(sdOffsetMin);
          els.btnSdScrubReset?.classList.remove('hidden');
          showToast('After sunset — previewing 2:00 PM daylight shadow (click Live to reset)');
        }
      } else if (nextView === 'auto' && sdOffsetMin !== 0) {
        sdOffsetMin = 0;
        if (els.sdTimeScrub) els.sdTimeScrub.value = '0';
        els.btnSdScrubReset?.classList.add('hidden');
      }

      saveState();
      updateSundial();
    }));
    els.btnSdOrbit?.addEventListener('click', () => {
      const sd3 = ensureSundial3D();
      if (!sd3) return;
      const next = !sd3.autoOrbit;
      sd3.setAutoOrbit(next);
      els.btnSdOrbit.classList.toggle('active', next);
      showToast(next ? '3D Auto-Orbit enabled' : '3D Auto-Orbit paused');
    });
    els.sundial3dViewport?.addEventListener('dblclick', () => {
      sundial3d?.resetCamera();
      showToast('3D Camera reset');
    });
    els.btnSdLocation?.addEventListener('click', () => {
      state.sundialUseSanMarcos = state.sundialUseSanMarcos === false;
      saveState();
      updateSundial();
      const loc = getSundialLocation();
      showToast(`3D Sundial location: ${loc.name}`);
    });
    els.btnSdPlay?.addEventListener('click', toggleSdPlay);
    els.sdTimeScrub?.addEventListener('input', (e) => {
      stopSdPlay();
      sdOffsetMin = Number(e.target.value) || 0;
      els.btnSdScrubReset?.classList.toggle('hidden', sdOffsetMin === 0);
      updateSundial();
    });
    els.btnSdScrubReset?.addEventListener('click', () => {
      stopSdPlay();
      sdOffsetMin = 0;
      if (els.sdTimeScrub) els.sdTimeScrub.value = 0;
      els.btnSdScrubReset.classList.add('hidden');
      updateSundial();
    });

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
      renderAlarms();
      if (state.face === 'sundial') updateSundial();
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
      playChime(state.chimeType, { strikeHours: 0, force: true });
      showToast(`Previewing: ${getSoundLabel(state.chimeType)}`);
    });
    els.btnPreviewHour?.addEventListener('click', () => {
      const style = GRANDFATHER_STYLES.has(state.chimeType) ? state.chimeType : 'abbey-mellow';
      playGrandfatherChime(style, 2, 3, state.gentleFade !== false, true);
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
      playChime(state.chimeType, { force: true });
    });
    const syncTimerSound = (val) => {
      state.timerSound = val;
      if (els.timerSoundSelect) els.timerSoundSelect.value = val;
      if (els.timerSoundQuick) els.timerSoundQuick.value = val;
      saveState();
      playChime(val, { force: true });
      showToast(`Timer tone: ${getSoundLabel(val)}`);
    };
    els.timerSoundSelect?.addEventListener('change', (e) => syncTimerSound(e.target.value));
    els.timerSoundQuick?.addEventListener('change', (e) => syncTimerSound(e.target.value));
    els.chkGentleFade?.addEventListener('change', (e) => {
      state.gentleFade = e.target.checked;
      saveState();
      showToast(state.gentleFade ? 'Gentle Fade-In enabled (dog-safe ramp)' : 'Gentle Fade-In disabled');
    });
    els.chkMuted?.addEventListener('change', (e) => applyMuted(e.target.checked, true));
    els.pillMuted?.addEventListener('click', () => applyMuted(false, true));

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
    els.btnTestChime.addEventListener('click', () => {
      const snd = els.timerSoundQuick?.value || state.timerSound || 'felt-piano';
      playChime(snd, { force: true, fadeMs: 500 });
      showToast(`${state.muted ? 'Previewing (Muted): ' : 'Playing: '}${getSoundLabel(snd)}`);
    });
    els.btnSnoozeAlarm?.addEventListener('click', snoozeActiveAlarm);
    els.btnDismissAlarm.addEventListener('click', dismissAlarm);

    // Alarm Clock UI Events
    const syncDayPresetHighlight = () => {
      const activeDays = [];
      els.alarmDayPills?.forEach((p) => { if (p.classList.contains('active')) activeDays.push(Number(p.dataset.day)); });
      const key = activeDays.length === 0 ? 'once'
        : activeDays.length === 7 ? 'daily'
        : (activeDays.length === 5 && activeDays.every((d) => d >= 1 && d <= 5)) ? 'weekdays'
        : '';
      els.alarmDayPresets?.forEach((b) => b.classList.toggle('active', b.dataset.dayPreset === key));
    };
    els.alarmDayPills?.forEach((pill) => {
      pill.addEventListener('click', () => {
        pill.classList.toggle('active');
        syncDayPresetHighlight();
      });
    });
    els.alarmDayPresets?.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.dayPreset;
        els.alarmDayPills.forEach((pill) => {
          const d = Number(pill.dataset.day);
          if (preset === 'once') pill.classList.remove('active');
          else if (preset === 'weekdays') pill.classList.toggle('active', d >= 1 && d <= 5);
          else if (preset === 'daily') pill.classList.add('active');
        });
        syncDayPresetHighlight();
      });
    });
    els.btnPreviewAlarmSound?.addEventListener('click', () => {
      const snd = els.alarmSoundSelect?.value || 'rhodes-dawn';
      const fade = els.alarmFadeInput ? els.alarmFadeInput.checked : true;
      playChime(snd, { fadeIn: fade, fadeMs: 650, force: true });
      showToast(`${state.muted ? 'Previewing (Muted): ' : 'Playing: '}${getSoundLabel(snd)}`);
    });
    els.alarmCreateForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      ensureAudio();
      const days = [];
      els.alarmDayPills.forEach((p) => {
        if (p.classList.contains('active')) days.push(Number(p.dataset.day));
      });
      addAlarm({
        time: els.alarmTimeInput?.value || '07:00',
        label: els.alarmLabelInput?.value || '',
        days,
        sound: els.alarmSoundSelect?.value || 'rhodes-dawn',
        fadeIn: els.alarmFadeInput ? els.alarmFadeInput.checked : true,
        snoozeMin: Number(els.alarmSnoozeInput?.value) || 9
      });
      if (els.alarmLabelInput) els.alarmLabelInput.value = '';
    });
    els.alarmList?.addEventListener('click', (e) => {
      const quick = e.target.closest('[data-quick-alarm]');
      if (quick) {
        ensureAudio();
        const preset = QUICK_ALARM_PRESETS[Number(quick.dataset.quickAlarm)];
        if (preset) addAlarm(preset);
        return;
      }
      const del = e.target.closest('[data-del-alarm]');
      if (del) {
        const id = Number(del.dataset.delAlarm);
        const idx = (state.alarms || []).findIndex((a) => a.id === id);
        if (idx === -1) return;
        const removed = state.alarms[idx];
        state.alarms = state.alarms.filter((a) => a.id !== id);
        saveState();
        renderAlarms();
        showToast(`Deleted alarm (${formatAlarmTime(removed.time)})`, {
          actionLabel: 'Undo',
          onAction: () => {
            state.alarms.splice(Math.min(idx, state.alarms.length), 0, removed);
            saveState();
            renderAlarms();
            showToast(`Restored alarm (${formatAlarmTime(removed.time)})`);
          }
        });
        return;
      }
      const prev = e.target.closest('[data-preview-alarm]');
      if (prev) {
        const id = Number(prev.dataset.previewAlarm);
        const alarm = (state.alarms || []).find((a) => a.id === id);
        if (alarm) {
          playChime(alarm.sound, { fadeIn: alarm.fadeIn !== false, fadeMs: 650, force: true });
          showToast(`${state.muted ? 'Previewing (Muted): ' : 'Playing: '}${getSoundLabel(alarm.sound)}`);
        }
      }
    });
    els.alarmList?.addEventListener('change', (e) => {
      const tog = e.target.closest('[data-toggle-alarm]');
      if (!tog) return;
      const id = Number(tog.dataset.toggleAlarm);
      const alarm = (state.alarms || []).find((a) => a.id === id);
      if (!alarm) return;
      alarm.enabled = tog.checked;
      saveState();
      renderAlarms();
      showToast(alarm.enabled ? `Armed ${formatAlarmTime(alarm.time)}` : `Paused ${formatAlarmTime(alarm.time)}`);
    });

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
      stopWorldScrubberPlay();
      worldOffsetMin = Number(e.target.value);
      syncScrubberUi();
      renderWorldClock();
    });
    els.btnScrubberPlay?.addEventListener('click', () => {
      const playing = toggleWorldScrubberPlay();
      showToast(playing ? 'Animating 24h solar rotation' : 'Paused solar animation');
    });
    els.btnScrubberReset.addEventListener('click', () => {
      stopWorldScrubberPlay();
      worldOffsetMin = 0;
      syncScrubberUi();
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
    els.worldGrid.addEventListener('pointerover', (e) => {
      const card = e.target.closest('[data-copy-city]');
      const next = card ? card.dataset.copyCity : '';
      if (next !== highlightedMapCity) {
        highlightedMapCity = next;
        renderWorldMap(new Date(Date.now() + worldOffsetMin * 60000));
      }
    });
    els.worldGrid.addEventListener('pointerleave', () => {
      if (highlightedMapCity) {
        highlightedMapCity = '';
        renderWorldMap(new Date(Date.now() + worldOffsetMin * 60000));
      }
    });

    els.worldGrid.addEventListener('click', (e) => {
      if (e.target.closest('#btnRestoreDefaultCities')) {
        state.worldCities = structuredClone(DEFAULT_STATE.worldCities);
        saveState();
        renderWorldClock();
        showToast('Default world cities restored');
        return;
      }
      const flyBtn = e.target.closest('[data-fly-city]');
      if (flyBtn) {
        const idx = Number(flyBtn.dataset.flyCity);
        const city = state.worldCities[idx];
        const cat = city && Core.findCityInCatalog ? Core.findCityInCatalog(city, CITY_CATALOG) : null;
        if (!cat) return;
        highlightedMapCity = city.name;
        if (Core.focusCityViewBox) {
          const vb = Core.focusCityViewBox(cat.lat, cat.lon, 2.4);
          glideToViewBox(vb);
        }
        renderWorldMap(getWorldMapDate());
        const hl = state.weatherLocation;
        let msg = `Located ${city.name} on map`;
        if (hl && Number.isFinite(hl.lat) && Number.isFinite(hl.lon) && Core.haversineKm(hl.lat, hl.lon, cat.lat, cat.lon) > 50) {
          const res = WorldMap?.renderFlightArc(els.mapFlightArc, { name: hl.name, lat: hl.lat, lon: hl.lon }, { name: city.name, lat: cat.lat, lon: cat.lon }, Core, currentMapViewBox[2] / 720);
          if (res) {
            routeDestCity = { name: city.name, lat: cat.lat, lon: cat.lon };
            if (els.btnMapRoute) els.btnMapRoute.textContent = 'Clear Route';
            msg = `Located ${city.name} · ${Math.round(res.mi).toLocaleString()} mi (~${res.flight}) from Home`;
          }
        }
        els.worldMapCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        showToast(msg);
        return;
      }
      const btn = e.target.closest('[data-remove-city]');
      if (btn) {
        const idx = Number(btn.dataset.removeCity);
        const removed = state.worldCities[idx];
        if (!removed) return;
        state.worldCities.splice(idx, 1);
        saveState();
        renderWorldClock();
        showToast(`Removed ${removed.name}`, {
          actionLabel: 'Undo',
          onAction: () => {
            state.worldCities.splice(Math.min(idx, state.worldCities.length), 0, removed);
            saveState();
            renderWorldClock();
            showToast(`Restored ${removed.name}`);
          }
        });
        return;
      }
      const card = e.target.closest('[data-copy-city]');
      if (card) {
        const { copyCity, copyTime, copyMeta } = card.dataset;
        const text = `${copyCity}: ${copyTime} (${copyMeta})`;
        navigator.clipboard?.writeText(text).catch(() => {});
        showToast(`Copied ${copyCity}: ${copyTime}`);
      }
    });

    function setWorldScrubberOffset(offsetMin) {
      worldOffsetMin = Number(offsetMin) || 0;
      if (els.worldScrubber) els.worldScrubber.value = String(worldOffsetMin);
      if (worldOffsetMin === 0) {
        els.scrubberLabel.textContent = 'Live Now';
        els.btnScrubberReset.classList.add('hidden');
      } else {
        const sign = worldOffsetMin > 0 ? '+' : '-';
        const abs = Math.abs(worldOffsetMin);
        const h = Math.floor(abs / 60);
        const m = abs % 60;
        els.scrubberLabel.textContent = `${sign}${h}h${m ? ` ${m}m` : ''}`;
        els.btnScrubberReset.classList.remove('hidden');
      }
      renderWorldClock();
    }

    function jumpToBestMeetingOverlap() {
      if (!state.worldCities.length || !Core.findBestMeetingOffset) return;
      const best = Core.findBestMeetingOffset(state.worldCities, new Date());
      setWorldScrubberOffset(best.offsetMin);
      const label = els.scrubberLabel?.textContent || 'Live Now';
      showToast(`Best overlap: ${label} (${best.open}/${best.total} Business Hrs)`);
    }

    els.btnBestOverlap?.addEventListener('click', jumpToBestMeetingOverlap);

    function copyAllWorldTimes() {
      if (!state.worldCities.length) return showToast('No world cities to copy');
      const now = new Date(Date.now() + worldOffsetMin * 60000);
      const label = els.scrubberLabel?.textContent || 'Live Now';
      const summary = Core.formatMeetingTimesSummary(state.worldCities, now, state.is24h, label);
      navigator.clipboard?.writeText(summary).catch(() => {});
      showToast(`Copied ${state.worldCities.length} city times (${label})`);
    }
    els.btnCopyWorldTimes?.addEventListener('click', copyAllWorldTimes);

    const positionMapTooltip = (clientX, clientY, htmlContent, interactive = false) => {
      if (!els.worldMapTooltip || !els.worldMapCard) return;
      const rect = els.worldMapCard.getBoundingClientRect();
      const relX = Math.max(70, Math.min(rect.width - 70, clientX - rect.left));
      const relY = Math.max(52, clientY - rect.top);
      els.worldMapTooltip.innerHTML = htmlContent;
      els.worldMapTooltip.classList.toggle('interactive', interactive);
      els.worldMapTooltip.style.left = `${relX.toFixed(0)}px`;
      els.worldMapTooltip.style.top = `${relY.toFixed(0)}px`;
      els.worldMapTooltip.classList.remove('hidden');
    };

    els.worldMapTooltip?.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy-coords]');
      if (copyBtn) {
        const coords = copyBtn.getAttribute('data-copy-coords');
        if (coords) {
          navigator.clipboard?.writeText(coords).catch(() => {});
          showToast(`Copied coordinates: ${coords}`);
        }
        return;
      }
      const pinBtn = e.target.closest('[data-pin-nearest]');
      if (!pinBtn) return;
      const tz = pinBtn.getAttribute('data-pin-tz');
      const name = pinBtn.getAttribute('data-pin-nearest');
      if (!tz || !name) return;
      if (!state.worldCities.some((c) => c.name === name && c.tz === tz)) {
        state.worldCities.push({ name, tz });
        saveState();
        renderWorldClock();
        showToast(`Pinned ${name} from map`);
      } else {
        showToast(`${name} is already pinned`);
      }
      els.worldMapTooltip.classList.add('hidden');
    });

    els.mapCityPins?.addEventListener('pointermove', (e) => {
      const pin = e.target.closest('.map-pin-hit');
      if (!pin) return;
      const name = pin.getAttribute('data-map-city');
      const tz = pin.getAttribute('data-map-tz') || 'UTC';
      const lat = Number(pin.getAttribute('data-map-lat'));
      const lon = Number(pin.getAttribute('data-map-lon'));
      const alt = Number(pin.getAttribute('data-map-alt') || 0);
      const isDay = pin.getAttribute('data-map-day') === '1';
      const now = new Date(Date.now() + worldOffsetMin * 60000);
      const timeStr = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: !state.is24h
      }).format(now);
      let distPart = '';
      const hl = state.weatherLocation;
      if (hl && Number.isFinite(hl.lat) && Number.isFinite(hl.lon) && Number.isFinite(lat) && Number.isFinite(lon) && Core.haversineKm) {
        const mi = Math.round(Core.haversineKm(hl.lat, hl.lon, lat, lon) * 0.621371);
        if (mi > 35) distPart = ` · ${mi.toLocaleString()} mi from Home`;
      }
      positionMapTooltip(
        e.clientX,
        e.clientY,
        `${isDay ? '☀️' : '🌙'} ${esc(name)} · <strong>${esc(timeStr)}</strong><span class="tt-sub">Sun ${alt >= 0 ? '+' : ''}${alt.toFixed(0)}°${distPart} · Click to copy</span>`
      );
    });

    els.mapCityPins?.addEventListener('pointerleave', () => {
      els.worldMapTooltip?.classList.add('hidden');
    });

    // Interactive Subsolar Sun & Sub-Lunar Moon hover tooltips
    els.mapSunCore?.addEventListener('pointermove', (e) => {
      if (!Core.computeSubsolar) return;
      const { declDeg, subLon } = Core.computeSubsolar(getWorldMapDate());
      const coord = `${Math.abs(declDeg).toFixed(1)}°${declDeg >= 0 ? 'N' : 'S'}, ${Math.abs(subLon).toFixed(1)}°${subLon >= 0 ? 'E' : 'W'}`;
      positionMapTooltip(
        e.clientX,
        e.clientY,
        `☀️ Subsolar Zenith · <strong>${esc(coord)}</strong><span class="tt-sub">Sun directly overhead (90°) · True Solar Noon</span>`
      );
    });
    els.mapSunCore?.addEventListener('pointerleave', () => {
      els.worldMapTooltip?.classList.add('hidden');
    });

    els.mapMoonCore?.addEventListener('pointermove', (e) => {
      if (!Core.computeSublunar) return;
      const dt = getWorldMapDate();
      const moon = Core.computeSublunar(dt);
      const lunar = Core.computeLunarInfo ? Core.computeLunarInfo(dt) : null;
      const coord = `${Math.abs(moon.lat).toFixed(1)}°${moon.lat >= 0 ? 'N' : 'S'}, ${Math.abs(moon.lon).toFixed(1)}°${moon.lon >= 0 ? 'E' : 'W'}`;
      const phaseMeta = lunar ? `${esc(lunar.name)} · ${Math.round(lunar.illum)}% lit · ` : '';
      positionMapTooltip(
        e.clientX,
        e.clientY,
        `🌙 Sub-Lunar Zenith · <strong>${esc(coord)}</strong><span class="tt-sub">${phaseMeta}Moon directly overhead</span>`
      );
    });
    els.mapMoonCore?.addEventListener('pointerleave', () => {
      els.worldMapTooltip?.classList.add('hidden');
    });

    const syncMapZoomPill = (vb) => {
      if (!els.btnMapZoomReset) return;
      const isZoomed = vb && vb[2] < 719;
      els.btnMapZoomReset.classList.toggle('hidden', !isZoomed);
      if (isZoomed) {
        const z = (720 / vb[2]).toFixed(1);
        els.btnMapZoomReset.textContent = `${z}× ↺`;
      }
    };

    const setCustomViewBox = (vb) => {
      WorldMap?.cancelViewBoxAnim?.();
      const prevW = currentMapViewBox[2];
      currentMapViewBox = vb;
      els.worldMapSvg?.setAttribute('viewBox', vb.join(' '));
      const isZoomed = vb[2] < 719;
      els.worldMapSvg?.classList.toggle('zoomed', isZoomed);
      syncMapZoomPill(vb);
      if (!isZoomed) {
        currentMapRegion = 'global';
        els.mapRegionBtns?.forEach((b) => {
          const isAct = b.dataset.mapRegion === 'global';
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', String(isAct));
        });
      }
      if (Math.abs(vb[2] - prevW) > 0.5) {
        renderWorldMap(getWorldMapDate());
      }
    };

    const glideToViewBox = (targetVb) => {
      const startVb = [...currentMapViewBox];
      if (!WorldMap?.animateViewBox) {
        setCustomViewBox(targetVb);
        return;
      }
      WorldMap.animateViewBox(els.worldMapSvg, startVb, targetVb, Core, {
        durationMs: 220,
        onFrame: (vb) => {
          currentMapViewBox = vb;
        },
        onDone: (vb) => {
          currentMapViewBox = vb;
          els.worldMapSvg?.classList.toggle('zoomed', vb[2] < 719);
          syncMapZoomPill(vb);
          renderWorldMap(getWorldMapDate());
        }
      });
    };

    const applyMapRegion = (regionKey) => {
      currentMapRegion = (Core.MAP_REGIONS && Core.MAP_REGIONS[regionKey]) ? regionKey : 'global';
      const targetVb = (Core.MAP_REGIONS?.[currentMapRegion]?.vb) || [0, 0, 720, 360];
      els.mapRegionBtns?.forEach((b) => {
        const isAct = b.dataset.mapRegion === currentMapRegion;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', String(isAct));
      });
      glideToViewBox(targetVb);
    };

    els.btnMapZoomReset?.addEventListener('click', () => {
      applyMapRegion('global');
      els.worldMapTooltip?.classList.add('hidden');
      showToast('Map reset to Global view');
    });

    // Smooth wheel zoom (centered on pointer) + drag-to-pan + double-click reset
    let mapPanning = false;
    let mapDidDrag = false;
    let mapPanStart = { x: 0, y: 0, vb: [0, 0, 720, 360] };

    els.worldMapSvg?.addEventListener('wheel', (e) => {
      if (!Core.zoomViewBox || !Core.clientPointToSvgCoords) return;
      e.preventDefault();
      const rect = els.worldMapSvg.getBoundingClientRect();
      const anchor = Core.clientPointToSvgCoords(e.clientX, e.clientY, rect, currentMapViewBox);
      const factor = e.deltaY < 0 ? 0.82 : 1.22;
      const nextVb = Core.zoomViewBox(currentMapViewBox, factor, anchor.x, anchor.y);
      setCustomViewBox(nextVb);
      els.worldMapTooltip?.classList.add('hidden');
    }, { passive: false });

    els.worldMapSvg?.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.map-pin-hit')) return;
      if (currentMapViewBox[2] >= 719) return;
      mapPanning = true;
      mapDidDrag = false;
      mapPanStart = { x: e.clientX, y: e.clientY, vb: [...currentMapViewBox] };
      els.worldMapSvg.classList.add('panning');
    });

    window.addEventListener('pointermove', (e) => {
      if (!mapPanning || !els.worldMapSvg || !Core.panViewBox) return;
      const dxPx = e.clientX - mapPanStart.x;
      const dyPx = e.clientY - mapPanStart.y;
      if (Math.hypot(dxPx, dyPx) > 4) mapDidDrag = true;
      const rect = els.worldMapSvg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.min(rect.width / mapPanStart.vb[2], rect.height / mapPanStart.vb[3]);
      const nextVb = Core.panViewBox(mapPanStart.vb, -dxPx / scale, -dyPx / scale);
      setCustomViewBox(nextVb);
    });

    window.addEventListener('pointerup', () => {
      if (!mapPanning) return;
      mapPanning = false;
      els.worldMapSvg?.classList.remove('panning');
    });

    els.worldMapSvg?.addEventListener('dblclick', (e) => {
      if (e.target.closest('.map-pin-hit')) return;
      applyMapRegion('global');
      els.worldMapTooltip?.classList.add('hidden');
      showToast('Map reset to Global view');
    });

    // Full keyboard pan/zoom accessibility when World Map SVG is focused
    els.worldMapSvg?.addEventListener('keydown', (e) => {
      if (!Core.zoomViewBox || !Core.panViewBox) return;
      const [vx, vy, vw, vh] = currentMapViewBox;
      const cx = vx + vw / 2;
      const cy = vy + vh / 2;
      const step = Math.max(12, vw * 0.14);
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.zoomViewBox(currentMapViewBox, 0.78, cx, cy));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.zoomViewBox(currentMapViewBox, 1.28, cx, cy));
      } else if (e.key === '0') {
        e.preventDefault();
        e.stopPropagation();
        applyMapRegion('global');
        showToast('Map reset to Global view');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.panViewBox(currentMapViewBox, -step, 0));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.panViewBox(currentMapViewBox, step, 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.panViewBox(currentMapViewBox, 0, -step));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setCustomViewBox(Core.panViewBox(currentMapViewBox, 0, step));
      }
    });

    els.mapRegionBtns?.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyMapRegion(btn.dataset.mapRegion);
        els.worldMapTooltip?.classList.add('hidden');
      });
    });

    els.btnMapLayers?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = els.mapLayersMenu && !els.mapLayersMenu.classList.contains('hidden');
      setMapLayersOpen(!isOpen);
    });

    document.addEventListener('click', (e) => {
      if (els.mapLayersMenu && !els.mapLayersMenu.classList.contains('hidden') && !e.target.closest('#mapLayersWrap')) {
        setMapLayersOpen(false);
      }
    });

    const jumpToHomeGoldenHour = () => {
      const hl = state.weatherLocation;
      if (!hl || !Core.findNextGoldenHourOffsetMin) return;
      stopWorldScrubberPlay();
      const res = Core.findNextGoldenHourOffsetMin(hl.lat, hl.lon, new Date());
      if (!res) {
        showToast('No Golden Hour sunset within ±12h (polar extreme)');
        return;
      }
      worldOffsetMin = res.offsetMin;
      syncScrubberUi();
      renderWorldClock();
      setMapLayersOpen(false);
      showToast(`Jumped to ${hl.name} Golden Hour (Sun +${res.altDeg.toFixed(1)}°)`);
    };

    const resetWorldMapAll = () => {
      stopWorldScrubberPlay();
      worldOffsetMin = 0;
      syncScrubberUi();
      currentMapSeason = 'now';
      els.mapSeasonBtns?.forEach((b) => {
        const isAct = b.dataset.mapSeason === 'now';
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', String(isAct));
      });
      clearMapRoute();
      highlightedMapCity = '';
      els.mapProbeGroup?.classList.add('hidden');
      els.mapAntipodeGroup?.classList.add('hidden');
      els.worldMapTooltip?.classList.add('hidden');
      applyMapRegion('global');
      syncMapLayersIndicator();
      setMapLayersOpen(false);
      renderWorldClock();
      showToast('World Map reset to live Global view');
    };

    els.btnMapGoldenHour?.addEventListener('click', jumpToHomeGoldenHour);
    els.btnMapResetAll?.addEventListener('click', resetWorldMapAll);

    els.btnExportMapSvg?.addEventListener('click', () => {
      exportWorldMapSvg();
    });

    els.btnMapZones?.addEventListener('click', () => {
      const shown = toggleMapTzBands();
      showToast(shown ? 'UTC timezone bands shown (15° meridian strips)' : 'UTC timezone bands hidden');
    });

    els.btnMapAnalemma?.addEventListener('click', () => {
      const shown = toggleMapAnalemma();
      showToast(shown ? 'Annual Solar Analemma shown for current UTC time' : 'Solar Analemma hidden');
    });

    els.btnMapHome?.addEventListener('click', () => {
      const shown = toggleMapHomeBeacon();
      showToast(shown ? `Home beacon shown (${state.weatherLocation?.name || 'Home'})` : 'Home beacon hidden');
    });

    els.mapSeasonBtns?.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentMapSeason = btn.dataset.mapSeason || 'now';
        els.mapSeasonBtns?.forEach((b) => {
          const isAct = b.dataset.mapSeason === currentMapSeason;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', String(isAct));
        });
        syncMapLayersIndicator();
        els.worldMapTooltip?.classList.add('hidden');
        renderWorldMap(getWorldMapDate());
      });
    });

    els.worldMapSvg?.addEventListener('click', (e) => {
      if (mapDidDrag) { mapDidDrag = false; return; }
      if (e.target.closest('.map-pin-hit')) return;
      if (!els.worldMapSvg || !Core.xyToLonLat) return;
      const rect = els.worldMapSvg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const { x: svgX, y: svgY } = Core.clientPointToSvgCoords
        ? Core.clientPointToSvgCoords(e.clientX, e.clientY, rect, currentMapViewBox)
        : { x: ((e.clientX - rect.left) / rect.width) * 720, y: ((e.clientY - rect.top) / rect.height) * 360 };
      const { lon, lat } = Core.xyToLonLat(svgX, svgY, 720, 360);
      const now = getWorldMapDate();
      const info = Core.inspectEarthPoint(lat, lon, now);
      if (els.mapProbeGroup && els.mapProbeRing && els.mapProbeDot) {
        els.mapProbeRing.setAttribute('cx', svgX.toFixed(1));
        els.mapProbeRing.setAttribute('cy', svgY.toFixed(1));
        els.mapProbeDot.setAttribute('cx', svgX.toFixed(1));
        els.mapProbeDot.setAttribute('cy', svgY.toFixed(1));
        els.mapProbeGroup.classList.remove('hidden');
      }
      syncProbeReticleScale();
      let antiPart = '';
      if (Core.computeAntipode && Core.lonLatToXY && els.mapAntipodeGroup && els.mapAntipodeRing && els.mapAntipodeDot) {
        const anti = Core.computeAntipode(lat, lon);
        const aPt = Core.lonLatToXY(anti.lon, anti.lat, 720, 360);
        els.mapAntipodeRing.setAttribute('cx', aPt.x.toFixed(1));
        els.mapAntipodeRing.setAttribute('cy', aPt.y.toFixed(1));
        els.mapAntipodeDot.setAttribute('cx', aPt.x.toFixed(1));
        els.mapAntipodeDot.setAttribute('cy', aPt.y.toFixed(1));
        els.mapAntipodeGroup.classList.remove('hidden');
        antiPart = ` · Antipode ${esc(anti.coordStr)}`;
      }
      const icon = info.phase === 'Daylight' ? '☀️' : info.phase === 'Twilight' ? '🌇' : '🌙';
      const sunSpan = info.sunrise24 !== '--:--' ? ` · 🌅 ${info.sunrise24}–${info.sunset24}` : '';
      const nearest = Core.findNearestCity ? Core.findNearestCity(lat, lon, CITY_CATALOG, 2500) : null;
      const alreadyPinned = nearest && state.worldCities.some((c) => c.name === nearest.city.name);
      const pinBtnHtml = (nearest && !alreadyPinned)
        ? `<button type="button" class="tt-pin-btn" data-pin-nearest="${esc(nearest.city.name)}" data-pin-tz="${esc(nearest.city.tz)}" title="Add ${esc(nearest.city.name)} (${nearest.km} km away) to World Clock">+ Pin ${esc(nearest.city.name)}</button>`
        : '';
      const copyBtnHtml = `<button type="button" class="tt-pin-btn" data-copy-coords="${lat.toFixed(2)}, ${lon.toFixed(2)}" title="Copy decimal latitude, longitude">📋</button>`;
      positionMapTooltip(
        e.clientX,
        e.clientY,
        `${icon} ${esc(info.coordStr)} · <strong>${esc(info.solarTime24)}</strong>${pinBtnHtml}${copyBtnHtml}<span class="tt-sub">${info.phase} · Solar ${info.altDeg >= 0 ? '+' : ''}${info.altDeg.toFixed(1)}° · Day ${esc(info.dayLengthStr)}${sunSpan}${antiPart}</span>`,
        true
      );
    });

    els.btnMapRoute?.addEventListener('click', () => {
      if (routeMeasureActive || routeDestCity) {
        clearMapRoute();
        els.worldMapTooltip?.classList.add('hidden');
        showToast('Route cleared');
      } else {
        routeMeasureActive = true;
        routeOriginCity = null;
        routeDestCity = null;
        els.btnMapRoute.classList.add('active');
        els.btnMapRoute.textContent = 'Cancel Route';
        showToast('Click two city pins on the map to measure great-circle route');
      }
    });

    els.mapCityPins?.addEventListener('click', (e) => {
      const pin = e.target.closest('.map-pin-hit');
      if (!pin) return;
      const name = pin.getAttribute('data-map-city');
      const tz = pin.getAttribute('data-map-tz') || 'UTC';
      const lat = Number(pin.getAttribute('data-map-lat'));
      const lon = Number(pin.getAttribute('data-map-lon'));

      if (routeMeasureActive || e.shiftKey) {
        if (!routeOriginCity) {
          routeOriginCity = { name, lat, lon };
          showToast(`Route origin: ${name} — now click destination pin`);
          return;
        }
        if (routeOriginCity.name === name) return;
        routeDestCity = { name, lat, lon };
        routeMeasureActive = false;
        els.btnMapRoute?.classList.remove('active');
        if (els.btnMapRoute) els.btnMapRoute.textContent = 'Clear Route';
        const res = WorldMap?.renderFlightArc(els.mapFlightArc, routeOriginCity, routeDestCity, Core);
        if (res) {
          const miFmt = Math.round(res.mi).toLocaleString();
          const kmFmt = Math.round(res.km).toLocaleString();
          positionMapTooltip(
            e.clientX,
            e.clientY,
            `✈️ ${esc(routeOriginCity.name)} ↔ ${esc(routeDestCity.name)} · <strong>~${esc(res.flight)}</strong><span class="tt-sub">${miFmt} mi (${kmFmt} km) great-circle</span>`
          );
          showToast(`${routeOriginCity.name} ↔ ${routeDestCity.name}: ${miFmt} mi (~${res.flight})`);
        }
        return;
      }

      const now = new Date(Date.now() + worldOffsetMin * 60000);
      const timeStr = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: !state.is24h
      }).format(now);
      navigator.clipboard?.writeText(`${name}: ${timeStr} (${tz.replace('_', ' ')})`).catch(() => {});
      showToast(`Copied ${name}: ${timeStr}`);
    });

    // Night Sky Scrubber, Play Rotation & Star/Planet Inspector
    els.skyScrubber.addEventListener('input', (e) => {
      stopSkyPlay();
      skyOffsetMin = Number(e.target.value);
      syncSkyScrubberUi();
      renderNightSky();
    });
    els.btnSkyPlay?.addEventListener('click', () => {
      const playing = toggleSkyPlay();
      showToast(playing ? 'Animating 24h Night Sky rotation' : 'Paused Night Sky animation');
    });
    els.btnSkyReset.addEventListener('click', () => {
      stopSkyPlay();
      skyOffsetMin = 0;
      syncSkyScrubberUi();
      renderNightSky();
    });
    els.chkConstLines.addEventListener('change', renderNightSky);
    els.chkSkyLabels.addEventListener('change', renderNightSky);

    const inspectSkyAtPointer = (e) => {
      if (!els.skyCanvas || !els.skyInspectPill || !skyHitTargets.length) return;
      const rect = els.skyCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = ((e.clientX - rect.left) / rect.width) * els.skyCanvas.width;
      const sy = ((e.clientY - rect.top) / rect.height) * els.skyCanvas.height;
      let best = null;
      let bestDist = 20;
      for (const t of skyHitTargets) {
        const d = Math.hypot(t.x - sx, t.y - sy);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
      if (best) {
        els.skyInspectPill.innerHTML = `✨ <strong>${esc(best.name)}</strong> · ${esc(best.kind)} · Alt ${best.altDeg.toFixed(0)}° / Az ${best.azDeg.toFixed(0)}°`;
        els.skyInspectPill.classList.remove('hidden');
      } else {
        els.skyInspectPill.classList.add('hidden');
      }
    };
    els.skyCanvas?.addEventListener('pointermove', inspectSkyAtPointer);
    els.skyCanvas?.addEventListener('click', inspectSkyAtPointer);
    els.skyCanvas?.addEventListener('pointerleave', () => {
      els.skyInspectPill?.classList.add('hidden');
    });

    // ==================== HOROLOGICAL COMMAND PALETTE ====================
    let cmdSelectedIdx = 0;
    let cmdCurrentItems = [];

    function parseQuickTimerQuery(raw) {
      return Core.parseQuickTimerQuery ? Core.parseQuickTimerQuery(raw) : null;
    }

    function parseQuickAlarmQuery(raw) {
      return Core.parseQuickAlarmQuery ? Core.parseQuickAlarmQuery(raw) : null;
    }

    function getBaseCommands() {
      const cmds = [
        // Modes
        { title: 'Clock View', sub: 'Main horological display', cat: 'Mode', kbd: '1', run: () => applyMode('clock') },
        { title: 'Alarm Clock', sub: 'Gentle dog-safe wake-ups & daily alarms', cat: 'Mode', kbd: '2', run: () => applyMode('alarms') },
        { title: 'Timers & Pomodoro', sub: 'Multi-timer countdown workbench', cat: 'Mode', kbd: '3', run: () => applyMode('timers') },
        { title: 'Stopwatch', sub: 'Precision lap & split timing', cat: 'Mode', kbd: '4', run: () => applyMode('stopwatch') },
        { title: 'World Clock & Solar Map', sub: 'Follow-the-sun terminator & cities', cat: 'Mode', kbd: '5', run: () => applyMode('world') },
        { title: 'Night Sky Planisphere', sub: 'Overhead stars & constellations', cat: 'Mode', kbd: '6', run: () => applyMode('sky') },
        // Clock Faces
        { title: 'Chronograph Face', sub: '60fps hi-beat Swiss dial & day progress', cat: 'Face', run: () => { applyMode('clock'); applyFace('chrono'); } },
        { title: 'Kinetic Flip Face', sub: '3D split-flap digital timepiece', cat: 'Face', run: () => { applyMode('clock'); applyFace('flip'); } },
        { title: 'Orbital Solar Face', sub: 'Concentric luminous time rings', cat: 'Face', run: () => { applyMode('clock'); applyFace('orbital'); } },
        { title: 'Editorial Face', sub: 'Minimalist typographic readout', cat: 'Face', run: () => { applyMode('clock'); applyFace('editorial'); } },
        { title: 'Word Matrix Face', sub: 'Illuminated prose clock', cat: 'Face', run: () => { applyMode('clock'); applyFace('word'); } },
        { title: 'Grandfather Clock Face', sub: '7 English & heritage dials', cat: 'Face', kbd: 'G', run: () => { applyMode('clock'); applyFace('grandfather'); } },
        { title: '3D Sundial & Lunar Moondial', sub: 'Interactive WebGL San Marcos dial', cat: 'Face', run: () => { applyMode('clock'); applyFace('sundial'); } },
        // Heritage Dials
        ...Object.entries(GRANDFATHER_DIALS).map(([key, d]) => ({
          title: `Dial: ${d.name}`,
          sub: 'Switch Grandfather heritage dial',
          cat: 'Dial',
          run: () => { applyMode('clock'); applyFace('grandfather'); applyGrandfatherDial(key); showToast(`Grandfather: ${d.name}`); }
        })),
        // Themes
        ...['obsidian', 'braun', 'cyber', 'solaris', 'arctic'].map((t) => ({
          title: `Theme: ${t.charAt(0).toUpperCase() + t.slice(1)}`,
          sub: 'Switch color palette',
          cat: 'Theme',
          run: () => { applyTheme(t); showToast(`Theme: ${t.toUpperCase()}`); }
        })),
        // Actions & Toggles
        { title: state.muted ? 'Unmute All Audio' : 'Mute All Audio', sub: 'Silence or restore chimes & alarms', cat: 'Audio', kbd: 'Q', run: () => applyMuted(!state.muted, true) },
        { title: state.dockCollapsed ? 'Show Info Dock' : 'Hide Info Dock', sub: 'Expand or collapse bottom telemetry cards', cat: 'View', kbd: 'I', run: () => { applyDockCollapsed(!state.dockCollapsed); showToast(state.dockCollapsed ? 'Info Cards Collapsed' : 'Info Cards Expanded'); } },
        { title: 'Toggle Always on Top', sub: 'Pin floating window above other apps', cat: 'Window', kbd: 'P', run: () => els.btnPin.click() },
        { title: 'Toggle Keep Screen Awake', sub: 'Prevent display sleep', cat: 'Window', kbd: 'K', run: () => els.btnAwake.click() },
        { title: 'Cycle Window Size', sub: 'Micro Pill / Compact / Standard / Zen', cat: 'Window', kbd: 'M', run: () => els.btnSizeCycle.click() },
        { title: 'Open Settings', sub: 'Appearance, chimes, weather location', cat: 'App', kbd: 'S', run: () => setDrawerOpen(true) },
        { title: 'Open Help Center', sub: 'Guides, FAQ & keyboard shortcuts', cat: 'App', kbd: '?', run: () => setHelpOpen(true) },
        // Quick Timers
        { title: 'Start Pomodoro (25m)', sub: 'Jump to Timers & start 25-minute focus', cat: 'Timer', run: () => { ensureAudio(); applyMode('timers'); addTimer('Pomodoro Focus', 1500, true); showToast('Started 25m Pomodoro Focus'); } },
        { title: 'Start Short Break (5m)', sub: 'Jump to Timers & start 5-minute break', cat: 'Timer', run: () => { ensureAudio(); applyMode('timers'); addTimer('Short Break', 300, true); showToast('Started 5m Short Break'); } },
        { title: 'Find Best Meeting Window', sub: 'Glide World Map scrubber to peak Business Hours overlap', cat: 'World', run: () => { applyMode('world'); jumpToBestMeetingOverlap(); } },
        { title: 'Play / Pause 24h Solar Animation', sub: 'Animate solar terminator & Moon sweep across 24 hours', cat: 'World', run: () => { applyMode('world'); const p = toggleWorldScrubberPlay(); showToast(p ? 'Animating 24h solar rotation' : 'Paused solar animation'); } },
        { title: 'Toggle UTC Timezone Bands', sub: 'Show or hide 24-hour 15° meridian strips on World Map', cat: 'World', run: () => { applyMode('world'); const shown = toggleMapTzBands(); showToast(shown ? 'UTC timezone bands shown' : 'UTC timezone bands hidden'); } },
        { title: 'Toggle Annual Solar Analemma', sub: 'Show or hide figure-8 annual Sun path on World Map', cat: 'World', run: () => { applyMode('world'); const shown = toggleMapAnalemma(); showToast(shown ? 'Solar Analemma shown' : 'Solar Analemma hidden'); } },
        { title: 'Jump World Map to Home Golden Hour', sub: 'Glide Time Scrubber to your local sunset Golden Hour', cat: 'World', run: () => { applyMode('world'); jumpToHomeGoldenHour(); } },
        { title: 'Reset World Map View & Overlays', sub: 'Return zoom, season, scrubber, route & probe to live Global defaults', cat: 'World', run: () => { applyMode('world'); resetWorldMapAll(); } },
        { title: 'Export World Map SVG Poster', sub: 'Download current World Map view as standalone vector SVG', cat: 'World', run: () => { applyMode('world'); exportWorldMapSvg(); } },
        { title: 'Play / Pause Night Sky Rotation', sub: 'Animate 24-hour overhead stars, constellations & planets', cat: 'Sky', run: () => { applyMode('sky'); const p = toggleSkyPlay(); showToast(p ? 'Animating 24h Night Sky rotation' : 'Paused Night Sky animation'); } },
        { title: 'Copy All World / Meeting Times', sub: 'Copy all pinned cities at current scrubber offset', cat: 'World', run: () => copyAllWorldTimes() }
      ];
      return cmds;
    }

    function renderCommandPalette() {
      if (!els.cmdList || !els.cmdInput) return;
      const q = els.cmdInput.value.trim();
      const ql = q.toLowerCase();
      const base = getBaseCommands();
      const quickTimer = q ? parseQuickTimerQuery(q) : null;
      const quickAlarm = q ? parseQuickAlarmQuery(q) : null;
      const matched = ql
        ? base.filter((c) => `${c.title} ${c.sub} ${c.cat}`.toLowerCase().includes(ql))
        : base;

      cmdCurrentItems = [];
      if (quickAlarm) {
        const niceTime = formatAlarmTime(quickAlarm.time);
        cmdCurrentItems.push({
          title: `Set Gentle Alarm — ${niceTime} ("${quickAlarm.label}")`,
          sub: 'Instant dog-safe fade-in alarm (Rhodes Dawn)',
          cat: 'Quick Alarm',
          kbd: '↵',
          run: () => {
            ensureAudio();
            applyMode('alarms');
            addAlarm({
              time: quickAlarm.time,
              label: quickAlarm.label,
              days: [],
              sound: 'rhodes-dawn',
              fadeIn: true,
              snoozeMin: 9
            });
          }
        });
      }
      if (quickTimer) {
        cmdCurrentItems.push({
          title: `Start ${quickTimer.durText} Timer — "${quickTimer.label}"`,
          sub: 'Instant natural-language countdown',
          cat: 'Quick Timer',
          kbd: '↵',
          run: () => {
            ensureAudio();
            applyMode('timers');
            addTimer(quickTimer.label, quickTimer.totalSec, true);
            showToast(`Started ${quickTimer.durText} timer: ${quickTimer.label}`);
          }
        });
      }
      // Dynamic World City Quick-Add (e.g. "add phoenix" or typing a city name)
      const cityQuery = ql.replace(/^add\s+/, '').trim();
      if (cityQuery.length >= 2) {
        const cityMatches = CITY_CATALOG.filter((c) =>
          c.name.toLowerCase().includes(cityQuery) &&
          !state.worldCities.some((w) => w.name.toLowerCase() === c.name.toLowerCase())
        ).slice(0, 3);
        cityMatches.forEach((c) => {
          cmdCurrentItems.push({
            title: `Add World City: ${c.name}`,
            sub: `${c.tz.replace('_', ' ')} · Pin on Solar World Map`,
            cat: 'World City',
            run: () => {
              state.worldCities.push({ name: c.name, tz: c.tz });
              saveState();
              applyMode('world');
              showToast(`Added ${c.name} to World Clock`);
            }
          });
        });
      }
      cmdCurrentItems.push(...matched.slice(0, 14));
      cmdSelectedIdx = Math.max(0, Math.min(cmdSelectedIdx, Math.max(0, cmdCurrentItems.length - 1)));

      if (els.cmdCount) els.cmdCount.textContent = `${cmdCurrentItems.length} result${cmdCurrentItems.length === 1 ? '' : 's'}`;
      if (!cmdCurrentItems.length) {
        els.cmdList.innerHTML = '<div class="cmd-empty">No matching command. Try typing <strong>5m tea</strong> or a face, dial, or theme name.</div>';
        return;
      }
      els.cmdList.innerHTML = cmdCurrentItems.map((c, idx) => `
        <button type="button" class="cmd-item ${idx === cmdSelectedIdx ? 'selected' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === cmdSelectedIdx}">
          <div class="cmd-item-main">
            <span class="cmd-item-title">${esc(c.title)}</span>
            <span class="cmd-item-sub">${esc(c.sub)}</span>
          </div>
          <div class="cmd-item-right">
            <span class="cmd-badge">${esc(c.cat)}</span>
            ${c.kbd ? `<kbd class="cmd-esc-hint">${esc(c.kbd)}</kbd>` : ''}
          </div>
        </button>
      `).join('');
    }

    function setCmdPaletteOpen(open) {
      if (!els.cmdPalette) return;
      if (open) rememberOverlayFocus();
      els.cmdPalette.classList.toggle('hidden', !open);
      els.cmdPalette.setAttribute('aria-hidden', String(!open));
      if (open) {
        if (els.cmdInput) els.cmdInput.value = '';
        cmdSelectedIdx = 0;
        renderCommandPalette();
        setTimeout(() => els.cmdInput?.focus(), 20);
      } else {
        restoreOverlayFocus();
      }
    }

    function executeCommand(idx) {
      const item = cmdCurrentItems[idx];
      if (!item) return;
      setCmdPaletteOpen(false);
      item.run();
    }

    els.cmdPalette?.addEventListener('click', (e) => {
      if (e.target === els.cmdPalette) setCmdPaletteOpen(false);
    });
    els.cmdInput?.addEventListener('input', () => {
      cmdSelectedIdx = 0;
      renderCommandPalette();
    });
    els.cmdInput?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdCurrentItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdCurrentItems.length;
          renderCommandPalette();
          els.cmdList?.querySelector('.cmd-item.selected')?.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdCurrentItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdCurrentItems.length) % cmdCurrentItems.length;
          renderCommandPalette();
          els.cmdList?.querySelector('.cmd-item.selected')?.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(cmdSelectedIdx);
      }
    });
    els.cmdList?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (btn) executeCommand(Number(btn.dataset.cmdIdx));
    });

    function trapDialogFocus(e, container) {
      if (!container) return;
      const focusables = [...container.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        if (els.cmdPalette && !els.cmdPalette.classList.contains('hidden')) {
          trapDialogFocus(e, els.cmdPalette);
          return;
        }
        if (els.helpModal && !els.helpModal.classList.contains('hidden')) {
          trapDialogFocus(e, els.helpModal);
          return;
        }
        if (els.drawer && els.drawer.classList.contains('open')) {
          trapDialogFocus(e, els.drawer);
          return;
        }
      }
      const k = e.key.toLowerCase();
      // Ctrl+K / Cmd+K opens Horological Command Palette from anywhere
      if ((e.ctrlKey || e.metaKey) && !e.altKey && k === 'k') {
        e.preventDefault();
        const isOpen = els.cmdPalette && !els.cmdPalette.classList.contains('hidden');
        setCmdPaletteOpen(!isOpen);
        return;
      }
      // Escape always closes active overlays even when an input/search field is focused
      if (k === 'escape') {
        if (!els.alarmBanner.classList.contains('hidden')) {
          dismissAlarm();
          return;
        }
        if (els.cmdPalette && !els.cmdPalette.classList.contains('hidden')) {
          setCmdPaletteOpen(false);
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          return;
        }
        if (!els.helpModal.classList.contains('hidden')) {
          setHelpOpen(false);
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          return;
        }
        if (els.drawer.classList.contains('open')) {
          setDrawerOpen(false);
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          return;
        }
        if (els.mapLayersMenu && !els.mapLayersMenu.classList.contains('hidden')) {
          setMapLayersOpen(false);
          return;
        }
        if (state.mode === 'world' && (routeMeasureActive || routeDestCity || (els.mapProbeGroup && !els.mapProbeGroup.classList.contains('hidden')))) {
          clearMapRoute();
          els.mapProbeGroup?.classList.add('hidden');
          els.mapAntipodeGroup?.classList.add('hidden');
          els.worldMapTooltip?.classList.add('hidden');
          return;
        }
        if (state.size === 'zen') {
          applySize('standard');
          return;
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      if (k === '/') {
        e.preventDefault();
        setCmdPaletteOpen(true);
        return;
      }
      if (k === 'q') {
        applyMuted(!state.muted, true);
        return;
      }
      if (k === 'f1' || k === '?' || k === 'h') {
        e.preventDefault();
        setHelpOpen(els.helpModal.classList.contains('hidden'));
        return;
      }
      if (k === '1') applyMode('clock');
      else if (k === '2' || k === 'a') applyMode('alarms');
      else if (k === '3') applyMode('timers');
      else if (k === '4') applyMode('stopwatch');
      else if (k === '5') applyMode('world');
      else if (k === '6') applyMode('sky');
      else if (k === 'f') {
        const faces = ['chrono', 'flip', 'orbital', 'editorial', 'word', 'grandfather', 'sundial'];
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
      } else if (k === 'l' && state.mode === 'stopwatch' && swRunning) {
        els.btnSwLap.click();
      } else if (k === 'r' && state.mode === 'stopwatch' && !swRunning && (swAccumMs > 0 || swLaps.length > 0)) {
        els.btnSwReset.click();
        showToast('Stopwatch reset');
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
    if (state.mapTzBands) toggleMapTzBands(true, false);
    if (state.mapAnalemma) toggleMapAnalemma(true, false);
    if (els.btnMapHome) {
      const showHome = state.mapShowHome !== false;
      els.btnMapHome.classList.toggle('active', showHome);
      els.btnMapHome.setAttribute('aria-pressed', String(showHome));
    }
    populateWorldCitySelect();
    populateSoundSelects();
    renderTimerList();
    updateHeroTimer();
    renderAlarms();

    // Hydrate UI from saved state
    els.chk24h.checked = state.is24h;
    els.chkSweep.checked = state.sweep;
    els.chkSeconds.checked = state.showSeconds;
    els.chkHourlyChime.checked = state.hourlyChime;
    if (els.chkQuarterChime) els.chkQuarterChime.checked = Boolean(state.quarterChime);
    if (els.chkHourStrikes) els.chkHourStrikes.checked = state.hourStrikes !== false;
    if (els.chkQuietHours) els.chkQuietHours.checked = Boolean(state.quietHours);
    if (els.chkGentleFade) els.chkGentleFade.checked = state.gentleFade !== false;
    if (els.chimeVolSlider) {
      els.chimeVolSlider.value = state.chimeVolume ?? 80;
      els.chimeVolVal.textContent = `${state.chimeVolume ?? 80}%`;
    }
    if (els.chimeSelect) els.chimeSelect.value = isValidSound(state.chimeType) ? state.chimeType : 'abbey-mellow';
    if (els.timerSoundSelect) els.timerSoundSelect.value = isValidSound(state.timerSound) ? state.timerSound : 'felt-piano';
    if (els.timerSoundQuick) els.timerSoundQuick.value = isValidSound(state.timerSound) ? state.timerSound : 'felt-piano';
    els.sdModeBtns?.forEach((b) => b.classList.toggle('active', b.dataset.sdView === (state.sundialView || 'auto')));
    els.dialCaliber.textContent = state.sweep ? 'HI-BEAT 60FPS' : 'QUARTZ 1HZ';

    applyTheme(state.theme);
    applyMuted(state.muted, false);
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
    setInterval(() => {
      const runningTimer = timers.find((t) => t.running);
      let nextTitle = 'SUPER CLOCK';
      if (runningTimer) {
        const s = Math.ceil(runningTimer.remainingMs / 1000);
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        const fmt = h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(sec)}` : `${pad2(m)}:${pad2(sec)}`;
        nextTitle = `${fmt} · ${runningTimer.name} — SUPER CLOCK`;
      } else if (swRunning) {
        const totalSec = Math.floor(getSwMs() / 1000);
        nextTitle = `${pad2(Math.floor(totalSec / 60))}:${pad2(totalSec % 60)} · Stopwatch — SUPER CLOCK`;
      }
      if (document.title !== nextTitle) document.title = nextTitle;
    }, 500);

    requestAnimationFrame(renderFrame);
  }

  init();
})();
