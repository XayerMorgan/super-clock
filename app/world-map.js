/* ==========================================================================
   SUPER CLOCK — Modular Natural Earth 110m Equirectangular World Map Engine
   ========================================================================== */
((root) => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 720;
  const H = 360;
  const RAD = Math.PI / 180;

  const CITY_CATALOG = [
    { name: 'Honolulu', tz: 'Pacific/Honolulu', lat: 21.31, lon: -157.86 },
    { name: 'Anchorage', tz: 'America/Anchorage', lat: 61.22, lon: -149.90 },
    { name: 'Vancouver', tz: 'America/Vancouver', lat: 49.28, lon: -123.12 },
    { name: 'Seattle', tz: 'America/Los_Angeles', lat: 47.61, lon: -122.33 },
    { name: 'San Francisco', tz: 'America/Los_Angeles', lat: 37.77, lon: -122.42 },
    { name: 'Los Angeles', tz: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
    { name: 'Phoenix, AZ', tz: 'America/Phoenix', lat: 33.45, lon: -112.07 },
    { name: 'Denver', tz: 'America/Denver', lat: 39.74, lon: -104.99 },
    { name: 'Mexico City', tz: 'America/Mexico_City', lat: 19.43, lon: -99.13 },
    { name: 'San Marcos, TX', tz: 'America/Chicago', lat: 29.8833, lon: -97.9414 },
    { name: 'Austin, TX', tz: 'America/Chicago', lat: 30.27, lon: -97.74 },
    { name: 'Chicago', tz: 'America/Chicago', lat: 41.88, lon: -87.63 },
    { name: 'Miami', tz: 'America/New_York', lat: 25.76, lon: -80.19 },
    { name: 'Toronto', tz: 'America/Toronto', lat: 43.65, lon: -79.38 },
    { name: 'Lima', tz: 'America/Lima', lat: -12.05, lon: -77.04 },
    { name: 'Washington, DC', tz: 'America/New_York', lat: 38.91, lon: -77.04 },
    { name: 'Bogota', tz: 'America/Bogota', lat: 4.71, lon: -74.07 },
    { name: 'New York', tz: 'America/New_York', lat: 40.71, lon: -74.01 },
    { name: 'Boston', tz: 'America/New_York', lat: 42.36, lon: -71.06 },
    { name: 'Santiago', tz: 'America/Santiago', lat: -33.45, lon: -70.67 },
    { name: 'Buenos Aires', tz: 'America/Argentina/Buenos_Aires', lat: -34.60, lon: -58.38 },
    { name: 'Sao Paulo', tz: 'America/Sao_Paulo', lat: -23.55, lon: -46.63 },
    { name: 'Reykjavik', tz: 'Atlantic/Reykjavik', lat: 64.15, lon: -21.94 },
    { name: 'Lisbon', tz: 'Europe/Lisbon', lat: 38.72, lon: -9.14 },
    { name: 'Casablanca', tz: 'Africa/Casablanca', lat: 33.57, lon: -7.59 },
    { name: 'Dublin', tz: 'Europe/Dublin', lat: 53.35, lon: -6.26 },
    { name: 'Madrid', tz: 'Europe/Madrid', lat: 40.42, lon: -3.70 },
    { name: 'London', tz: 'Europe/London', lat: 51.51, lon: -0.13 },
    { name: 'UTC', tz: 'UTC', lat: 0, lon: 0 },
    { name: 'Paris', tz: 'Europe/Paris', lat: 48.86, lon: 2.35 },
    { name: 'Lagos', tz: 'Africa/Lagos', lat: 6.52, lon: 3.38 },
    { name: 'Amsterdam', tz: 'Europe/Amsterdam', lat: 52.37, lon: 4.90 },
    { name: 'Zurich', tz: 'Europe/Zurich', lat: 47.37, lon: 8.54 },
    { name: 'Rome', tz: 'Europe/Rome', lat: 41.90, lon: 12.50 },
    { name: 'Berlin', tz: 'Europe/Berlin', lat: 52.52, lon: 13.40 },
    { name: 'Stockholm', tz: 'Europe/Stockholm', lat: 59.33, lon: 18.07 },
    { name: 'Athens', tz: 'Europe/Athens', lat: 37.98, lon: 23.73 },
    { name: 'Johannesburg', tz: 'Africa/Johannesburg', lat: -26.20, lon: 28.05 },
    { name: 'Istanbul', tz: 'Europe/Istanbul', lat: 41.01, lon: 28.98 },
    { name: 'Cairo', tz: 'Africa/Cairo', lat: 30.04, lon: 31.24 },
    { name: 'Nairobi', tz: 'Africa/Nairobi', lat: -1.29, lon: 36.82 },
    { name: 'Riyadh', tz: 'Asia/Riyadh', lat: 24.71, lon: 46.68 },
    { name: 'Dubai', tz: 'Asia/Dubai', lat: 25.20, lon: 55.27 },
    { name: 'Mumbai', tz: 'Asia/Kolkata', lat: 19.08, lon: 72.88 },
    { name: 'New Delhi', tz: 'Asia/Kolkata', lat: 28.61, lon: 77.21 },
    { name: 'Bengaluru', tz: 'Asia/Kolkata', lat: 12.97, lon: 77.59 },
    { name: 'Kathmandu', tz: 'Asia/Kathmandu', lat: 27.72, lon: 85.32 },
    { name: 'Bangkok', tz: 'Asia/Bangkok', lat: 13.76, lon: 100.50 },
    { name: 'Singapore', tz: 'Asia/Singapore', lat: 1.35, lon: 103.82 },
    { name: 'Jakarta', tz: 'Asia/Jakarta', lat: -6.21, lon: 106.85 },
    { name: 'Hong Kong', tz: 'Asia/Hong_Kong', lat: 22.32, lon: 114.17 },
    { name: 'Perth', tz: 'Australia/Perth', lat: -31.95, lon: 115.86 },
    { name: 'Manila', tz: 'Asia/Manila', lat: 14.60, lon: 120.98 },
    { name: 'Shanghai', tz: 'Asia/Shanghai', lat: 31.23, lon: 121.47 },
    { name: 'Taipei', tz: 'Asia/Taipei', lat: 25.03, lon: 121.57 },
    { name: 'Seoul', tz: 'Asia/Seoul', lat: 37.57, lon: 126.98 },
    { name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.65 },
    { name: 'Melbourne', tz: 'Australia/Melbourne', lat: -37.81, lon: 144.96 },
    { name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21 },
    { name: 'Auckland', tz: 'Pacific/Auckland', lat: -36.85, lon: 174.76 }
  ];

  let geometryBuilt = false;
  let dataLoadPromise = null;

  function ensureGeometry(mapContinents, mapLakes, loadScriptOnce, version = '2.7.0') {
    if (geometryBuilt || !mapContinents) return;
    if (root.SUPER_WORLD_MAP) {
      const fragC = document.createDocumentFragment();
      root.SUPER_WORLD_MAP.countries.forEach((d) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        fragC.appendChild(p);
      });
      mapContinents.innerHTML = '';
      mapContinents.appendChild(fragC);

      if (mapLakes && Array.isArray(root.SUPER_WORLD_MAP.lakes)) {
        const fragL = document.createDocumentFragment();
        root.SUPER_WORLD_MAP.lakes.forEach((d) => {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', d);
          fragL.appendChild(p);
        });
        mapLakes.innerHTML = '';
        mapLakes.appendChild(fragL);
      }
      geometryBuilt = true;
      return;
    }
    if (!dataLoadPromise && typeof loadScriptOnce === 'function') {
      dataLoadPromise = loadScriptOnce(`world-map-data.js?v=${version}`)
        .then(() => ensureGeometry(mapContinents, mapLakes, loadScriptOnce, version))
        .catch(() => { dataLoadPromise = null; });
    }
  }

  function buildGrid(mapGrid) {
    if (!mapGrid) return;
    mapGrid.innerHTML = '';
    const lats = [
      { lat: -60, lbl: '' },
      { lat: -30, lbl: '' },
      { lat: -23.44, lbl: '23.4°S', tropic: true },
      { lat: 0, lbl: 'EQ', eq: true },
      { lat: 23.44, lbl: '23.4°N', tropic: true },
      { lat: 30, lbl: '' },
      { lat: 60, lbl: '' }
    ];
    lats.forEach(({ lat, lbl, tropic, eq }) => {
      const y = ((90 - lat) / 180) * H;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', '0');
      line.setAttribute('x2', String(W));
      line.setAttribute('y1', y.toFixed(1));
      line.setAttribute('y2', y.toFixed(1));
      line.setAttribute('stroke', eq ? 'var(--accent)' : 'var(--dial-ring)');
      line.setAttribute('stroke-width', eq ? '0.9' : '0.55');
      if (tropic) line.setAttribute('stroke-dasharray', '3 4');
      mapGrid.appendChild(line);

      if (lbl) {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', '6');
        t.setAttribute('y', (y - 3).toFixed(1));
        t.setAttribute('class', 'map-graticule-lbl');
        t.textContent = lbl;
        mapGrid.appendChild(t);
      }
    });

    for (let lon = -150; lon <= 150; lon += 30) {
      const x = ((lon + 180) / 360) * W;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', x.toFixed(1));
      line.setAttribute('x2', x.toFixed(1));
      line.setAttribute('y1', '0');
      line.setAttribute('y2', String(H));
      line.setAttribute('stroke', lon === 0 ? 'var(--accent)' : 'var(--dial-ring)');
      line.setAttribute('stroke-width', lon === 0 ? '0.7' : '0.55');
      if (lon === 0) line.setAttribute('stroke-dasharray', '2 4');
      mapGrid.appendChild(line);
    }
  }

  function buildTzBands(container) {
    if (!container) return 0;
    container.innerHTML = '';
    const bandW = W / 24; // 30px per 15-degree UTC meridian strip
    let count = 0;
    for (let i = 0; i < 24; i++) {
      const utcOffset = i - 12; // -12 .. +11
      const x = i * bandW;
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', x.toFixed(1));
      rect.setAttribute('y', '0');
      rect.setAttribute('width', bandW.toFixed(1));
      rect.setAttribute('height', String(H));
      rect.setAttribute('class', utcOffset === 0 ? 'map-tz-band prime' : (i % 2 === 0 ? 'map-tz-band even' : 'map-tz-band odd'));
      container.appendChild(rect);
      count++;

      // Label every 3 hours plus UTC 0 cleanly along top edge
      if (utcOffset % 3 === 0) {
        const lbl = document.createElementNS(NS, 'text');
        lbl.setAttribute('x', (x + bandW / 2).toFixed(1));
        lbl.setAttribute('y', '11');
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('class', utcOffset === 0 ? 'map-tz-lbl prime' : 'map-tz-lbl');
        lbl.textContent = utcOffset === 0 ? 'UTC' : (utcOffset > 0 ? `+${utcOffset}` : `${utcOffset}`);
        container.appendChild(lbl);
      }
    }
    return count;
  }

  function render({ els, now, cities, catalog, core, loadScriptOnce, highlightCity = '', zoomScale = 1, homeLoc = null, showHome = true, activeFilter = 'all' }) {
    if (!els.nightTerminator || !core) return;
    ensureGeometry(els.mapContinents, els.mapLakes, loadScriptOnce, core.APP_VERSION || '2.7.0');
    const zs = Math.max(0.32, Math.min(1, Number(zoomScale) || 1));

    const { declDeg, subLon } = core.computeSubsolar(now);
    const declRad = declDeg * RAD;
    const lonToX = (lon) => ((lon + 180) / 360) * W;
    const latToY = (lat) => ((90 - lat) / 180) * H;

    // Subsolar Sun marker (zoom-adaptive)
    const sunX = lonToX(subLon);
    const sunY = latToY(declDeg);
    els.mapSunGlow.setAttribute('cx', sunX.toFixed(1));
    els.mapSunGlow.setAttribute('cy', sunY.toFixed(1));
    els.mapSunGlow.setAttribute('r', (34 * zs).toFixed(2));
    els.mapSunCore.setAttribute('cx', sunX.toFixed(1));
    els.mapSunCore.setAttribute('cy', sunY.toFixed(1));
    els.mapSunCore.setAttribute('r', (6 * zs).toFixed(2));
    els.mapSunCore.setAttribute('stroke-width', (2 * zs).toFixed(2));

    // Sub-Lunar Moon marker (zoom-adaptive)
    if (els.mapMoonGlow && els.mapMoonCore && core.computeSublunar) {
      const moon = core.computeSublunar(now);
      const mx = lonToX(moon.lon);
      const my = latToY(moon.lat);
      els.mapMoonGlow.setAttribute('cx', mx.toFixed(1));
      els.mapMoonGlow.setAttribute('cy', my.toFixed(1));
      els.mapMoonGlow.setAttribute('r', (20 * zs).toFixed(2));
      els.mapMoonCore.setAttribute('cx', mx.toFixed(1));
      els.mapMoonCore.setAttribute('cy', my.toFixed(1));
      els.mapMoonCore.setAttribute('r', (4.2 * zs).toFixed(2));
      els.mapMoonCore.setAttribute('stroke-width', (1.4 * zs).toFixed(2));
    }

    const latStr = `${Math.abs(declDeg).toFixed(1)}°${declDeg >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(subLon).toFixed(1)}°${subLon >= 0 ? 'E' : 'W'}`;
    if (els.subsolarCoords) els.subsolarCoords.textContent = `${latStr}, ${lonStr}`;

    els.sunArcPath.setAttribute('d', `M 0 ${sunY.toFixed(1)} L ${W} ${sunY.toFixed(1)}`);
    if (els.solarNoonLine) {
      els.solarNoonLine.setAttribute('x1', sunX.toFixed(1));
      els.solarNoonLine.setAttribute('x2', sunX.toFixed(1));
      els.solarNoonLine.setAttribute('stroke-width', (0.7 * zs).toFixed(2));
      els.solarNoonLine.setAttribute('stroke-dasharray', `${(2 * zs).toFixed(1)} ${(4 * zs).toFixed(1)}`);
    }

    // Layered astronomical twilight & night contours (0° horizon, -6° civil, -18° astro night)
    if (core.computeTerminatorBandPath) {
      const band0 = core.computeTerminatorBandPath(declDeg, subLon, 0, W, H);
      els.terminatorLine.setAttribute('d', band0.lineD);
      if (els.terminatorGlow) els.terminatorGlow.setAttribute('d', band0.lineD);
      els.nightTerminator.setAttribute('d', band0.fillD);
      if (els.nightCivil) els.nightCivil.setAttribute('d', core.computeTerminatorBandPath(declDeg, subLon, -6, W, H).fillD);
      if (els.nightAstro) els.nightAstro.setAttribute('d', core.computeTerminatorBandPath(declDeg, subLon, -18, W, H).fillD);
    } else {
      const tanDecl = Math.tan(Math.abs(declRad) < 0.005 ? (declRad >= 0 ? 0.005 : -0.005) : declRad);
      const pts = [];
      for (let x = 0; x <= W; x += 6) {
        const lon = (x / W) * 360 - 180;
        const latRad = Math.atan(-Math.cos((lon - subLon) * RAD) / tanDecl);
        pts.push([x, latToY(latRad / RAD)]);
      }
      const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
      els.terminatorLine.setAttribute('d', lineD);
      if (els.terminatorGlow) els.terminatorGlow.setAttribute('d', lineD);
      const nightY = declDeg >= 0 ? H : 0;
      els.nightTerminator.setAttribute('d', `${lineD} L ${W} ${nightY} L 0 ${nightY} Z`);
    }

    // City Pins with 16-slot anti-overlap, leader lines & synchronized filter spotlight
    els.mapCityPins.innerHTML = '';
    const activeMatchSet = activeFilter && activeFilter !== 'all' && core.filterWorldCities
      ? new Set(core.filterWorldCities(cities, activeFilter, now).map(({ city }) => `${city.name}|${city.tz}`))
      : null;
    const pinItems = [];
    cities.forEach((city) => {
      const cat = core.findCityInCatalog(city, catalog);
      if (!cat) return;
      const cx = lonToX(cat.lon);
      const cy = latToY(cat.lat);
      const sinAlt = Math.sin(cat.lat * RAD) * Math.sin(declRad) +
        Math.cos(cat.lat * RAD) * Math.cos(declRad) * Math.cos((cat.lon - subLon) * RAD);
      const altDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
      pinItems.push({
        name: city.name,
        tz: city.tz,
        lat: cat.lat,
        lon: cat.lon,
        cx,
        cy,
        altDeg,
        isDay: altDeg > 0,
        dimmed: Boolean(activeMatchSet && !activeMatchSet.has(`${city.name}|${city.tz}`))
      });
    });

    const occupied = pinItems.map((p) => ({
      x1: p.cx - 8 * zs, y1: p.cy - 8 * zs, x2: p.cx + 8 * zs, y2: p.cy + 8 * zs
    }));
    const boxesOverlap = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

    const labelGroup = document.createElementNS(NS, 'g');
    labelGroup.setAttribute('pointer-events', 'none');
    const candidates = [
      { dx: 8, dy: 3, anchor: 'start', leader: false },
      { dx: -8, dy: 3, anchor: 'end', leader: false },
      { dx: 0, dy: -10, anchor: 'middle', leader: false },
      { dx: 0, dy: 16, anchor: 'middle', leader: false },
      { dx: 10, dy: -9, anchor: 'start', leader: false },
      { dx: -10, dy: -9, anchor: 'end', leader: false },
      { dx: 10, dy: 15, anchor: 'start', leader: false },
      { dx: -10, dy: 15, anchor: 'end', leader: false },
      { dx: 24, dy: -16, anchor: 'start', leader: true },
      { dx: -24, dy: -16, anchor: 'end', leader: true },
      { dx: 24, dy: 22, anchor: 'start', leader: true },
      { dx: -24, dy: 22, anchor: 'end', leader: true },
      { dx: 0, dy: -24, anchor: 'middle', leader: true },
      { dx: 0, dy: 29, anchor: 'middle', leader: true },
      { dx: 36, dy: 3, anchor: 'start', leader: true },
      { dx: -36, dy: 3, anchor: 'end', leader: true }
    ];

    pinItems.forEach((p) => {
      const isHighlighted = highlightCity && p.name.toLowerCase() === highlightCity.toLowerCase();
      const dimCls = p.dimmed && !isHighlighted ? ' dimmed' : '';
      const pinG = document.createElementNS(NS, 'g');
      pinG.setAttribute('class', `map-pin-hit${isHighlighted ? ' highlighted' : ''}${dimCls}`);
      pinG.setAttribute('data-map-city', p.name);
      pinG.setAttribute('data-map-tz', p.tz || 'UTC');
      pinG.setAttribute('data-map-lat', p.lat.toFixed(2));
      pinG.setAttribute('data-map-lon', p.lon.toFixed(2));
      pinG.setAttribute('data-map-alt', p.altDeg.toFixed(1));
      pinG.setAttribute('data-map-day', p.isDay ? '1' : '0');

      const halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('cx', p.cx.toFixed(1));
      halo.setAttribute('cy', p.cy.toFixed(1));
      halo.setAttribute('r', ((isHighlighted ? 12 : 7) * zs).toFixed(2));
      halo.setAttribute('fill', p.isDay ? 'var(--accent)' : 'var(--accent-2)');
      halo.setAttribute('opacity', isHighlighted ? '0.52' : '0.28');

      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', p.cx.toFixed(1));
      dot.setAttribute('cy', p.cy.toFixed(1));
      dot.setAttribute('r', ((isHighlighted ? 4.8 : 3.5) * zs).toFixed(2));
      dot.setAttribute('fill', p.isDay ? '#fde047' : '#38bdf8');
      dot.setAttribute('stroke', '#090b10');
      dot.setAttribute('stroke-width', (1 * zs).toFixed(2));

      pinG.appendChild(halo);
      pinG.appendChild(dot);
      els.mapCityPins.appendChild(pinG);

      const estW = (p.name.length * 5.8 + 8) * zs;
      const estH = 13 * zs;
      let chosen = null;
      for (const c of candidates) {
        const lx = p.cx + c.dx * zs;
        const ly = p.cy + c.dy * zs;
        const x1 = c.anchor === 'start' ? lx : c.anchor === 'end' ? lx - estW : lx - estW / 2;
        const box = { x1: x1 - 2 * zs, y1: ly - estH + 2 * zs, x2: x1 + estW + 2 * zs, y2: ly + 3 * zs };
        if (box.x1 < 4 || box.x2 > W - 4 || box.y1 < 4 || box.y2 > H - 4) continue;
        if (!occupied.some((o) => boxesOverlap(box, o))) {
          chosen = { lx, ly, anchor: c.anchor, leader: c.leader, box };
          break;
        }
      }
      if (!chosen) {
        const lx = Math.max(estW / 2 + 4, Math.min(W - estW / 2 - 4, p.cx));
        const ly = Math.min(H - 6, p.cy + 18 * zs);
        chosen = { lx, ly, anchor: 'middle', leader: true, box: { x1: lx - estW / 2, y1: ly - estH, x2: lx + estW / 2, y2: ly } };
      }

      occupied.push(chosen.box);
      if (chosen.leader) {
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', p.cx.toFixed(1));
        line.setAttribute('y1', p.cy.toFixed(1));
        line.setAttribute('x2', chosen.lx.toFixed(1));
        line.setAttribute('y2', (chosen.ly - 3 * zs).toFixed(1));
        line.setAttribute('class', `map-leader-line${dimCls}`);
        line.setAttribute('stroke-width', (0.85 * zs).toFixed(2));
        labelGroup.appendChild(line);
      }

      const lbl = document.createElementNS(NS, 'text');
      lbl.setAttribute('x', chosen.lx.toFixed(1));
      lbl.setAttribute('y', chosen.ly.toFixed(1));
      lbl.setAttribute('text-anchor', chosen.anchor);
      lbl.setAttribute('class', `map-pin-label${isHighlighted ? ' highlighted' : ''}${dimCls}`);
      lbl.style.fontSize = `${(9.5 * zs).toFixed(2)}px`;
      lbl.style.strokeWidth = `${(2.5 * zs).toFixed(2)}px`;
      lbl.textContent = p.name;
      labelGroup.appendChild(lbl);
    });

    els.mapCityPins.appendChild(labelGroup);

    // Live User Home Location Beacon (emerald compass diamond, zoom-adaptive)
    if (els.mapHomeMarker) {
      els.mapHomeMarker.innerHTML = '';
      if (showHome && homeLoc && Number.isFinite(homeLoc.lat) && Number.isFinite(homeLoc.lon)) {
        const hx = lonToX(homeLoc.lon);
        const hy = latToY(homeLoc.lat);
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('cx', hx.toFixed(1));
        ring.setAttribute('cy', hy.toFixed(1));
        ring.setAttribute('r', (8.5 * zs).toFixed(2));
        ring.setAttribute('fill', 'rgba(16, 185, 129, 0.16)');
        ring.setAttribute('stroke', '#34d399');
        ring.setAttribute('stroke-width', (1.1 * zs).toFixed(2));
        ring.setAttribute('stroke-dasharray', `${(2.2 * zs).toFixed(1)} ${(1.8 * zs).toFixed(1)}`);

        const d = 3.8 * zs;
        const diamond = document.createElementNS(NS, 'polygon');
        diamond.setAttribute('class', 'map-celestial-hit map-home-hit');
        diamond.setAttribute('pointer-events', 'auto');
        diamond.setAttribute('points', `${hx.toFixed(1)},${(hy - d).toFixed(1)} ${(hx + d).toFixed(1)},${hy.toFixed(1)} ${hx.toFixed(1)},${(hy + d).toFixed(1)} ${(hx - d).toFixed(1)},${hy.toFixed(1)}`);
        diamond.setAttribute('fill', '#34d399');
        diamond.setAttribute('stroke', '#090b10');
        diamond.setAttribute('stroke-width', (0.9 * zs).toFixed(2));

        els.mapHomeMarker.appendChild(ring);
        els.mapHomeMarker.appendChild(diamond);
      }
    }

    // Zoom-adaptive vector stroke weights for graticule, coastlines, terminator, ecliptic & flight arcs
    if (els.mapGrid) {
      els.mapGrid.querySelectorAll('line').forEach((ln) => {
        ln.setAttribute('stroke-width', (0.6 * zs).toFixed(2));
      });
      els.mapGrid.querySelectorAll('.map-graticule-lbl').forEach((t) => {
        t.style.fontSize = `${(7 * zs).toFixed(2)}px`;
      });
    }
    if (els.mapContinents) els.mapContinents.setAttribute('stroke-width', (0.55 * zs).toFixed(2));
    if (els.mapLakes) els.mapLakes.setAttribute('stroke-width', (0.4 * zs).toFixed(2));
    els.terminatorLine.setAttribute('stroke-width', (1.25 * zs).toFixed(2));
    if (els.terminatorGlow) els.terminatorGlow.setAttribute('stroke-width', (7 * zs).toFixed(2));
    if (els.sunArcPath) {
      els.sunArcPath.setAttribute('stroke-width', (1.4 * zs).toFixed(2));
      els.sunArcPath.setAttribute('stroke-dasharray', `${(5 * zs).toFixed(1)} ${(5 * zs).toFixed(1)}`);
    }
    if (els.mapFlightArc) {
      els.mapFlightArc.querySelectorAll('.map-flight-line').forEach((el) => {
        el.style.strokeWidth = `${(1.8 * zs).toFixed(2)}px`;
        el.style.strokeDasharray = `${(5 * zs).toFixed(1)} ${(4 * zs).toFixed(1)}`;
      });
      els.mapFlightArc.querySelectorAll('.map-flight-glow').forEach((el) => {
        el.style.strokeWidth = `${(5.5 * zs).toFixed(2)}px`;
      });
    }

    return { declDeg, subLon, pinItems };
  }

  function syncReticleScale(els, zoomScale = 1) {
    const zs = Math.max(0.32, Math.min(1, Number(zoomScale) || 1));
    if (els?.mapProbeRing && els?.mapProbeDot) {
      els.mapProbeRing.setAttribute('r', (8 * zs).toFixed(2));
      els.mapProbeRing.setAttribute('stroke-width', (1.2 * zs).toFixed(2));
      els.mapProbeRing.setAttribute('stroke-dasharray', `${(2 * zs).toFixed(1)} ${(2 * zs).toFixed(1)}`);
      els.mapProbeDot.setAttribute('r', (2.5 * zs).toFixed(2));
    }
    if (els?.mapAntipodeRing && els?.mapAntipodeDot) {
      els.mapAntipodeRing.setAttribute('r', (6.5 * zs).toFixed(2));
      els.mapAntipodeRing.setAttribute('stroke-width', (1.1 * zs).toFixed(2));
      els.mapAntipodeRing.setAttribute('stroke-dasharray', `${(2 * zs).toFixed(1)} ${(2 * zs).toFixed(1)}`);
      els.mapAntipodeDot.setAttribute('r', (2 * zs).toFixed(2));
    }
    return zs;
  }

  function serializeSvg(svgEl, width = 1440, height = 720) {
    if (!svgEl || typeof document === 'undefined') return '';
    const cs = getComputedStyle(document.documentElement);
    const resolveVars = (svgStr) => svgStr.replace(/var\((--[a-zA-Z0-9-]+)\)/g, (_, v) => cs.getPropertyValue(v).trim() || '#f59e0b');
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));
    return `<?xml version="1.0" encoding="UTF-8"?>\n${resolveVars(clone.outerHTML)}`;
  }

  function exportSvg(svgEl, version = '2.1.0') {
    const raw = serializeSvg(svgEl, 1440, 720);
    if (!raw) return false;
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `super-clock-world-map-v${version}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  function exportPng(svgEl, version = '2.1.0', width = 2160, height = 1080) {
    const raw = serializeSvg(svgEl, width, height);
    if (!raw || typeof Image === 'undefined') return Promise.resolve(false);
    return new Promise((resolve) => {
      const svgBlob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#090b10';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);
          canvas.toBlob((pngBlob) => {
            if (!pngBlob) return resolve(false);
            const pngUrl = URL.createObjectURL(pngBlob);
            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `super-clock-world-map-v${version}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
            resolve(true);
          }, 'image/png');
        } catch {
          URL.revokeObjectURL(url);
          resolve(false);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });
  }

  function renderFlightArc(container, fromCity, toCity, core, zoomScale = 1) {
    if (!container) return null;
    container.innerHTML = '';
    if (!fromCity || !toCity || !core) return null;
    const zs = Math.max(0.32, Math.min(1, Number(zoomScale) || 1));
    const paths = core.sampleGreatCirclePaths(fromCity.lat, fromCity.lon, toCity.lat, toCity.lon, 48, W, H);
    paths.forEach((d) => {
      const glow = document.createElementNS(NS, 'path');
      glow.setAttribute('d', d);
      glow.setAttribute('class', 'map-flight-glow');
      glow.style.strokeWidth = `${(5.5 * zs).toFixed(2)}px`;
      const arc = document.createElementNS(NS, 'path');
      arc.setAttribute('d', d);
      arc.setAttribute('class', 'map-flight-line');
      arc.style.strokeWidth = `${(1.8 * zs).toFixed(2)}px`;
      arc.style.strokeDasharray = `${(5 * zs).toFixed(1)} ${(4 * zs).toFixed(1)}`;
      container.appendChild(glow);
      container.appendChild(arc);
    });
    const km = core.haversineKm(fromCity.lat, fromCity.lon, toCity.lat, toCity.lon);
    const mi = km * 0.621371;
    const flight = core.estimateFlightTime(km);
    return { km, mi, flight, segments: paths.length };
  }

  function renderAnalemma(container, now, core, zoomScale = 1) {
    if (!container || !core?.sampleSolarAnalemma) return null;
    container.innerHTML = '';
    const zs = Math.max(0.32, Math.min(1, Number(zoomScale) || 1));
    const res = core.sampleSolarAnalemma(now, 73, W, H);
    res.paths.forEach((d) => {
      const glow = document.createElementNS(NS, 'path');
      glow.setAttribute('d', d);
      glow.setAttribute('class', 'map-analemma-glow');
      glow.style.strokeWidth = `${(4.5 * zs).toFixed(2)}px`;
      const line = document.createElementNS(NS, 'path');
      line.setAttribute('d', d);
      line.setAttribute('class', 'map-analemma-line');
      line.style.strokeWidth = `${(1.25 * zs).toFixed(2)}px`;
      line.style.strokeDasharray = `${(3 * zs).toFixed(1)} ${(3 * zs).toFixed(1)}`;
      container.appendChild(glow);
      container.appendChild(line);
    });
    return res;
  }

  let vbAnimRaf = null;

  function cancelViewBoxAnim() {
    if (vbAnimRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(vbAnimRaf);
      vbAnimRaf = null;
    }
  }

  function animateViewBox(svgEl, fromVb, toVb, core, { durationMs = 220, onFrame, onDone } = {}) {
    cancelViewBoxAnim();
    const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!svgEl || !core?.lerpViewBox || reduced || durationMs <= 0 || typeof requestAnimationFrame !== 'function') {
      if (svgEl && toVb) svgEl.setAttribute('viewBox', toVb.join(' '));
      onFrame?.(toVb);
      onDone?.(toVb);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const raw = Math.min(1, (now - start) / durationMs);
      const ease = 1 - Math.pow(1 - raw, 3);
      const vb = core.lerpViewBox(fromVb, toVb, ease);
      svgEl.setAttribute('viewBox', vb.join(' '));
      onFrame?.(vb);
      if (raw < 1) {
        vbAnimRaf = requestAnimationFrame(tick);
      } else {
        vbAnimRaf = null;
        onDone?.(toVb);
      }
    };
    vbAnimRaf = requestAnimationFrame(tick);
  }

  function setRegion(svgEl, regionKey, core) {
    const regions = core?.MAP_REGIONS || { global: { vb: [0, 0, 720, 360] } };
    const reg = regions[regionKey] || regions.global;
    if (svgEl) svgEl.setAttribute('viewBox', reg.vb.join(' '));
    return reg.vb;
  }

  function formatCityTooltip({ name, timeStr, altDeg, isDay, lat, lon, homeLoc, date, core }) {
    const esc = core?.escapeHtml || ((s) => String(s ?? ''));
    let distPart = '';
    if (homeLoc && Number.isFinite(homeLoc.lat) && Number.isFinite(homeLoc.lon) && Number.isFinite(lat) && Number.isFinite(lon) && core?.haversineKm) {
      const mi = Math.round(core.haversineKm(homeLoc.lat, homeLoc.lon, lat, lon) * 0.621371);
      if (mi > 35) distPart = ` · ${mi.toLocaleString()} mi from Home`;
    }
    const probe = (Number.isFinite(lat) && Number.isFinite(lon) && core?.inspectEarthPoint)
      ? core.inspectEarthPoint(lat, lon, date || new Date())
      : null;
    const solarEvt = probe?.nextSolarEvent ? ` · ${esc(probe.nextSolarEvent)}` : '';
    const alt = Number(altDeg) || 0;
    return `${isDay ? '☀️' : '🌙'} ${esc(name)} · <strong>${esc(timeStr)}</strong><span class="tt-sub">Sun ${alt >= 0 ? '+' : ''}${alt.toFixed(0)}°${solarEvt}${distPart} · Click to copy</span>`;
  }

  function formatSunTooltip(date, core) {
    if (!core?.computeSubsolar) return '';
    const esc = core.escapeHtml || ((s) => String(s ?? ''));
    const { declDeg, subLon } = core.computeSubsolar(date || new Date());
    const coord = `${Math.abs(declDeg).toFixed(1)}°${declDeg >= 0 ? 'N' : 'S'}, ${Math.abs(subLon).toFixed(1)}°${subLon >= 0 ? 'E' : 'W'}`;
    return `☀️ Subsolar Zenith · <strong>${esc(coord)}</strong><span class="tt-sub">Sun directly overhead (90°) · True Solar Noon</span>`;
  }

  function formatMoonTooltip(date, core) {
    if (!core?.computeSublunar) return '';
    const esc = core.escapeHtml || ((s) => String(s ?? ''));
    const dt = date || new Date();
    const moon = core.computeSublunar(dt);
    const lunar = core.computeLunarInfo ? core.computeLunarInfo(dt) : null;
    const coord = `${Math.abs(moon.lat).toFixed(1)}°${moon.lat >= 0 ? 'N' : 'S'}, ${Math.abs(moon.lon).toFixed(1)}°${moon.lon >= 0 ? 'E' : 'W'}`;
    const phaseMeta = lunar ? `${esc(lunar.name)} · ${Math.round(lunar.illum)}% lit · ` : '';
    return `🌙 Sub-Lunar Zenith · <strong>${esc(coord)}</strong><span class="tt-sub">${phaseMeta}Moon directly overhead</span>`;
  }

  function formatProbeTooltip({ info, lat, lon, anti = null, nearest = null, alreadyPinned = false, core }) {
    if (!info) return '';
    const esc = core?.escapeHtml || ((s) => String(s ?? ''));
    const icon = info.phase === 'Daylight' ? '☀️' : info.phase === 'Twilight' ? '🌇' : '🌙';
    const sunSpan = info.sunrise24 !== '--:--' ? ` · 🌅 ${esc(info.sunrise24)}–${esc(info.sunset24)}` : '';
    const evtPart = info.nextSolarEvent ? ` · ${esc(info.nextSolarEvent)}` : '';
    const antiPart = anti?.coordStr ? ` · Antipode ${esc(anti.coordStr)}` : '';
    const pinBtnHtml = (nearest?.city && !alreadyPinned)
      ? `<button type="button" class="tt-pin-btn" data-pin-nearest="${esc(nearest.city.name)}" data-pin-tz="${esc(nearest.city.tz)}" title="Add ${esc(nearest.city.name)} (${nearest.km} km away) to World Clock">+ Pin ${esc(nearest.city.name)}</button>`
      : '';
    const copyBtnHtml = `<button type="button" class="tt-pin-btn" data-copy-coords="${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}" title="Copy decimal latitude, longitude">📋</button>`;
    return `${icon} ${esc(info.coordStr)} · <strong>${esc(info.solarTime24)}</strong>${pinBtnHtml}${copyBtnHtml}<span class="tt-sub">${esc(info.phase)} · Solar ${info.altDeg >= 0 ? '+' : ''}${info.altDeg.toFixed(1)}°${evtPart} · Day ${esc(info.dayLengthStr)}${sunSpan}${antiPart}</span>`;
  }

  function formatRouteTooltip({ originName, destName, mi, km, flight, core }) {
    const esc = core?.escapeHtml || ((s) => String(s ?? ''));
    const miFmt = Math.round(Number(mi) || 0).toLocaleString();
    const kmFmt = Math.round(Number(km) || 0).toLocaleString();
    return `✈️ ${esc(originName)} ↔ ${esc(destName)} · <strong>~${esc(flight)}</strong><span class="tt-sub">${miFmt} mi (${kmFmt} km) great-circle</span>`;
  }

  function formatHomeTooltip({ homeLoc, date, core }) {
    if (!homeLoc || !Number.isFinite(homeLoc.lat) || !Number.isFinite(homeLoc.lon)) return '';
    const esc = core?.escapeHtml || ((s) => String(s ?? ''));
    const info = core?.inspectEarthPoint ? core.inspectEarthPoint(homeLoc.lat, homeLoc.lon, date || new Date()) : null;
    const evtPart = info?.nextSolarEvent ? ` · ${esc(info.nextSolarEvent)}` : '';
    const altPart = info ? `Sun ${info.altDeg >= 0 ? '+' : ''}${info.altDeg.toFixed(0)}°` : '';
    const dayPart = info?.dayLengthStr ? ` · Day ${esc(info.dayLengthStr)}` : '';
    return `🏠 Home · <strong>${esc(homeLoc.name || 'Local')}</strong><span class="tt-sub">${altPart}${evtPart}${dayPart} · Click to focus</span>`;
  }

  const api = { W, H, CITY_CATALOG, ensureGeometry, buildGrid, buildTzBands, render, renderFlightArc, renderAnalemma, syncReticleScale, serializeSvg, exportSvg, exportPng, animateViewBox, cancelViewBoxAnim, setRegion, formatCityTooltip, formatSunTooltip, formatMoonTooltip, formatProbeTooltip, formatRouteTooltip, formatHomeTooltip };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SuperWorldMap = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
