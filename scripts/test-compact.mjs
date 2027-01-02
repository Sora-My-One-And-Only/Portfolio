import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { buildSync } from 'esbuild';
import sharp from 'sharp';
import { economy, rasterBudget } from '../src/lib/graphics.ts';

test('表紙の五つの場面は document のないワーカーでも初期化できる', () => {
  const js = buildSync({
    entryPoints: ['src/components/cover/blueprint.worker.ts'], bundle: true,
    format: 'iife', write: false, define: { 'import.meta.env.DEV': 'false' },
  }).outputFiles[0].text;
  const messages = [];
  const self = { postMessage(data) { messages.push(data); } };
  class OffscreenCanvas { getContext() { return {}; } }
  runInNewContext(js, { self, OffscreenCanvas });
  self.onmessage({ data: { init: new OffscreenCanvas(), start: 0 } });
  assert.deepEqual(messages, []);
});

test('端末が知らせていない値を低性能とみなさない。節約モードと小さい端末を区別する', () => {
  assert.equal(economy(undefined, undefined, true, false), false);
  assert.equal(economy(0, 0, false, false), false);
  assert.equal(economy(8, 8, true, false), false);
  assert.equal(economy(4, 8, false, false), true);
  assert.equal(economy(8, 4, true, false), true);
  assert.equal(economy(8, 4, false, false), false);
  assert.equal(economy(8, 2, false, false), true);
  // iPhone（メモリは申告せず、コア数はいつも 2 か 4）を、性能の低い携帯とみなさない
  assert.equal(economy(undefined, 4, true, false), false);
  assert.equal(economy(undefined, 2, true, false), false);
  assert.equal(economy(8, 16, false, true), true);
});

test('メモリに余裕のある携帯では重い街だけを縮め、明示的な画質を優先する', () => {
  const js = buildSync({
    entryPoints: ['src/lib/graphics.ts'], bundle: true, format: 'iife',
    globalName: 'graphics', write: false,
  }).outputFiles[0].text;
  const location = { search: '' };
  const context = {
    location, URLSearchParams, navigator: { deviceMemory: 8, hardwareConcurrency: 8 },
    innerWidth: 412, matchMedia: () => ({ matches: true }),
  };
  const choose = runInNewContext(js + '\ngraphics.compactGraphics', context);
  assert.equal(choose(), false);
  assert.equal(choose(true), true);
  location.search = '?quality=full';
  assert.equal(choose(true), false);
  location.search = '';
  context.innerWidth = 1200;
  assert.equal(choose(true), false);
  location.search = '?quality=lite';
  assert.equal(choose(), true);
});

test('省資源の一覧で使う各表紙は同じ比率の小さい WebP、本文の原画はそのまま', async () => {
  for (const [base, source, target, pattern, max] of [
    ['src/content/works', 'src/assets/illustrations', 'src/assets/compact/cards', /illustrations\/([\w-]+\.jpg)/, 640],
    ['src/content/analysis', 'public/analysis', 'public/analysis/thumbs', /cover: 'analysis\/(hero-[\w-]+\.webp)'/, 768],
  ]) {
    const cards = readdirSync(base).filter(file => file.endsWith('.ts'))
      .map(file => readFileSync(base + '/' + file, 'utf8').match(pattern)?.[1]).filter(Boolean);
    assert.ok(cards.length, base);
    for (const name of cards) {
      const a = source + '/' + name, b = target + '/' + name.replace(/\.jpg$/, '.webp');
      const [full, small] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
      assert.equal(small.format, 'webp');
      assert.ok(small.width <= max && Math.abs(small.width * full.height / full.width - small.height) < 1, name);
      assert.ok(statSync(b).size < statSync(a).size, name);
    }
  }
});

test('裏のスレッドで描いても、public の絵は、ページと同じ場所から読む', () => {
  const js = buildSync({ entryPoints: ['src/lib/asset-url.ts'], bundle: true, write: false, format: 'cjs', define: { 'import.meta.env.BASE_URL': '"./"' } }).outputFiles[0].text;
  const from = (document, self) => { const module = { exports: {} }; new Function('module', 'exports', 'document', 'self', js)(module, module.exports, document, self); return module.exports.assetUrl; };
  assert.equal(from({}, {})('analysis/a.webp'), './analysis/a.webp');
  const worker = from(undefined, { location: { href: 'https://example.test/Portfolio/assets/world.worker-abc.js' } });
  assert.equal(worker('analysis/a.webp'), 'https://example.test/Portfolio/analysis/a.webp');
  assert.equal(worker('https://example.test/b.webp'), 'https://example.test/b.webp');
});

test('一度の引っ掛かりや休止中は画質を落とさず、遅れが続くと段階的に下げて下限を守る', () => {
  const small = rasterBudget(true, 25, 30, 0.5, 0.84, 30);
  const full = rasterBudget(false, 25, 30, 0.5, 0.84, 30);
  for (const tier of [small, full]) {
    for (let i = 0; i < 300; i++) {
      tier.sample(34, false);
      tier.sample(200);
      tier.sample(i % 30 === 0 ? 30 : 16.7);
    }
  }
  assert.equal(small.scale, 0.88);
  assert.equal(full.scale, 1);
  for (let i = 0; i < 10; i++) small.sample(25);
  assert.ok(small.scale < 0.88);
  const current = small.scale;
  for (let i = 0; i < 30; i++) small.sample(40);
  assert.equal(small.scale, current);
  for (let i = 0; i < 500; i++) small.sample(40);
  assert.equal(small.scale, 0.59);
  const slow = rasterBudget(true, 25, 30, 0.5, 0.84, 30);
  for (let i = 0; i < 100; i++) slow.sample(1500);
  assert.equal(slow.scale, 0.88);
  for (let i = 0; i < 14; i++) slow.sample(100);
  assert.ok(slow.scale < 0.88);
  const heavy = rasterBudget(false, 25, 30, 0.5, 0.84, 30);
  for (let i = 0; i < 13; i++) heavy.sample(130);
  assert.equal(heavy.scale.toFixed(3), '0.706');
  // 0.1 秒の前後を行き来する端末でも、2 秒ほどで落とす
  const wavering = rasterBudget(false, 25, 30, 0.5, 0.84, 30);
  for (let i = 0; i < 22; i++) wavering.sample(i % 2 ? 97 : 102);
  assert.equal(wavering.scale.toFixed(3), '0.706');
});

