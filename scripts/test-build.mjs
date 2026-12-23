import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'vite';

// 実際の公開用ディレクトリには書き込まない。
async function bundle(mode) {
  const result = await build({
    mode,
    logLevel: 'warn',
    envDir: false,
    build: { write: false, emptyOutDir: false },
  });
  return result.output;
}

test('本番の管理画面が記事本文やプレイ履歴を読み込まない', async () => {
  const output = await bundle('production');
  const chunks = output.filter(chunk => chunk.type === 'chunk');
  const admin = chunks.find(chunk => chunk.facadeModuleId?.endsWith('/admin/Insights.tsx'));
  assert.ok(admin);
  // 本体は、入口のスクリプトを待たずに読み込み始める。書体の一覧は、画面が出るのを止めない。
  const html = output.find(file => file.fileName === 'index.html').source;
  const app = chunks.find(chunk => chunk.facadeModuleId?.endsWith('/src/App.tsx'));
  for (const name of [app.fileName, ...app.imports.filter(name => !chunks.find(chunk => chunk.fileName === name).isEntry)]) {
    assert.match(html, new RegExp(`rel="modulepreload"[^>]*${name}`));
  }
  assert.doesNotMatch(html, /rel="stylesheet"[^>]*googleapis|googleapis[^>]*rel="stylesheet"/);
  const loaded = new Set([admin.fileName]);
  const modules = [];
  for (const name of loaded) {
    const chunk = chunks.find(entry => entry.fileName === name);
    assert.ok(chunk);
    modules.push(...Object.keys(chunk.modules));
    for (const dependency of chunk.imports) loaded.add(dependency);
  }
  assert.ok(modules.some(id => id.endsWith('/reader-titles.ts')));
  assert.deepEqual(modules.filter(id => /\/content\/(analysis\/|generated\/play-history|ideas\/daily-ideas)/.test(id)), []);
});

test('オフライン版は解決済みのモジュールを HTML に埋め込む', async () => {
  const output = await bundle('offline');
  const html = output.find(file => file.fileName === 'index.html').source;
  assert.ok(html.includes('<script type="module">'));
  assert.ok(!html.includes('__VITE_PRELOAD__'));
  assert.ok(!/<script[^>]+src=/.test(html));
  assert.ok(!output.some(chunk => chunk.type === 'chunk'));
});
