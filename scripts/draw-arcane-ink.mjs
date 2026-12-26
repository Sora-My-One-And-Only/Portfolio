// ARCANE CHRONICLE の世界の専用ページで使う、筆とペンの跡（src/assets/textures/arcane/）。線・題名の下の飾り・印・枠・水彩のひと塗り・絵の縁。
// 章の紙に描く線と、同じペン（lib/scene/arcane-pen.ts）で描くので、専用ページでも同じ手になる。どれも形だけの絵で、色は CSS で付ける（mask）。
// 使い方: node scripts/draw-arcane-ink.mjs <Chrome の場所>
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';

const [chrome] = process.argv.slice(2);
if (!chrome) throw Error('Chrome の場所を渡してください');
const root = fileURLToPath(new URL('../', import.meta.url)), out = join(root, 'src/assets/textures/arcane');

const drawing = `
import { Pen, chance, drift } from './src/lib/scene/arcane-pen';
import { EMBLEMS, trace } from './src/lib/scene/arcane-glyphs';
const { PI, sin, cos, min, max, abs, floor, exp } = Math, TAU = PI * 2, FINE = 4;
const save = (name, canvas, quality = 0.9) => document.body.append(Object.assign(document.createElement('p'), { textContent: name + ' ' + canvas.toDataURL('image/webp', quality) }));
const board = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** ペンの線を、大きく描いてから縮める。座標は、できあがりの px */
function inked(name, w, h, draw, color = '#000') {
  const pen = new Pen(), big = board(w * FINE, h * FINE), c = big.getContext('2d');
  draw(pen);
  c.scale(FINE, FINE);
  c.fillStyle = color;
  for (let i = 0, d = pen.lines; i < d.length; i += 11) {
    const [ax, ay, bx, by, wa, wb] = d.subarray(i, i + 6), long = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / long / 2, ny = (bx - ax) / long / 2;
    c.beginPath(); c.moveTo(ax + nx * wa, ay + ny * wa); c.lineTo(bx + nx * wb, by + ny * wb); c.lineTo(bx - nx * wb, by - ny * wb); c.lineTo(ax - nx * wa, ay - ny * wa); c.fill();
    c.beginPath(); c.arc(ax, ay, wa / 2, 0, TAU); c.arc(bx, by, wb / 2, 0, TAU); c.fill();
  }
  const small = board(w, h), s = small.getContext('2d');
  s.imageSmoothingQuality = 'high';
  s.drawImage(big, 0, 0, w, h);
  save(name, small);
}
/** 画素ごとに、濃さ（0〜1）を決める */
function toned(name, w, h, tone, quality) {
  const canvas = board(w, h), c = canvas.getContext('2d'), image = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) image.data[(y * w + x) * 4 + 3] = 255 * min(1, max(0, tone((x + 0.5) / w, (y + 0.5) / h)));
  c.putImageData(image, 0, 0);
  save(name, canvas, quality);
}
const hash = (x, y) => chance(x * 1.37 + y * 57.31), ease = f => f * f * (3 - 2 * f), mix = (a, b, t) => a + (b - a) * t;
const noise = (x, y) => { const i = floor(x), j = floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const step = (a, b, x) => ease(min(1, max(0, (x - a) / (b - a))));
/** 横に引いた、手の線。lift は、たわみの大きさ */
const across = (x0, x1, y, lift, seed) => Array.from({ length: 90 }, (_, i) => { const t = i / 89; return [x0 + (x1 - x0) * t, y + lift * drift(t * 3.4 + seed)]; });

// 区切りの線。太い 1 本に、細い 1 本が寄りそう
inked('rule', 1400, 14, pen => { pen.stroke(across(4, 1396, 6, 2.4, 3), { w: 3.4, taper: [0.02, 0.3] }); pen.stroke(across(90, 1180, 10.5, 1.6, 9), { w: 1.1, taper: [0.1, 0.2] }); });
// 行と行の間の、細い線
inked('hair', 1400, 8, pen => { pen.stroke(across(3, 1397, 4, 1.7, 21), { w: 1.7, taper: [0.03, 0.25] }); });
// ボタンや、せまい列の線。長い線を縮めて使うと、にじんで見えるので、短いものを別に引く
inked('dash', 300, 10, pen => { pen.stroke(across(2, 298, 5, 1.5, 6), { w: 2.7, taper: [0.05, 0.24] }); });
inked('dash2', 300, 8, pen => { pen.stroke(across(3, 297, 4, 1.2, 27), { w: 1.6, taper: [0.06, 0.2] }); });
// 題名の下の線と、その先の巻き
inked('sweep', 320, 22, pen => { pen.stroke(across(3, 322, 8, 2, 14).map(([x, y], i) => [x, y - i * 0.02]), { w: 5, taper: [0.05, 0.001] }); pen.stroke(across(22, 268, 16.5, 1.4, 5), { w: 1.3, taper: [0.1, 0.3] }); });
inked('curl', 46, 46, pen => { pen.stroke(Array.from({ length: 64 }, (_, i) => { const t = i / 63; if (t < 0.36) return [t / 0.36 * 26, 47 - 4.4 * sin(t / 0.36 * 1.5)]; const u = (t - 0.36) / 0.64, a = PI * 0.62 - u * PI * 2.15, r = 17.5 * (1 - u * 0.66); return [33.5 + cos(a) * r * 1.02, 26.6 + sin(a) * r]; }).map(([x, y]) => [x * 0.767, y * 0.767]), { w: 4.8, taper: [0.001, 0.16] }); });
// 縦の線。書きこみの脇に引く
inked('side', 14, 400, pen => { pen.stroke(across(4, 396, 6, 1.8, 31).map(([x, y]) => [y, x]), { w: 3.6, taper: [0.04, 0.3] }); pen.stroke(across(40, 330, 11, 1.2, 44).map(([x, y]) => [y, x]), { w: 1.1, taper: [0.1, 0.2] }); });
// 四角い枠。角で、線が少し行きすぎる（border-image で伸ばす。mask にできないので、これだけは、墨の色で描いておく）
inked('frame', 240, 240, pen => {
  const line = (ax, ay, bx, by, w, seed) => pen.stroke(Array.from({ length: 40 }, (_, i) => { const t = i / 39, off = 1.1 * drift(t * 3 + seed); return [ax + (bx - ax) * t + (ax === bx ? off : 0), ay + (by - ay) * t + (ax === bx ? 0 : off)]; }), { w, taper: [0.05, 0.12] });
  line(4, 13, 234, 13, 1.7, 1); line(227, 5, 227, 236, 2.1, 5); line(236, 227, 6, 227, 2.3, 9); line(13, 235, 13, 4, 1.6, 13);
  line(20, 17.5, 150, 17.5, 0.8, 17); line(222.5, 90, 222.5, 224, 0.8, 21);
}, '#3f4946');
// 番号を囲む輪と、星
inked('round', 96, 96, pen => { pen.arc(41, 1.1, 1.1 + TAU * 1.03, { w: 3.4, taper: [0.06, 0.2] }, 48, 48); pen.arc(36, 4, 4 + TAU * 0.8, { w: 1.1, taper: [0.1, 0.2] }, 48, 48); });
inked('star', 64, 64, pen => pen.star(32, 32, 31, 21, -PI / 2, {}));
// 4 つの属性の印（火・水・雷・風）
['fire', 'water', 'thunder', 'wind'].forEach((name, i) => inked(name, 200, 200, pen => {
  pen.arc(92, -2, -2 + TAU * 1.02, { w: 6.2, taper: [0.05, 0.12] }, 100, 100);
  pen.arc(80, 1, 1 + TAU, { w: 2 }, 100, 100);
  pen.shape(trace(EMBLEMS[i], 5), 100, 100, 1.12, 0, { w: 6.6 });
}));

// 水彩のひと塗りと、印の中の丸い色。中は水が引いて薄く、縁に顔料がたまる
const wash = (wide, tall, soft, seed) => (u, v) => {
  const x = u * wide, y = v * tall, r = soft * tall, p = max(abs(x - wide / 2) - wide / 2 + r, 0), q = max(abs(y - tall / 2) - tall / 2 + r, 0), far = r - Math.hypot(p, q);
  const edge = min(far, tall / 2) - 0.15 * noise(x * 1.5 + seed, y * 1.7) - 0.05 * noise(x * 4.6, y * 4.6 + seed) - 0.012 * noise(x * 15, y * 15) - 0.02;
  return step(0, 0.012, edge) * (0.40 + 0.30 * noise(x * 0.9 + 20, y * 1.4 + seed) + 0.46 * exp(-max(edge, 0) * 30));
};
toned('dab', 420, 112, wash(3.75, 1, 0.5, 4), 0.85);
toned('pool', 200, 200, wash(1.25, 1.25, 0.5, 17), 0.85);
/** 絵の縁。many 回の筆で、右へ、左へとぬる。両端は毛先にばらけ、上下はゆるく波打つ（章の紙に描く絵 arcane-plates.ts と、同じぬり方） */
const edges = (many, seed, loose) => (x, y) => {
  let here = 0;
  for (let f = 0; f < many; f++) {
    const u = f % 2 ? 1 - x : x, v = (y - (f + 0.5) / many) * many + 0.16 * (noise(u * 3, f * 7 + seed) - 0.5), body = step(0, 0.06, 0.6 + 0.12 * noise(u * 11, f + 40) - abs(v));
    if (body <= 0) continue;
    const hair = noise(u * 4 + f * 3, v * 9 + f * 11) * 0.55 + noise(u * 9, v * 24 + f * 5) * 0.45, tip = noise(u * 5 + 9, v * 13 + f * 3) * 0.6 + noise(u * 9, v * 31 + f) * 0.4;
    here = max(here, body * step(0, 0.006, 1 - loose * 0.028 * hair * hair * 2 - u) * step(0, 0.006, u - loose * 0.016 * tip * tip * 2));
  }
  const up = 0.004 + 0.014 * noise(x * 7 + seed, 1) + 0.003 * noise(x * 34, 5), down = 0.004 + 0.015 * noise(x * 6, 9 + seed) + 0.003 * noise(x * 39, 15);
  return here * step(0, 0.005, y - up) * step(0, 0.005, 1 - y - down);
};
toned('plate', 960, 540, edges(7, 3, 1.5), 0.6);
toned('strip', 1200, 388, edges(3, 11, 1.2), 0.6);
`;
const code = buildSync({ stdin: { contents: drawing, resolveDir: root }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;

const work = mkdtempSync(join(tmpdir(), 'arcane-ink-'));
try {
  const page = join(work, 'index.html');
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><body><script>${code.replace(/<\/script/gi, '<\\/script')}</script>`);
  const html = execFileSync(chrome, ['--headless=new', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${join(work, 'profile')}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  mkdirSync(out, { recursive: true });
  const found = [...html.matchAll(/<p>([\w-]+) data:image\/webp;base64,([^<]+)<\/p>/g)];
  if (!found.length) throw Error('絵ができなかった');
  for (const [, name, data] of found) { const file = Buffer.from(data, 'base64'); writeFileSync(join(out, `${name}.webp`), file); console.log(name, file.length); }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