function unpack(path) {
  const data = gunzipSync(readFileSync(path));
  assert.equal(data.toString('ascii', 0, 4), 'glTF', path);
  assert.equal(data.readUInt32LE(8), data.length, path);
  const offset = 20 + data.readUInt32LE(12);
  const json = JSON.parse(data.toString('utf8', 20, offset));
  const bin = data.subarray(offset + 8);
  assert.equal(data.readUInt32LE(offset), bin.length, path);
  const parts = json.bufferViews.map(part => {
    const start = part.byteOffset ?? 0;
    assert.equal(start % 4, 0, path);
    assert.ok(start + part.byteLength <= bin.length, path);
    return bin.subarray(start, start + part.byteLength);
  });
  return { json, parts };
}

test('縮小したモデルの参照先、節、アニメーション、頂点を保ち、すべての三角形が範囲内', () => {
  const dir = 'src/assets/compact/';
  const files = readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.pack'));
  for (const name of ['reader', 'strands', 'giraffe']) assert.ok(files.some(f => f.endsWith(name + '.pack')));
  for (const path of files) {
    const old = unpack('src/assets/models/' + path);
    const { json, parts } = unpack(dir + path);
    for (const key of ['nodes', 'meshes', 'animations', 'skins', 'materials', 'textures']) {
      assert.deepEqual(json[key], old.json[key], path + ' ' + key);
    }
    const seen = new Set();
    for (const mesh of json.meshes) for (const p of mesh.primitives) {
      for (const a of Object.values(p.attributes)) {
        const acc = json.accessors[a], view = acc.bufferView;
        assert.equal(acc.count, json.accessors[p.attributes.POSITION].count, path);
        assert.deepEqual(acc.min, old.json.accessors[a].min, path);
        assert.deepEqual(acc.max, old.json.accessors[a].max, path);
        if (seen.has(view)) continue;
        seen.add(view);
        if (parts[view].equals(old.parts[view])) continue;
        // 使われなくなった行を除くと、元の頂点と同じ順・同じバイト列になっている。
        const stride = json.bufferViews[view].byteStride;
        assert.ok(stride && acc.count < old.json.accessors[a].count, path);
        assert.equal(parts[view].length, acc.count * stride, path);
        let source = 0;
        for (let i = 0; i < parts[view].length; i += stride) {
          const row = parts[view].subarray(i, i + stride);
          while (source < old.parts[view].length && !row.equals(old.parts[view].subarray(source, source + stride))) source += stride;
          assert.ok(source < old.parts[view].length, path);
          source += stride;
        }
      }
      if (p.indices == null) continue;
      const v = json.accessors[p.attributes.POSITION], ix = json.accessors[p.indices];
      const bytes = { 5121: 1, 5123: 2, 5125: 4 }[ix.componentType];
      assert.ok(bytes && ix.count > 0 && ix.count <= old.json.accessors[p.indices].count, path);
      if ((p.mode ?? 4) === 4) assert.equal(ix.count % 3, 0, path);
      const indices = parts[ix.bufferView];
      for (let i = 0; i < ix.count; i++) {
        if (indices.readUIntLE((ix.byteOffset ?? 0) + i * bytes, bytes) >= v.count) assert.fail(path);
      }
    }
  }
});

test('季節の絵と奥行きの縦横比が一致し、置き換える素材は元より軽い', async () => {
  const dir = 'src/assets/compact/surfaces/';
  for (let i = 0; i < 6; i++) {
    const images = await Promise.all(['webp', 'fine.webp', 'png'].map(ext => sharp('src/assets/street/' + i + '.' + ext).metadata()));
    assert.deepEqual(images.map(({ width, height }) => [width, height]), [[576, 648], [1152, 1296], [240, 270]]);
    for (const image of images) assert.equal(image.width * 9, image.height * 8);
  }
  const mural = 'src/assets/compact/portal/mural.webp';
  const art = await sharp(mural).metadata();
  assert.ok(art.width <= 640 && art.height <= 640);
  assert.ok(statSync(mural).size < statSync('src/assets/scenes/portal/mural.webp').size);
  for (const name of readdirSync('src/assets/scenes/rescue').filter(f => /^glass-.+\.webp$/.test(f))) {
    const small = 'src/assets/compact/glass/' + name;
    const { width, height } = await sharp(small).metadata();
    assert.ok(width <= 384 && height <= 512, name);
    assert.ok(statSync(small).size < statSync('src/assets/scenes/rescue/' + name).size, name);
  }
  for (const name of readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.webp'))) {
    const { width, height } = await sharp(dir + name).metadata();
    assert.ok(width <= 256 && height <= 256, name);
    assert.ok(statSync(dir + name).size < statSync('src/assets/surfaces/' + name).size, name);
  }
});
