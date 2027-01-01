import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { WORLD_IDS } from '../src/lib/worlds.ts';
import { loadMark } from '../src/lib/ident/single.js';
import { editions, use } from '../src/lib/ident/editions.js';

const { outputFiles: [{ text }] } = buildSync({
  stdin: {
    contents: `
      export { createSection } from './hooks/useActiveSection';
      export { pinDown } from './lib/scene/pins';
      export { backgroundJob } from './lib/background-job';
      export { Inked } from './lib/ghost/ink';
    `,
    resolveDir: 'src', loader: 'ts',
  },
  bundle: true, format: 'esm', write: false,
});
const { createSection, pinDown, backgroundJob, Inked } = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'));

test('裏で作った物が前後しても取り違えず、Worker を使えないときや途中で止まったときは元の計算へ戻す', async () => {
  const old = Object.getOwnPropertyDescriptors(globalThis);
  const messages = [];
  let starts = 0, stops = 0;
  const handler = { postMessage: data => messages.push(data), terminate: () => { stops++; } };
  try {
    globalThis.location = { protocol: 'file:' };
    globalThis.Worker = class {};
    globalThis.window = globalThis;
    const send = backgroundJob(() => { starts++; return handler; });
    assert.equal(await send('offline'), undefined);
    assert.equal(starts, 0);
    globalThis.location.protocol = 'http:';
    const first = send('a'), second = send('b');
    assert.equal(starts, 1);
    for (const { id, input } of messages.slice().reverse()) handler.onmessage({ data: { id, result: input.toUpperCase() } });
    assert.deepEqual(await Promise.all([first, second]), ['A', 'B']);
    const interrupted = [send('c'), send('d')];
    handler.onerror();
    assert.deepEqual(await Promise.all(interrupted), [undefined, undefined]);
    assert.equal(stops, 1);
    assert.equal(await send('e'), undefined);
    assert.equal(starts, 1);
    const broken = backgroundJob(() => { throw Error('unavailable'); });
    assert.equal(await broken('a'), undefined);
  } finally {
    for (const key of ['location', 'Worker', 'window']) {
      if (old[key]) Object.defineProperty(globalThis, key, old[key]);
      else delete globalThis[key];
    }
  }
});

test('章の購読者にだけ、移動したとき 1 度ずつ知らせる', () => {
  const section = createSection(), menu = [], audio = [];
  const stop = section.subscribe(() => menu.push(section.read()));
  section.subscribe(() => audio.push(section.read()));
  section.set('about');
  section.set('about');
  stop();
  section.set('works');
  section.set('');
  assert.deepEqual(menu, ['about']);
  assert.deepEqual(audio, ['about', 'works', '']);
});

test('1 つずつ開いた標志は、表紙でまとめて開いた版と同じ絵・時間・仕上げになる', async () => {
  const path = globalThis.Path2D, matrix = globalThis.DOMMatrix;
  class Outline { constructor() { return new Proxy(this, { get: (_, __, self) => () => self }); } }
  globalThis.Path2D ??= Outline;
  globalThis.DOMMatrix ??= Outline;
  try {
    for (const flat of [false, true]) {
      const full = flat ? await import('../src/lib/ident/flat.js') : await import('../src/lib/ident/drawn.js');
      for (const key of WORLD_IDS) {
        use({ editions: {}, firsts: [] });
        await loadMark(key, flat);
        const expected = full.editions[key];
        assert.deepEqual(Object.keys(editions), expected ? [key] : []);
        for (const field of ['shader', 'maps', 'rest', 'fit', 'overlap']) {
          assert.deepEqual(editions[key]?.[field], expected?.[field], key + ' ' + field);
        }
        const same = editions[key];
        await loadMark(key, flat);
        assert.equal(editions[key], same);
      }
      use(full);
      for (const key of WORLD_IDS) {
        await loadMark(key, flat);
        assert.equal(editions[key], full.editions[key]);
      }
    }
  } finally {
    use({ editions: {}, firsts: [] });
    if (path) globalThis.Path2D = path; else delete globalThis.Path2D;
    if (matrix) globalThis.DOMMatrix = matrix; else delete globalThis.DOMMatrix;
  }
});

test('粘土を同時に頼んでも、別の場面の頂点・色・索引を書き換えない', async () => {
  const { outputFiles: [js] } = buildSync({
    entryPoints: ['src/lib/stage/clay.ts'], bundle: true, format: 'esm', write: false,
  });
  const { clay } = await import('data:text/javascript;base64,' + Buffer.from(js.text).toString('base64'));
  const parts = [
    { a: [0, 0, 0], r: 0.16, color: '#ee4455', size: [0.8, 1.1, 1], turn: [0, 0, 0.1] },
    { a: [0.12, 0.02, 0], b: [0.18, 0.13, 0.02], r: 0.05, twin: true, color: '#fff' },
  ];
  let calls = 0;
  const make = (cell = 0.018) => clay(structuredClone(parts), cell, async () => { calls++; });
  const [one, two] = await Promise.all([make(), make()]);
  const initial = calls;
  assert.ok(initial > 0);
  one.translate(5, 6, 7);
  one.index.array.fill(0);
  one.attributes.color.array.fill(0);
  const three = await make();
  assert.equal(calls, initial);
  for (const key of ['position', 'normal', 'color']) {
    assert.deepEqual(three.attributes[key].array, two.attributes[key].array);
    assert.notEqual(three.attributes[key].array.buffer, two.attributes[key].array.buffer);
  }
  assert.deepEqual(three.index.array, two.index.array);
  assert.notDeepEqual(three.index.array, one.index.array);
  assert.notDeepEqual(three.attributes.position.array, one.attributes.position.array);
  assert.notDeepEqual(three.attributes.color.array, one.attributes.color.array);
  parts[0].color = '#2266ee';
  assert.notDeepEqual((await make()).attributes.color.array, two.attributes.color.array);
  assert.notEqual((await make(0.025)).attributes.position.count, two.attributes.position.count);
});

