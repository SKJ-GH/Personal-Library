const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

test('HTML loads core helper module and exposes required app controls', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<script src="\.\/core\.js"><\/script>/);
  for (const id of [
    'pageTitle', 'searchInput', 'statsGrid', 'syncBtn', 'themeBtn',
    'tabLibrary', 'tabNovels', 'shelfList', 'changelogModal'
  ]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test('manifest is valid JSON with installable PWA fields', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.ok(manifest.name);
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons));
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512'));
});

test('required PWA assets exist and icon PNG signatures are valid', () => {
  for (const file of ['index.html', 'core.js', 'sw.js', 'manifest.json', 'icon-192.png', 'icon-512.png']) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} should exist`);
  }
  for (const file of ['icon-192.png', 'icon-512.png']) {
    const bytes = fs.readFileSync(path.join(root, file));
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  }
});

test('service worker has cache cleanup and network-first app shell behavior', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(sw, /caches\.open\(CACHE_NAME\)/);
  assert.match(sw, /caches\.delete/);
  assert.match(sw, /cache\.match|caches\.match/);
  assert.match(sw, /docs\.google\.com/);
  assert.match(sw, /skipWaiting/);
  assert.match(sw, /self\.clients\.claim/);
});
