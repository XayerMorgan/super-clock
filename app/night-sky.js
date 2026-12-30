/* ==========================================================================
   SUPER CLOCK — Modular Night Sky Planisphere & Planetary Dome Engine
   ========================================================================== */
((root) => {
  'use strict';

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

  function render({ canvas, now, lat, lon, core, showLines = true, showLabels = true }) {
    if (!canvas || !core) return { hitTargets: [], visibleConsts: [], lst: 0, sunHz: { altDeg: 0, azDeg: 0 }, moonHz: { altDeg: 0, azDeg: 0 } };
    const ctx = canvas.getContext('2d');
    const S = canvas.width;
    const cx = S / 2;
    const cy = S / 2;
    const R = S * 0.44;

    const lst = core.computeLSTHours(now, lon);
    const sunPos = core.approxSunRaDec(now);
    const sunHz = core.raDecToAltAz(sunPos.ra, sunPos.dec, lat, lst);
    const moonPos = core.approxMoonRaDec(now);
    const moonHz = core.raDecToAltAz(moonPos.ra, moonPos.dec, lat, lst);

    const project = (altDeg, azDeg) => {
      const r = R * ((90 - altDeg) / 90);
      const rad = azDeg * (Math.PI / 180);
      return { x: cx - r * Math.sin(rad), y: cy - r * Math.cos(rad) };
    };

    ctx.clearRect(0, 0, S, S);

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
      const hz = core.raDecToAltAz(bs.ra, bs.dec, lat, lst);
      if (hz.altDeg <= 1) return;
      const pt = project(hz.altDeg, hz.azDeg);
      ctx.fillStyle = `rgba(226, 232, 240, ${(starAlpha * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, bs.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Compute visible catalog stars
    const hitTargets = [];
    const starMap = new Map();
    STAR_CATALOG.forEach(([id, name, ra, dec, mag, color]) => {
      const hz = core.raDecToAltAz(ra, dec, lat, lst);
      if (hz.altDeg > 0) {
        const pt = project(hz.altDeg, hz.azDeg);
        starMap.set(id, { id, name, mag, color, ...pt, altDeg: hz.altDeg, azDeg: hz.azDeg });
        if (name) {
          hitTargets.push({ x: pt.x, y: pt.y, name, kind: `Star (mag ${mag.toFixed(1)})`, altDeg: hz.altDeg, azDeg: hz.azDeg });
        }
      }
    });

    const placedLabelBoxes = [{ x: cx - 10, y: cy - 10, w: 20, h: 20 }];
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
          const pos = core.nudgeLabelPosition
            ? core.nudgeLabelPosition(lx, ly, tw, 11, 'center', placedLabelBoxes, cx, cy, R)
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
        const pos = core.nudgeLabelPosition
          ? core.nudgeLabelPosition(tx, s.y + 3, tw, 11, align, placedLabelBoxes, cx, cy, R)
          : { x: tx, y: s.y + 3 };
        ctx.fillText(s.name, pos.x, pos.y);
      }
    });

    // Draw bright naked-eye planets (Venus, Mars, Jupiter, Saturn) if above horizon
    if (core.approxVisiblePlanets) {
      core.approxVisiblePlanets(now).forEach((pl) => {
        const hz = core.raDecToAltAz(pl.ra, pl.dec, lat, lst);
        if (hz.altDeg <= 0) return;
        const pt = project(hz.altDeg, hz.azDeg);
        hitTargets.push({ x: pt.x, y: pt.y, name: pl.name, kind: 'Planet', altDeg: hz.altDeg, azDeg: hz.azDeg });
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
          const pos = core.nudgeLabelPosition
            ? core.nudgeLabelPosition(pt.x + pl.radius + 5, pt.y + 3, tw, 11, 'left', placedLabelBoxes, cx, cy, R)
            : { x: pt.x + pl.radius + 5, y: pt.y + 3 };
          ctx.fillText(pl.name, pos.x, pos.y);
        }
      });
    }

    // Draw Moon if above horizon
    if (moonHz.altDeg > 0) {
      const mp = project(moonHz.altDeg, moonHz.azDeg);
      hitTargets.push({ x: mp.x, y: mp.y, name: 'Moon', kind: 'Lunar Orb', altDeg: moonHz.altDeg, azDeg: moonHz.azDeg });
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

    return { hitTargets, visibleConsts, lst, sunHz, moonHz };
  }

  const api = { STAR_CATALOG, CONSTELLATIONS, BG_STARS, render };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SuperNightSky = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