test('街路の草をまとめても、種類と 1 本ごとの位置・向き・大きさは同じ', async () => {
  const { outputFiles: [js] } = buildSync({
    stdin: {
      contents: `
        export { plant, seeded } from './lib/stage/leaves';
        export { field } from './lib/stage/field';
        export { Group, BoxGeometry, Mesh, MeshStandardMaterial, Scene, DirectionalLight, PerspectiveCamera, Matrix4, Frustum } from 'three';
      `,
      resolveDir: 'src', loader: 'ts',
    },
    bundle: true, format: 'esm', write: false,
  });
  const { plant, seeded, Group, BoxGeometry, Mesh, MeshStandardMaterial, field, Scene, DirectionalLight, PerspectiveCamera, Matrix4, Frustum } = await import('data:text/javascript;base64,' + Buffer.from(js.text).toString('base64'));
  const plants = new Group();
  for (let i = 1; i <= 3; i++) plants.add(new Mesh(new BoxGeometry(i, 1, 1), new MeshStandardMaterial()));
  const spots = Array.from({ length: 800 }, (_, i) => ({ x: i % 23, z: -i % 74, size: 1, y: 0 }));
  const scene = new Scene(), camera = new PerspectiveCamera(60, 0.5, 0.1, 100), sun = new DirectionalLight();
  scene.add(sun);
  sun.castShadow = true;
  sun.shadow.autoUpdate = false;
  let tick;
  const scatter = field({ scene, camera, each: fn => { tick = fn; } });
  const a = seeded(7), b = seeded(7);
  const normal = plant(plants, spots, a, {}), street = scatter(plants, spots, b, {});
  const matrices = meshes => meshes.flatMap(m => Array.from({ length: m.count }, (_, i) =>
    [m.geometry.parameters.width, ...m.instanceMatrix.array.slice(16 * i, 16 * (i + 1))].join(','))).sort();
  const all = matrices(normal);
  assert.equal(a(), b());
  assert.equal(all.length, spots.length);
  assert.deepEqual(matrices(street), all);
  assert.ok(street.length < normal.length);
  camera.position.set(4, 2, -25);
  for (const aspect of [0.5, 1.6]) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    for (const x of [-8, 15, 46]) {
      camera.lookAt(x, 0, -40);
      camera.updateMatrixWorld();
      const view = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      sun.shadow.needsUpdate = false;
      tick();
      assert.deepEqual(matrices(street), matrices(normal.filter(m => view.intersectsObject(m))));
      const versions = street.map(m => m.instanceMatrix.version);
      tick();
      assert.deepEqual(street.map(m => m.instanceMatrix.version), versions);
      sun.shadow.needsUpdate = true;
      tick();
      assert.deepEqual(matrices(street), all);
    }
  }
});

test('印は全ての幅を先に読み、動いたものだけを書き換える', () => {
  const steps = [];
  const make = dataset => ({
    dataset,
    get offsetWidth() { steps.push('read'); return 60; },
    style: {
      getPropertyValue() { return this.value; },
      setProperty(name, value) { assert.equal(name, '--pin'); steps.push('write'); this.value = value; },
    },
  });
  const nodes = [make({ pin: 'a' }), make({ pin: 'b' }), make({ pin: 'c', loose: '' })];
  globalThis.document = { querySelectorAll: () => nodes };
  try {
    const move = () => pinDown({ clientWidth: 400, clientHeight: 800 }, id => id === 'b' ? [12, 12] : [450, 1000]);
    move();
    assert.deepEqual(steps, ['read', 'read', 'write', 'write', 'write']);
    assert.deepEqual(nodes.map(node => node.style.value), ['340.0px 688.0px', '44.0px 44.0px', '450.0px 1000.0px']);
    steps.length = 0;
    move();
    assert.deepEqual(steps, ['read', 'read']);
  } finally {
    delete globalThis.document;
  }
});

test('墨の転写を変化した所に絞っても、戻り・色替えを含む全ての画素が一致する', () => {
  const width = 24, height = 11, raw = new Uint8ClampedArray(width * height * 4);
  const canvas = new Uint8ClampedArray(raw.length).fill(99);
  for (let i = 0; i < raw.length / 4; i++) {
    raw[4 * i] = i % 256;
    if (i % 5) raw[4 * i + 3] = 10 + i % 245;
  }
  const sizes = [];
  let colour = [71, 93, 112];
  const ink = new Inked({ canvas: { width, height }, getImageData: () => ({ data: raw }) }, {
    createImageData: () => ({ width, height, data: new Uint8ClampedArray(raw.length) }),
    putImageData({ data }, x, y, left = 0, top = 0, w = width, h = height) {
      assert.equal(x + y, 0);
      sizes.push(w * h);
      for (let j = top; j < top + h; j++) {
        const start = (j * width + left) * 4;
        canvas.set(data.subarray(start, start + w * 4), start);
      }
    },
  }, [colour]);
  for (const step of [66, 72, 201, 10, 75, 0, 1, 256, 128]) {
    if (step === 75) { colour = [91, 1, 38]; ink.tint(colour); }
    ink.to(step / 256);
    const full = new Uint8ClampedArray(raw.length);
    for (let i = 0; i < raw.length; i += 4) {
      if (raw[i + 3]) full.set(colour, i);
      if (raw[i] < step) full[i + 3] = raw[i + 3];
    }
    assert.deepEqual(canvas, full);
  }
  assert.ok(sizes.some(n => n < width * height));
});
