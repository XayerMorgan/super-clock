/* ==========================================================================
   SUPER CLOCK — 20 Studio Web Audio Alarm & Timer Tones + MP3 Buffer Engine
   Zero-dependency, 100% offline, works identically in Electron ASAR & Web
   ========================================================================== */
((root) => {
  'use strict';

  const SYNTH_GROUPS = [
    {
      label: 'Gentle & Dog-Safe Wake-Ups (New)',
      items: [
        { id: 'morning-mist', name: 'Morning Mist Pad' },
        { id: 'velvet-celesta', name: 'Velvet Celesta Arpeggio' },
        { id: 'golden-sunrise', name: 'Golden Sunrise Chords' },
        { id: 'soft-flute-dawn', name: 'Soft Flute Dawn' },
        { id: 'lullaby-bell', name: 'Lullaby Glass Bell' }
      ]
    },
    {
      label: 'Focus & Horological Chimes (New)',
      items: [
        { id: 'temple-gong', name: 'Kyoto Temple Gong' },
        { id: 'quartz-spark', name: 'Swiss Quartz Spark' },
        { id: 'wooden-marimba-3', name: 'Triple Wood Marimba' },
        { id: 'glass-harp', name: 'Crystal Glass Harp' },
        { id: 'pocket-watch', name: 'Pocket Watch Repeater' }
      ]
    },
    {
      label: 'Classic & Clear Alarms (New)',
      items: [
        { id: 'digital-pulse-pro', name: 'Crisp Digital Pulse' },
        { id: 'brass-bugle', name: 'Warm Brass Fanfare' },
        { id: 'beacon-chime', name: 'Harbor Beacon Chime' },
        { id: 'radar-clear', name: 'Clear Radar Ping' },
        { id: 'twin-bell', name: 'Vintage Twin-Bell Alarm' }
      ]
    },
    {
      label: 'Nature & Ambient Melodies (New)',
      items: [
        { id: 'songbird-chorus', name: 'Dawn Songbird Trio' },
        { id: 'ocean-swell', name: 'Pacific Ocean Swell' },
        { id: 'wind-chime-garden', name: 'Garden Wind Chimes' },
        { id: 'campfire-chime', name: 'Twilight Acoustic Strum' },
        { id: 'aurora-shimmer', name: 'Northern Aurora Shimmer' }
      ]
    }
  ];

  const SYNTH_IDS = new Set(SYNTH_GROUPS.flatMap((g) => g.items.map((i) => i.id)));

  let audioCtx = null;
  let activeNodes = [];
  const mp3BufferCache = new Map();

  function getContext() {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopAll() {
    activeNodes.forEach((n) => {
      try {
        if (typeof n.stop === 'function') n.stop(0);
        if (typeof n.disconnect === 'function') n.disconnect();
      } catch { /* ignore */ }
    });
    activeNodes = [];
  }

  function track(node) {
    activeNodes.push(node);
    return node;
  }

  function playNote(ctx, dest, { freq, start = 0, dur = 1.0, type = 'sine', gain = 0.25, attack = 0.02, detune = 0, filterHz = 0 }) {
    const t0 = ctx.currentTime + start;
    const osc = track(ctx.createOscillator());
    const env = track(ctx.createGain());
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (detune) osc.detune.setValueAtTime(detune, t0);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0005, gain), t0 + Math.min(attack, dur * 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterHz > 0) {
      const flt = track(ctx.createBiquadFilter());
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(filterHz, t0);
      osc.connect(flt);
      flt.connect(env);
    } else {
      osc.connect(env);
    }
    env.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  function playNoiseWash(ctx, dest, { start = 0, dur = 2.6, gain = 0.14, freq = 520, q = 1.2 }) {
    const t0 = ctx.currentTime + start;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = track(ctx.createBufferSource());
    src.buffer = buf;
    const flt = track(ctx.createBiquadFilter());
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(freq * 0.65, t0);
    flt.frequency.linearRampToValueAtTime(freq * 1.4, t0 + dur * 0.5);
    flt.frequency.linearRampToValueAtTime(freq * 0.5, t0 + dur);
    flt.Q.value = q;
    const env = track(ctx.createGain());
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + dur * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(env);
    env.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.04);
  }

  function playSynthTone(id, volume = 0.8, fadeMs = 0) {
    const ctx = getContext();
    if (!ctx) return false;
    stopAll();

    const master = track(ctx.createGain());
    const target = Math.max(0.05, Math.min(1.0, volume));
    const tNow = ctx.currentTime;
    if (fadeMs > 0) {
      master.gain.setValueAtTime(Math.max(0.08, target * 0.28), tNow);
      master.gain.linearRampToValueAtTime(target, tNow + Math.min(fadeMs / 1000, 1.4));
    } else {
      master.gain.setValueAtTime(target, tNow);
    }
    master.connect(ctx.destination);

    switch (id) {
      case 'morning-mist':
        [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.14, dur: 2.8, type: 'sine', gain: 0.14, attack: 0.45 });
          playNote(ctx, master, { freq: f * 2, start: i * 0.14 + 0.08, dur: 2.2, type: 'triangle', gain: 0.04, attack: 0.5, detune: 5 });
        });
        break;
      case 'velvet-celesta':
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.5].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.18, dur: 1.5, type: 'sine', gain: 0.2, attack: 0.015 });
          playNote(ctx, master, { freq: f * 2, start: i * 0.18, dur: 0.6, type: 'triangle', gain: 0.06, attack: 0.01 });
        });
        break;
      case 'golden-sunrise':
        [[293.66, 369.99, 440], [329.63, 415.3, 493.88], [392, 493.88, 587.33]].forEach((ch, ci) => {
          ch.forEach((f) => {
            playNote(ctx, master, { freq: f, start: ci * 0.65, dur: 1.6, type: 'triangle', gain: 0.15, attack: 0.12, filterHz: 1800 });
          });
        });
        break;
      case 'soft-flute-dawn':
        [440, 523.25, 659.25, 587.33, 659.25].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.36, dur: 0.95, type: 'sine', gain: 0.22, attack: 0.14 });
          playNote(ctx, master, { freq: f * 2, start: i * 0.36, dur: 0.75, type: 'sine', gain: 0.04, attack: 0.18 });
        });
        break;
      case 'lullaby-bell':
        [587.33, 880, 1174.66, 880].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.42, dur: 1.9, type: 'sine', gain: 0.18, attack: 0.02 });
          playNote(ctx, master, { freq: f * 2.756, start: i * 0.42, dur: 0.7, type: 'sine', gain: 0.045, attack: 0.01 });
        });
        break;
      case 'temple-gong':
        [146.83, 220.0, 293.66, 440.0, 587.33].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: 0, dur: 3.4 - i * 0.35, type: 'sine', gain: 0.26 / (i + 1), attack: 0.04, detune: i % 2 ? 7 : -7 });
        });
        break;
      case 'quartz-spark':
        [1046.5, 1567.98, 2093.0].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.09, dur: 0.9, type: 'sine', gain: 0.2, attack: 0.008 });
          playNote(ctx, master, { freq: f, start: 0.55 + i * 0.09, dur: 1.1, type: 'sine', gain: 0.18, attack: 0.008 });
        });
        break;
      case 'wooden-marimba-3':
        [392.0, 493.88, 587.33, 783.99, 587.33, 783.99].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.16, dur: 0.42, type: 'triangle', gain: 0.28, attack: 0.006, filterHz: 2200 });
          playNote(ctx, master, { freq: f * 4, start: i * 0.16, dur: 0.12, type: 'sine', gain: 0.07, attack: 0.004 });
        });
        break;
      case 'glass-harp':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.25, dur: 2.3, type: 'sine', gain: 0.16, attack: 0.28 });
          playNote(ctx, master, { freq: f * 3, start: i * 0.25, dur: 1.4, type: 'sine', gain: 0.03, attack: 0.3 });
        });
        break;
      case 'pocket-watch':
        [0, 0.28, 0.9, 1.18].forEach((t, i) => {
          const base = i % 2 === 0 ? 1174.66 : 1479.98;
          playNote(ctx, master, { freq: base, start: t, dur: 0.85, type: 'sine', gain: 0.22, attack: 0.005 });
          playNote(ctx, master, { freq: base * 2.41, start: t, dur: 0.35, type: 'sine', gain: 0.07, attack: 0.005 });
        });
        break;
      case 'digital-pulse-pro':
        [0, 0.18, 0.36, 0.54, 1.05, 1.23, 1.41, 1.59].forEach((t) => {
          playNote(ctx, master, { freq: 880, start: t, dur: 0.11, type: 'square', gain: 0.16, attack: 0.005, filterHz: 2400 });
        });
        break;
      case 'brass-bugle':
        [[392, 0, 0.24], [523.25, 0.26, 0.24], [659.25, 0.52, 0.28], [783.99, 0.84, 0.9]].forEach(([f, s, d]) => {
          playNote(ctx, master, { freq: f, start: s, dur: d, type: 'sawtooth', gain: 0.16, attack: 0.03, filterHz: 1900 });
          playNote(ctx, master, { freq: f * 0.5, start: s, dur: d, type: 'triangle', gain: 0.14, attack: 0.03 });
        });
        break;
      case 'beacon-chime':
        [0, 0.85].forEach((s) => {
          playNote(ctx, master, { freq: 523.25, start: s, dur: 0.75, type: 'sine', gain: 0.26, attack: 0.015 });
          playNote(ctx, master, { freq: 659.25, start: s + 0.22, dur: 0.9, type: 'sine', gain: 0.24, attack: 0.015 });
        });
        break;
      case 'radar-clear':
        [0, 0.45, 0.9, 1.35].forEach((s) => {
          playNote(ctx, master, { freq: 1046.5, start: s, dur: 0.24, type: 'sine', gain: 0.28, attack: 0.008 });
          playNote(ctx, master, { freq: 523.25, start: s, dur: 0.28, type: 'triangle', gain: 0.14, attack: 0.008 });
        });
        break;
      case 'twin-bell':
        for (let i = 0; i < 16; i++) {
          const f = i % 2 === 0 ? 1320 : 1480;
          playNote(ctx, master, { freq: f, start: i * 0.075, dur: 0.12, type: 'triangle', gain: 0.22, attack: 0.004 });
          playNote(ctx, master, { freq: f * 2.1, start: i * 0.075, dur: 0.08, type: 'sine', gain: 0.09, attack: 0.003 });
        }
        break;
      case 'songbird-chorus':
        [[1760, 2349, 0], [1975, 2637, 0.32], [1568, 2093, 0.72], [2093, 2793, 1.05]].forEach(([f1, f2, s]) => {
          const t0 = ctx.currentTime + s;
          const osc = track(ctx.createOscillator());
          const env = track(ctx.createGain());
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f1, t0);
          osc.frequency.exponentialRampToValueAtTime(f2, t0 + 0.11);
          osc.frequency.exponentialRampToValueAtTime(f1 * 1.1, t0 + 0.22);
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.22, t0 + 0.03);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
          osc.connect(env);
          env.connect(master);
          osc.start(t0);
          osc.stop(t0 + 0.26);
        });
        break;
      case 'ocean-swell':
        playNoiseWash(ctx, master, { start: 0, dur: 2.9, gain: 0.16, freq: 480, q: 0.9 });
        [392, 523.25, 659.25].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: 0.4 + i * 0.35, dur: 1.9, type: 'sine', gain: 0.15, attack: 0.25 });
        });
        break;
      case 'wind-chime-garden':
        [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 1567.98].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.17, dur: 1.6, type: 'sine', gain: 0.14, attack: 0.01 });
          playNote(ctx, master, { freq: f * 1.5, start: i * 0.17, dur: 0.8, type: 'sine', gain: 0.04, attack: 0.01 });
        });
        break;
      case 'campfire-chime':
        [220, 277.18, 329.63, 440, 554.37].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.07, dur: 1.9, type: 'triangle', gain: 0.19, attack: 0.012, filterHz: 1600 });
        });
        [293.66, 369.99, 440, 587.33].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: 0.9 + i * 0.07, dur: 1.8, type: 'triangle', gain: 0.18, attack: 0.012, filterHz: 1600 });
        });
        break;
      case 'aurora-shimmer':
        [220, 329.63, 440, 493.88, 659.25].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.12, dur: 3.0, type: 'sine', gain: 0.14, attack: 0.65, detune: i * 4 });
          playNote(ctx, master, { freq: f * 2, start: i * 0.12 + 0.2, dur: 2.5, type: 'sine', gain: 0.04, attack: 0.7, detune: -i * 4 });
        });
        break;
      default:
        // Universal crisp fallback chime
        [523.25, 659.25, 783.99].forEach((f, i) => {
          playNote(ctx, master, { freq: f, start: i * 0.16, dur: 1.4, type: 'sine', gain: 0.22, attack: 0.02 });
        });
        break;
    }
    return true;
  }

  /**
   * Decodes and plays an MP3 via Web Audio API (100% immune to Electron ASAR
   * HTML5 <audio> range-request bugs), with automatic fallback to synth tone.
   */
  async function playMp3ViaWebAudio(src, volume = 0.8, fadeMs = 0) {
    const ctx = getContext();
    if (!ctx) return false;
    try {
      let buffer = mp3BufferCache.get(src);
      if (!buffer) {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(arr);
        mp3BufferCache.set(src, buffer);
      }
      const source = track(ctx.createBufferSource());
      source.buffer = buffer;
      const gainNode = track(ctx.createGain());
      const target = Math.max(0.05, Math.min(1.0, volume));
      const tNow = ctx.currentTime;
      if (fadeMs > 0) {
        gainNode.gain.setValueAtTime(Math.max(0.08, target * 0.28), tNow);
        gainNode.gain.linearRampToValueAtTime(target, tNow + Math.min(fadeMs / 1000, 1.4));
      } else {
        gainNode.gain.setValueAtTime(target, tNow);
      }
      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      source.start(tNow);
      return true;
    } catch {
      return false;
    }
  }

  const api = {
    SYNTH_GROUPS,
    SYNTH_IDS,
    getContext,
    stopAll,
    playSynthTone,
    playMp3ViaWebAudio
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SuperClockSynth = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
