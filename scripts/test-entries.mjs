import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';

function bundle(mode) {
  const env = { DEV: mode === 'development', MODE: mode,
    VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  return buildSync({
    stdin: { resolveDir: process.cwd(), contents: `
      export * from './src/lib/omote';
      export * from './src/lib/preview-entry';
      export * from './src/lib/reader-config';
      export * from './src/lib/worlds';
      export * from './src/lib/navigation';
    ` },
    bundle: true, format: 'iife', globalName: 'app', write: false,
    define: { 'import.meta.env': JSON.stringify(env) },
  }).outputFiles[0].text;
}

const prod = bundle('production');
const dev = bundle('development');
const offline = bundle('offline');

function start(script, href, data = new Map()) {
  const location = new URL(href);
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const history = { replaceState(_state, _title, url) { location.href = url.href; } };
  const app = runInNewContext(script + '\napp', {
    URL, URLSearchParams, window: { location }, location, history, localStorage: storage, sessionStorage: storage,
  });
  return { app, location };
}

test('公開先では表・里の指定を無視し、通常の解答だけを覚える', () => {
  const data = new Map();
  const base = 'https://example.org/Portfolio/';
  const { app } = start(prod, base + '?entry=ura&world=last', data);
  assert.equal(app.previewEntry, null);
  assert.equal(app.connected, true);
  assert.equal(app.readUnsealed(), false);
  app.saveUnsealed(true);
  assert.equal(start(prod, base + '?entry=omote', data).app.readUnsealed(), true);
  assert.equal(start(prod, 'https://localhost.example.org/?entry=ura').app.readUnsealed(), false);
});

for (const [script, base, separator] of [
  [dev, 'http://localhost:3000/', '?'],
  [prod, 'http://127.0.0.1:4173/', '?'],
  [offline, 'file:///reader/index.html', '#'],
]) {
  test(base + ' 里に直行・表に戻る・再読み込みが、通常の訪問や解答と混ざらない', () => {
    const data = new Map();
    const open = route => start(script, base + separator + route, data);
    const { app, location } = open('entry=ura&world=last&lang=zh');
    assert.equal(app.readUnsealed(), true);
    assert.equal(app.connected, false);
    assert.equal(app.worldOf(location.href), 'last');
    assert.equal(open('world=last').app.readUnsealed(), false);
    const article = app.pageAddress(location, { kind: 'analysis-detail', id: 'test' }, 'en');
    assert.equal(app.worldOf(article.href), 'last');
    const next = app.worldAddress(article.href, 'wilds');
    assert.equal(app.localeOf(next), 'en');
    assert.ok(!next.href.includes('analysis='));
    assert.equal(start(script, next.href, data).app.readUnsealed(), true);
    const gate = app.worldAddress(next.href, null);
    assert.equal(app.worldOf(gate.href), null);
    assert.equal(start(script, gate.href, data).app.previewEntry, 'ura');
    open('').app.saveUnsealed(true);
    assert.equal(open('entry=omote').app.readUnsealed(), false);
    app.saveUnsealed(false);
    assert.equal(app.readUnsealed(), false);
    assert.equal(location.href, base + separator + 'entry=omote&lang=zh');
    const front = start(script, location.href, data);
    front.app.saveVisit(5);
    assert.equal(front.app.currentVisit(), 5);
    assert.equal(open('').app.currentVisit(), 1);
    assert.equal(open('').app.readUnsealed(), true);
    open('').app.saveUnsealed(false);
    front.app.saveUnsealed(true);
    assert.equal(start(script, front.location.href, data).app.readUnsealed(), true);
    assert.equal(open('').app.readUnsealed(), false);
  });
}
