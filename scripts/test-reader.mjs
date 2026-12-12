import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const render = (component, props) => renderToStaticMarkup(createElement(component, props));
function storage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}
Object.defineProperty(globalThis, 'localStorage', { value: storage(), writable: true });
Object.defineProperty(globalThis, 'sessionStorage', { value: storage(), writable: true });
globalThis.location = new URL('http://localhost:3000/Portfolio/?utm_source=private');

function load(env = {}) {
  const code = buildSync({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
        export * from './src/lib/engagement';
        export * from './src/components/analysis/GameAnalysisPage';
        export * from './src/components/works/WorkDetailSubPage';
        export * from './src/components/works/AllWorksPage';
        export * from './src/components/ideas/IdeaBookPage';
        export * from './src/components/profile/interests/InterestEntryGrid';
        export * from './src/content/interest-details';
        export * from './src/content/game-analysis';
        export * from './src/content/works';
        export { default as Insights } from './src/components/Insights';
      `,
    },
    bundle: true, packages: 'external', platform: 'node', format: 'cjs', write: false,
    define: { 'import.meta.url': JSON.stringify(import.meta.url),
      'import.meta.env': JSON.stringify({ BASE_URL: './', DEV: true, ...env }) },
  }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function('module', 'require', code)(mod, require);
  return mod.exports;
}

const app = load();
const item = 'analysis:outer-wilds';
test('三言語で全記事・作品・アイデア・写真の操作部を描画できる', () => {
  for (const locale of ['ja', 'zh', 'en']) {
    for (const article of app.GAME_ANALYSES) {
      const html = render(app.GameAnalysisPage, { locale, focusId: article.id });
      assert.match(html, /data-body/);
      assert.match(html, /aria-pressed="false"/);
    }
    for (const project of app.PROJECTS_DATA) {
      assert.match(render(app.WorkDetailSubPage, { locale, project }), /aria-pressed="false"/);
    }
    for (const view of [app.GameAnalysisPage, app.IdeaBookPage, app.AllWorksPage]) {
      assert.match(render(view, { locale }), /aria-pressed="true"/);
    }
    const entries = app.INTEREST_DETAILS.photo.entries;
    assert.match(render(app.InterestEntryGrid, { locale, entries }), /aria-pressed="false"/);
  }
});

test('共有リンクはサイトのパス・言語・対象のみを保持する', () => {
  assert.equal(app.itemLink(item, 'zh'), 'http://localhost:3000/Portfolio/?analysis=outer-wilds&lang=zh');
  assert.equal(app.itemLink('work:arcane-chronicle', 'ja'), 'http://localhost:3000/Portfolio/?work=arcane-chronicle&lang=ja');
});

test('保存状態・読書位置とページ番号の復元', () => {
  app.write('save:' + item, '1');
  app.write('position:outer-wilds', '0.45');
  app.write('page:arcane-chronicle', '2');
  const html = render(app.GameAnalysisPage, { locale: 'zh', focusId: 'outer-wilds' });
  assert.match(html, /继续阅读 · 45%/);
  assert.match(html, /已收藏/);
  const project = app.PROJECTS_DATA.find(p => p.id === 'arcane-chronicle');
  assert.match(render(app.WorkDetailSubPage, { locale: 'zh', project }), /aria-valuenow="3"/);
  app.write('page:arcane-chronicle', '999');
  assert.match(render(app.WorkDetailSubPage, { locale: 'zh', project }), /aria-valuenow="1"/);
});

test('閲覧数の重複防止、評価の取り消し、管理画面への反映', async () => {
  app.visit(item);
  app.visit(item);
  app.visit(item, true);
  app.visit(item, true);
  assert.equal(await app.reactTo(item, 'like', true), 'local');
  assert.equal(await app.reactTo(item, 'like', true), 'local');
  assert.deepEqual(app.localStats([item]), [{ item, views: 1, finished: 1, like: 1, helpful: 0, play: 0, curious: 0 }]);
  assert.match(render(app.Insights, {}), /太阳每 22 分钟/);
  await app.reactTo(item, 'like', false);
  assert.equal(app.localStats([item])[0].like, 0);
  globalThis.sessionStorage = storage();
  app.visit(item);
  assert.equal(app.localStats([item])[0].views, 2);
});

test('接続時の投票と取り消しには同じ識別子を使い、失敗時は未送信とする', async t => {
  const remote = load({ VITE_SUPABASE_URL: 'https://test.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example' });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://test.supabase.co/rest/v1/rpc/portfolio_record');
    calls.push(JSON.parse(options.body));
    if (calls.length > 2) throw Error('Offline');
    return { ok: true };
  });
  assert.equal(await remote.reactTo(item, 'like', true), 'sent');
  assert.equal(await remote.reactTo(item, 'like', false), 'sent');
  assert.equal(calls[0].p_token, calls[1].p_token);
  assert.equal(calls[1].p_active, false);
  assert.equal(await remote.reactTo(item, 'like', true), 'failed');
  assert.equal(remote.read(remote.reactionKey('like', item)), '');
  assert.match(render(remote.Insights, {}), /管理员邮箱/);
  assert.doesNotMatch(render(remote.Insights, {}), /太阳每 22 分钟/);
});

test('ストレージが無効でも操作できる', async () => {
  globalThis.localStorage = undefined;
  globalThis.sessionStorage = undefined;
  assert.equal(await app.reactTo(item, 'helpful', true), 'temporary');
  assert.equal(app.read(app.reactionKey('helpful', item)), '1');
  assert.match(render(app.GameAnalysisPage, { locale: 'en', focusId: 'outer-wilds' }), /Helpful/);
});
