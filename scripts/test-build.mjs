import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from 'vite';
import { WORLD_IDS } from '../src/lib/worlds.ts';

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

const production = bundle('production');

test('試遊用の入口と一覧は公開用ファイルに含めない', async () => {
  const files = (await production).map(file => file.fileName);
  for (const name of ['omote.html', 'ura.html', 'test.html']) assert.ok(!files.includes(name), name);
  assert.ok(!files.some(name => /\.(?:pack|webp|hdr)\.js$/.test(name)));
});

test('入口の先読みは重複せず、表版・宇宙・各世界は必要になるまで取りに行かない', async () => {
  const output = await production;
  const html = output.find(file => file.fileName === 'index.html').source;
  const names = [...html.matchAll(/rel="modulepreload"[^>]*href="\.\/([^"]+)"/g)].map(match => match[1]);
  assert.ok(names.length);
  assert.equal(names.length, new Set(names).size);
  const chunks = new Map(output.filter(file => file.type === 'chunk').map(file => [file.fileName, file]));
  const initial = new Set([...names, ...[...chunks.values()].filter(file => file.isEntry).map(file => file.fileName)]);
  for (const name of initial) {
    const file = chunks.get(name);
    assert.ok(file, name);
    for (const key of Object.keys(file.modules)) {
      assert.doesNotMatch(key, /\/components\/(omote\/OmoteEntrance|cover\/UniverseGate|worlds\/\w+\/\w+Site)\.tsx$/);
    }
    for (const dep of file.imports) initial.add(dep);
  }
  const app = [...chunks.values()].find(file => file.facadeModuleId?.endsWith('/src/App.tsx'));
  assert.ok(app && initial.has(app.fileName));
  // 手で束ねた motion の部品と世界側の再公開が循環すると、motion.div が未定義のまま実行される。
  const checked = new Set();
  function checkOrder(name, chain) {
    assert.ok(!chain.includes(name), [...chain, name].join(' -> '));
    if (checked.has(name)) return;
    for (const next of chunks.get(name).imports) checkOrder(next, [...chain, name]);
    checked.add(name);
  }
  // 動的に開く世界も、標志の座標表と本体が別々の束で互いを待たないこと。
  for (const name of chunks.keys()) checkOrder(name, []);
});

test('世界の場面の絵とモデルを、data: の URL にしない', async () => {
  // fetch で読むので、data: にすると、本番の CSP（connect-src）に止められて、場面がまるごと出なくなる。開発中は CSP がないので、気づけない
  for (const file of await production) {
    if (file.type === 'chunk') assert.doesNotMatch(file.code, /data:(image\/webp|application\/octet-stream)/, file.fileName);
  }
});

test('スクロールに合わせた動きが、ビルドで 0 秒に書き直されない', async () => {
  // 長さを書かずに 2 つ以上の動きを並べると、CSS をまとめるときに 0 秒になり、公開したときだけ、途中のない切り替わりになる
  for (const file of await production) {
    if (!file.fileName.endsWith('.css')) continue;
    for (const [rule] of String(file.source).matchAll(/[^{}]*\{[^{}]*animation-timeline:[^{}]*\}/g)) assert.doesNotMatch(rule, /animation-duration:[^;}]*\b0s/, file.fileName);
  }
});

