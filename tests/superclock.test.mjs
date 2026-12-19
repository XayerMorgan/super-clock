import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const APP_DIR = path.join(ROOT, 'app');

const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(APP_DIR, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(APP_DIR, 'app.js'), 'utf8');

test('all JavaScript files pass node --check syntax validation', () => {
  for (const rel of ['app/app.js', 'app/sundial3d.js', 'electron/main.js', 'electron/preload.js']) {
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

test('Three.js and sundial3d.js are lazy-loaded (not blocking initial HTML parse)', () => {
  assert.doesNotMatch(html, /<script\s+src="vendor\/three\.min\.js"/);
  assert.doesNotMatch(html, /<script\s+src="sundial3d\.js"/);
  assert.match(appJs, /function loadSundialEngine\(/);
});

test('accessibility CSS foundations (:focus-visible and prefers-reduced-motion) are present', () => {
  assert.match(css, /:focus-visible\s*\{/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('Help Center & Settings documentation stays in sync with 7 faces, 6 modes, and 20 sounds', () => {
  assert.match(html, /7 Precision Clock Faces/);
  assert.match(html, /20 bundled offline studio sounds/);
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

test('Grandfather dial image is deferred (not eagerly fetched on Chronograph boot)', () => {
  assert.doesNotMatch(html, /id="gfDialImg"[^>]*href="dials\//);
});

test('Horological Command Palette and Global Mute controls are wired', () => {
  assert.match(html, /id="cmdPalette"/);
  assert.match(html, /id="cmdInput"/);
  assert.match(html, /id="pillMuted"/);
  assert.match(html, /id="chkMuted"/);
  assert.match(appJs, /function parseQuickTimerQuery\(/);
  assert.match(appJs, /function applyMuted\(/);
});