test('彩蛋の押す所の見た目を、CSS の読まれる順番に頼らない', () => {
  // 共通の world-eggs.css は、公開用に組み立てると、世界の CSS より後に読まれることがある。同じ強さの決まりだと、公開したときだけ負けて、押す所がずれる
  const read = (folder, end) => readdirSync(folder, { recursive: true }).map(String).filter(name => name.endsWith(end)).map(name => [name, readFileSync(`${folder}/${name}`, 'utf8')]);
  const own = new Set(read('src/components/worlds', '.tsx').flatMap(([, code]) => [...code.matchAll(/className="egg ([\w-]+)"|<Egg\b[^>]*className="([\w-]+)"/g)].map(([, a, b]) => a ?? b)));
  assert.ok(own.size);
  for (const [file, css] of read('src/styles', '.css')) {
    for (const [selector] of css.replace(/\/\*[^]*?\*\//g, '').matchAll(/[^{};]+(?=\{)/g)) {
      for (const name of own) assert.doesNotMatch(selector, new RegExp(`(?<!\\.egg)\\.${name}(?![\\w-])`), `${file}: .egg.${name} と書く`);
    }
  }
});

test('動きを、transform と translate・rotate・scale に分けて、同じ決まりの中に書かない', () => {
  // 公開用に縮めるとき、1 つの transform にまとめられるか、片方が消える。translate などに付けた transition が効かなくなり、指した札が跳ねたり、持ち上がらなかったりする。開発中は縮めないので、気づけない。
  // var() を含む値はまとめられないので、並べてよい。打ち消すだけの決まり（none・0・1）は、害のない所もあるので、ここでは見のがす。ただし、公開すると transform: none しか残らないので、ほかの決まりの translate や scale を打ち消したいときは、transform を並べず、その 1 つだけを書く
  const wrong = [];
  for (const file of readdirSync('src/styles').filter(name => name.endsWith('.css'))) {
    const css = readFileSync(`src/styles/${file}`, 'utf8').replace(/\/\*[^]*?\*\//g, note => note.replace(/[^\n]/g, ' '));
    // いちばん内側の { } だけが、値の並ぶ決まり（@media や @keyframes の外側は、中に { } を持つので、当たらない）
    for (const rule of css.matchAll(/([^{};]*)\{([^{}]*)\}/g)) {
      const moves = [...rule[2].matchAll(/(?:^|[;\s])(transform|translate|rotate|scale)\s*:\s*([^;]+)/g)].map(([, name, value]) => ({ name, value: value.trim() }));
      if (!moves.some(move => move.name === 'transform') || moves.every(move => move.name === 'transform')) continue;
      if (moves.some(move => move.value.includes('var(')) || moves.every(move => /^(none|0|1)( !important)?$/.test(move.value))) continue;
      wrong.push(`${file}:${css.slice(0, rule.index + rule[1].length).split('\n').length} ${rule[1].trim()} { ${moves.map(move => `${move.name}: ${move.value}`).join('; ')} }`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('本番の管理画面が記事本文やプレイ履歴を読み込まない', async () => {
  const output = await production;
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
  const file = name => output.find(asset => asset.fileName === name).source;
  for (const entry of ['omote', 'ura']) assert.ok(file(entry + '.html').includes('./index.html#entry=' + entry));
  const ids = [...file('test.html').matchAll(/href="\.\/index\.html#entry=ura&amp;world=(\w+)"/g)].map(match => match[1]);
  assert.deepEqual(ids.sort(), ['sora', ...WORLD_IDS].sort());
  const html = output.find(file => file.fileName === 'index.html').source;
  assert.ok(html.includes('<script type="module">'));
  assert.ok(!html.includes('__VITE_PRELOAD__'));
  assert.ok(!/<script[^>]+src=/.test(html));
  assert.ok(!output.some(chunk => chunk.type === 'chunk'));
  // file: の描画用データは必要になってから読み込み、元のバイト列がそのまま復元できる。
  for (const ext of ['.webp', '.pack', '.hdr']) {
    const asset = output.find(item => item.fileName.endsWith(ext));
    const payload = file(asset.fileName + '.js').match(/^document\.currentScript\.mediaBytes="([A-Za-z0-9+/=]+)";$/)?.[1];
    assert.ok(payload && !html.includes(payload), asset.fileName);
    assert.ok(Buffer.from(payload, 'base64').equals(Buffer.from(asset.source)));
  }
  assert.ok(file('analysis/hero-re.webp.js'));
});
