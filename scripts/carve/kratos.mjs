/**
 * God of War の世界の、社（やしろ）の壁に彫るもの。1 つずつ、別の板に彫ってから、1 枚の大きな絵にまとめる。
 *   node scripts/carve/kratos.mjs look [名前…]   仮の明かりで見る（node_modules/.cache/scenes/kratos/ に出る）
 *   node scripts/carve/kratos.mjs                 src/assets/textures/kratos/ に書き出す
 */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { BAND, Board, FLAT, TUBE, beside, clamp, curled, curve, look, LOW, measured, mix, move, noise, read, ring, slice, soft, step, straight, TOP, weave, widened } from './board.mjs';
import { chisel, hatchet, mountain, pine, rabbit, voyage, waves } from './figures.mjs';
import { body, head, ROUND_TRIP } from './serpent.mjs';

const ROUND = t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3));

/** ルーン。左上が (0, 0)、右下が (1, 1) の、まっすぐな線だけの文字。よくない団体が使う字（ᛟ ᛋ ᛉ ᛏ ᛇ）は入れない */
export const RUNES = {
  f: [[[.18, 1], [.18, 0]], [[.18, .40], [.82, .04]], [[.18, .70], [.82, .34]]],
  u: [[[.14, 1], [.14, 0], [.86, .32], [.86, 1]]],
  th: [[[.22, 0], [.22, 1]], [[.22, .22], [.78, .5], [.22, .78]]],
  a: [[[.22, 0], [.22, 1]], [[.22, 0], [.80, .30]], [[.22, .34], [.80, .64]]],
  r: [[[.20, 1], [.20, 0], [.76, .26], [.20, .52], [.82, 1]]],
  k: [[[.76, .10], [.24, .50], [.76, .90]]],
  g: [[[.06, .04], [.94, .96]], [[.94, .04], [.06, .96]]],
  w: [[[.24, 1], [.24, 0], [.78, .28], [.24, .56]]],
  h: [[[.16, 0], [.16, 1]], [[.84, 0], [.84, 1]], [[.16, .34], [.84, .66]]],
  n: [[[.5, 0], [.5, 1]], [[.16, .34], [.84, .62]]],
  i: [[[.5, 0], [.5, 1]]],
  j: [[[.52, .08], [.14, .37], [.52, .66]], [[.48, .34], [.86, .63], [.48, .92]]],
  b: [[[.22, 0], [.22, 1]], [[.22, 0], [.78, .25], [.22, .5], [.78, .75], [.22, 1]]],
  e: [[[.14, 1], [.14, 0], [.5, .32], [.86, 0], [.86, 1]]],
  m: [[[.12, 0], [.12, 1]], [[.88, 0], [.88, 1]], [[.12, 0], [.88, .44]], [[.88, 0], [.12, .44]]],
  l: [[[.24, 1], [.24, 0], [.78, .34]]],
  ng: [[[.5, .14], [.86, .5], [.5, .86], [.14, .5], [.5, .14]]],
  d: [[[.12, 0], [.12, 1], [.88, 0], [.88, 1], [.12, 0]]],
};
/** 文字を 1 つ刻む。(x, y) は真ん中、tall は高さ */
export const rune = (c, name, x, y, tall, o = {}) => RUNES[name].forEach(stroke => c.score(stroke.map(([u, v]) => [x + (u - 0.5) * tall * 0.62, y + (v - 0.5) * tall]), { wide: tall * 0.115, deep: 0.30, glow: 1, ...o }));

/** 'M… C… L… Z' の形を、点の並びにする */
const outline = (d, fn = p => p) => {
  const n = d.match(/[MCLZ]|-?[\d.]+/g), out = [];
  let i = 0, at = [0, 0], op = '';
  while (i < n.length) {
    if (/[MCLZ]/.test(n[i])) op = n[i++];
    if (op === 'Z') break;
    const take = () => [Number(n[i++]), Number(n[i++])];
    if (op === 'C') { const a = at, b = take(), c = take(), e = take(); for (let k = 1; k <= 14; k++) { const t = k / 14, s = 1 - t; out.push([0, 1].map(m => s * s * s * a[m] + 3 * s * s * t * b[m] + 3 * s * t * t * c[m] + t * t * t * e[m])); } at = e; } else { at = take(); out.push(at); }
  }
  return out.map(fn);
};

// ---------------------------------------------------------------- 表紙

/** 大蛇の頭。首は、右上の外へ抜ける */
function serpent(b) {
  body(b, curve([[31, -8, 6.6], [33.2, 2, 7.6], [34.6, 12, 9.0], [32.6, 21, 10.6], [27, 24.6, 11.8], [23, 24.8, 12.2]]), { from: 3 });
  head(b, { x: 25.6, y: 24.4, size: 0.80 });
}

/** 海：山なみと、父と子の舟 */
function sea(b) {
  mountain(b, 9, 19, 13, 8.4, { seed: 2, high: 0.36 }); mountain(b, 18.4, 19, 15, 11.6, { seed: 5, high: 0.42 }); mountain(b, 2.6, 19, 8, 5.4, { seed: 3, high: 0.36 }); mountain(b, 26.6, 19, 10, 6.2, { seed: 9, high: 0.36 });
  for (const [x, t] of [[5.8, 3.4], [12.4, 4.4], [14.2, 3.2], [23.6, 4.2], [25.4, 4.8], [30.4, 3.2]]) pine(b, x, 19.6, t);
  waves(b, 20.2, 0, 90, 4.6, 2.5, { shift: 0.4, fade: 9 });
  voyage(b, { x: 46, y: 18.6, size: 1.06 });
  waves(b, 23.0, -1, 91, 4.9, 2.8, { fade: 9 });
}
/** 父の背中の斧。舟の彫り物の、左上から (32, 3) の所に敷く */
const axe = b => hatchet(b, { x: 14, y: 15.6, size: 1.06 });

// ---------------------------------------------------------------- プロフィール

/** 先のとがった、くぼみの枠。真ん中の下が (5.5, 21.6) */
function niche(b, draw) {
  const arch = (d, tail = 0) => {
    const w = 4.3 - d, side = 9.2, out = [[5.5 - w, 20.6 + tail], [5.5 - w, side]];
    for (let k = 1; k <= 12; k++) { const t = k / 12, a = t * 1.06; out.push([5.5 - w + (1 - Math.cos(a)) * w * 1.958, side - Math.sin(a) * (w * 1.86)]); }
    return [...out, ...out.slice(0, -1).reverse().map(([x, y]) => [11 - x, y])];
  };
  const c = chisel(b);
  c.block(arch(-0.7, 0.2), { high: 0.75, puff: 0.35, gap: 0.45 });
  b.solid(straight(arch(0.35), { closed: true }), { high: -0.95, level: 0.5, puff: 0.5, gap: 0 });
  // 枠：2 本のひもが、よりあって上まで続く
  const frame = measured(arch(-0.12, 0).map(p => [...p, 0.8]));
  const twist = [0, Math.PI].map(k => beside(curve(arch(-0.12, 0).filter((_, i) => i % 2 === 0 || i < 2), { wide: 0.42 }), s => 0.24 * Math.sin(s / 1.05 * Math.PI + k), 0.42));
  weave(b, twist, { high: 0.30, level: 0.72, gap: 0.10, shape: ROUND, gold: 0.62 });
  void frame;
  draw(chisel(b, { level: -0.42 }), b);
  // 敷居
  c.block([[0.2, 20.2], [10.8, 20.2], [11, 22.0], [0, 22.0]], { high: 1.05, puff: 0.35, gap: 0.3 });
  c.score([[0.9, 21.1], [10.1, 21.1]], { wide: 0.18, deep: 0.16 });
}
const EAR = 'M52 43 C48 29 34 27 28 37 C22 47 22 70 26 88 C28 95 35.5 96 37 89 C38 78 38.5 64 45 54 C48 50 50 46.5 52 43 Z';
/** 自己紹介：赤い筋の入った、ひげのうさぎの面 */
const mask = b => niche(b, c => {
  const k = 0.108, at = ([x, y]) => [5.5 + (x - 60) * k, 11.4 + (y - 62) * k * 1.06], R = ([x, y]) => at([120 - x, y]);
  // ひげ：三つに分けて、輪で束ねる
  for (const [x, w, l] of [[-1.15, 1.25, 4.4], [1.15, 1.25, 4.4], [0, 1.7, 6.0]]) {
    c.line([[5.5 + x * 0.9, 13.0, w], [5.5 + x * 0.95, 13.0 + l * 0.5, w], [5.5 + x * 0.5, 13.0 + l, w * 0.35]], { high: 0.62, gap: 0.16 });
    for (const d of [-0.22, 0.2]) c.cut([[5.5 + (x + d * w) * 0.9, 13.6], [5.5 + (x + d * w) * 0.9, 13.0 + l * 0.52], [5.5 + (x + d * w) * 0.5, 13.0 + l * 0.92]], { wide: 0.12, deep: 0.14 });
  }
  c.block([[4.7, 16.9], [6.3, 16.9], [6.15, 17.7], [4.85, 17.7]], { high: 0.35, level: 0.55, puff: 0.2, gap: 0.08, gold: 0.95 });
  for (const f of [at, R]) c.mass(outline(EAR, f), { high: 0.85, puff: 0.75, gap: 0.2, skin(x, y, e, o) { o.h -= 0.16 * step(0.5, 0.95, e); } });
  c.disc(5.5, 11.4, 2.52, { ry: 2.42, high: 1.0, puff: 1.7, gap: 0.2, level: 0.15 });
  // 眉と鼻すじ
  for (const s of [-1, 1]) c.line([[5.5 + s * 0.28, 10.9, 0.34], [5.5 + s * 1.05, 10.15, 0.46], [5.5 + s * 2.1, 10.35, 0.2]], { high: 0.28, level: 1.08, gap: 0.08 });
  c.line([[5.5, 10.6, 0.44], [5.5, 12.3, 0.72]], { high: 0.30, level: 1.06, gap: 0.08 });
  // ボタンの目
  for (const s of [-1, 1]) {
    const x = 5.5 + s * 1.12, y = 11.35;
    c.hoop(x, y, 0.56, { wide: 0.24, high: 0.26, level: 1.02, gap: 0.08 });
    for (const t of [-1, 1]) c.score([[x - 0.26, y - 0.26 * t], [x + 0.26, y + 0.26 * t]], { wide: 0.15, deep: 0.16, glow: 1 });
  }
  // 赤い筋：左の額から、目を通って、ほおへ
  c.cut([[6.05, 9.05], [6.75, 10.2], [6.72, 12.0], [6.35, 13.4]], { wide: 0.62, deep: 0.03, red: 1, sharp: 6 });
  // 上に、輪と、下がる鎖
  c.line([[5.5, 5.0, 0.2], [5.5, 7.6, 0.2]], { high: 0.3, gap: 0.08 });
  c.hoop(5.5, 5.3, 0.62, { wide: 0.26, high: 0.4, gap: 0.1, gold: 0.9 });
});

/** 大がらす 1 羽。右を向いて、とまっている */
function raven(c, x, y, flip, letter) {
  const p = (points) => points.map(([a, b, w]) => [x + a * flip, y + b, ...(w ? [w] : [])]);
  // 尾
  for (const [d, l] of [[0.35, 3.5], [0, 3.9], [-0.35, 3.4]]) c.line(p([[-1.0, 1.2, 0.8], [-2.0 - d * 0.6, 2.6 + d, 0.66], [-1.6 - l * 0.38 - d, 1.4 + l * 0.72, 0.18]]), { high: 0.34, gap: 0.08 });
  // 足
  for (const d of [-0.35, 0.45]) c.stick(p([[d, 2.3], [d + 0.1, 3.5]]), { wide: 0.26, high: 0.3, gap: 0.06 });
  // 体
  c.mass(p([[2.55, -2.35], [2.0, -3.1], [0.95, -3.1], [0.35, -2.2], [-0.9, -1.0], [-1.7, 0.5], [-1.3, 2.0], [0.0, 2.75], [1.35, 1.9], [2.0, 0.2], [2.0, -1.2]]), { high: 0.9, puff: 1.0, gap: 0.16 });
  // くちばし
  c.mass(p([[2.35, -2.75], [3.3, -2.5], [4.25, -1.75], [3.3, -1.85], [2.35, -1.95]]), { high: 0.6, level: 0.25, puff: 0.4, gap: 0.08 });
  c.cut(p([[2.4, -2.25], [3.3, -2.12], [4.0, -1.82]]), { wide: 0.12, deep: 0.16 });
  c.disc(x + 1.72 * flip, y - 2.45, 0.27, { high: 0.12, level: 0.86, gap: 0.08, glow: 1 });
  // 翼：うずを巻く肩から、羽が重なって流れる
  for (const [k, l] of [[3, 4.3], [2, 4.0], [1, 3.5], [0, 2.9]]) c.line(p([[0.95 - k * 0.42, -0.75 + k * 0.42, 0.92], [-0.4 - k * 0.42, 0.75 + k * 0.40, 0.86], [-0.9 - k * 0.36 - l * 0.12, 0.7 + l * 0.62, 0.16]]), { high: 0.36, level: 0.72, gap: 0.10 });
  c.curl(p([[-0.6, 0.6, 0.6], [0.3, -0.6, 0.86], [1.05, -1.0, 0.9]]), 0.62, 1.15, flip, { high: 0.42, level: 0.92, gap: 0.12, shape: ROUND, gold: 0.8 });
  void letter;
}
/** ひととなり：考えと記憶、2 羽の大がらす */
const ravens = b => niche(b, c => {
  c.line([[1.6, 12.0, 0.8], [5, 11.55, 0.7], [9.4, 11.9, 0.55]], { high: 0.5, gap: 0.12 });
  c.line([[9.4, 19.4, 0.8], [6, 18.95, 0.7], [1.6, 19.3, 0.55]], { high: 0.5, gap: 0.12 });
  raven(c, 4.75, 8.25, 1); raven(c, 6.25, 15.65, -1);
});

/** プレイ履歴：コントローラーと、遊んだ数だけ刻んだ印 */
const pad = b => niche(b, c => {
  // 線が、上で結び目を作る
  weave(b, [soft(curve([[5.5, 10.4], [5.5, 9.0], [4.1, 7.6], [5.5, 6.0], [6.9, 4.8], [5.5, 3.6], [4.1, 4.8], [5.5, 6.0], [6.9, 7.6], [5.5, 9.0]].map(p => [...p, 0.42])), 0.5)], { high: 0.40, level: -0.42, gap: 0.12, shape: ROUND, gold: 0.7 });
  c.mass([[2.7, 10.2], [4.1, 10.0], [5.5, 10.35], [6.9, 10.0], [8.3, 10.2], [9.15, 11.6], [9.55, 14.0], [9.0, 15.3], [7.9, 14.9], [7.0, 13.5], [5.5, 13.2], [4.0, 13.5], [3.1, 14.9], [2.0, 15.3], [1.45, 14.0], [1.85, 11.6]], { high: 0.95, puff: 0.8, gap: 0.2 });
  // 十字キー・4 つのボタン・2 本のスティック
  c.block([[3.0, 10.95], [3.5, 10.95], [3.5, 11.45], [4.0, 11.45], [4.0, 11.95], [3.5, 11.95], [3.5, 12.45], [3.0, 12.45], [3.0, 11.95], [2.5, 11.95], [2.5, 11.45], [3.0, 11.45]], { high: 0.24, level: 0.9, puff: 0.14, gap: 0.08 });
  for (const [x, y] of [[7.75, 11.0], [8.35, 11.65], [7.75, 12.3], [7.15, 11.65]]) c.disc(x, y, 0.29, { high: 0.24, level: 0.9, puff: 0.2, gap: 0.08, glow: 1 });
  for (const x of [4.55, 6.45]) { c.hoop(x, 12.75, 0.52, { wide: 0.2, high: 0.22, level: 0.92, gap: 0.08 }); c.disc(x, 12.75, 0.32, { high: 0.28, level: 0.9, puff: 0.3, gap: 0.05 }); }
  c.block([[4.75, 10.85], [6.25, 10.85], [6.1, 11.75], [4.9, 11.75]], { high: 0.12, level: 0.94, puff: 0.12, gap: 0.08 });
  // 5 本ずつの、数えた印
  for (let r = 0; r < 2; r++) for (let g = 0; g < 2; g++) {
    const x = 2.6 + g * 3.3, y = 16.6 + r * 1.75;
    for (let k = 0; k < 4; k++) c.score([[x + k * 0.58, y], [x + k * 0.58 + 0.06, y + 1.15]], { wide: 0.17, deep: 0.26 });
    c.score([[x - 0.35, y + 0.95], [x + 2.15, y + 0.2]], { wide: 0.17, deep: 0.26, glow: r + g === 2 ? 0 : 0.0 });
  }
});

/** スキル：槌と火ばさみ、金床 */
const tools = b => niche(b, c => {
  // 金床
  c.block([[2.0, 15.0], [9.5, 15.0], [8.5, 16.5], [6.7, 16.9], [6.7, 18.3], [7.7, 19.6], [3.3, 19.6], [4.3, 18.3], [4.3, 16.9], [3.2, 16.3]], { high: 0.8, puff: 0.4, gap: 0.16 });
  c.score([[2.6, 15.55], [8.9, 15.55]], { wide: 0.12, deep: 0.12 });
  // 火ばさみ：2 本の腕が、釘の所で交わる
  c.line([[2.5, 14.0, 0.5], [3.5, 9.8, 0.55], [6.7, 6.6, 0.5], [6.4, 4.6, 0.42]], { high: 0.42, gap: 0.12 });
  c.line([[3.9, 14.2, 0.5], [4.2, 10.2, 0.55], [5.4, 6.8, 0.5], [6.9, 4.9, 0.42]], { high: 0.42, level: 0.18, gap: 0.12 });
  c.disc(4.35, 9.25, 0.36, { high: 0.3, level: 0.5, gap: 0.06, gold: 0.9 });
  // 槌
  c.stick([[7.6, 14.7], [5.9, 8.0]], { wide: 0.72, high: 0.62, level: 0.3, gap: 0.14 });
  for (const k of [0.2, 0.32, 0.44]) c.score([[7.6 - 1.7 * k - 0.4, 14.7 - 6.7 * k + 0.1], [7.6 - 1.7 * k + 0.4, 14.7 - 6.7 * k - 0.1]], { wide: 0.13, deep: 0.16 });
  c.block([[3.6, 8.1], [7.4, 6.95], [8.3, 9.5], [4.5, 10.65]], { high: 0.95, level: 0.45, puff: 0.5, gap: 0.18, skin(x, y, e, o) { if (e > 0.22 && e < 0.36) o.gold = 0.85; } });
  c.curl([[5.1, 9.6, 0.24], [5.7, 8.9, 0.3], [6.3, 8.8, 0.3]], 0.42, 1.2, 1, { high: 0.1, level: 1.36, gap: 0.05, glow: 1 });
  // 火花
  for (const [x, y, r] of [[2.4, 12.4, 0.2], [8.9, 13.0, 0.24], [8.6, 11.2, 0.16], [2.2, 10.2, 0.16], [9.0, 9.0, 0.14]]) { c.disc(x, y, r, { high: 0.3, gap: 0.05, gold: 1 }); }
});

// ---------------------------------------------------------------- 作品

/** 作品ごとの印。円の真ん中が (0, 0)、半径 3 */
const EMBLEMS = [
  // ARCANE CHRONICLE：呪文の炎と、まわりの四つの属性
  c => {
    c.mass([[0, -2.5], [0.55, -1.5], [1.45, -0.6], [1.5, 0.75], [0.7, 1.75], [-0.7, 1.75], [-1.5, 0.75], [-1.2, -0.35], [-0.65, -0.75], [-0.5, -1.6]], { high: 0.7, puff: 0.8, gap: 0.14, gold: 0.9 });
    c.mass([[0.05, -0.6], [0.6, 0.2], [0.55, 1.0], [0, 1.35], [-0.55, 1.0], [-0.5, 0.35]], { high: 0.3, level: 0.55, puff: 0.4, gap: 0.1, glow: 1 });
    for (const [x, y] of [[-2.05, -1.55], [2.05, -1.55], [-2.05, 1.75], [2.05, 1.75]]) c.disc(x, y, 0.36, { high: 0.4, gap: 0.08, glow: 1 });
  },
  // SUNDERPLATE：剣に割られた盾
  c => {
    for (const s of [-1, 1]) c.mass([[0.30 * s, -1.9], [1.3 * s, -1.75], [2.2 * s, -1.2], [2.25 * s, 0.4], [1.5 * s, 1.75], [0.55 * s, 2.45], [0.12 * s, 1.4], [0.52 * s, 0.5], [0.10 * s, -0.4], [0.50 * s, -1.1]], { high: 0.6, puff: 0.45, gap: 0.14 });
    for (const [x, y] of [[-1.35, -0.9], [1.35, -0.9], [-1.3, 0.7], [1.3, 0.7]]) c.disc(x, y, 0.26, { high: 0.2, level: 0.56, gap: 0.05, gold: 0.9 });
    c.line([[0, -2.75, 0.10], [0, -2.0, 0.42], [0, 1.0, 0.46], [0, 1.3, 0.42]], { high: 0.55, level: 0.35, gap: 0.12 });
    c.stick([[-0.85, 1.35], [0.85, 1.35]], { wide: 0.32, high: 0.42, level: 0.5, gap: 0.08, gold: 0.9 });
    c.stick([[0, 1.35], [0, 2.4]], { wide: 0.32, high: 0.4, level: 0.42, gap: 0.08 });
    c.disc(0, 2.55, 0.28, { high: 0.3, level: 0.45, gap: 0.05, gold: 0.9 });
  },
  // DESTINY BREAKER：六つの穴の弾倉
  c => {
    c.disc(0, 0, 2.4, { high: 0.65, puff: 0.4, gap: 0.16 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 - Math.PI / 2; c.disc(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0.56, { high: -0.62, level: 0.66, puff: 0.16, gap: 0 }); c.hoop(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0.60, { wide: 0.15, high: 0.12, level: 0.62, gap: 0.04, gold: 0.9 }); }
    c.disc(Math.cos(-Math.PI / 2) * 1.45, -1.45, 0.42, { high: 0.35, level: 0.12, gap: 0, glow: 1 });
    c.disc(0, 0, 0.42, { high: 0.25, level: 0.62, gap: 0.06, gold: 0.9 });
    for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * Math.PI * 2 - Math.PI / 2; c.disc(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0.42, { high: -0.6, level: 0.62, puff: 0.2, gap: 0 }); }
  },
  // Level Builder：積んだ石の、段と塔
  c => {
    const box = (x, y, k = 1, o = {}) => { c.block([[x, y - 0.5 * k], [x + 0.9 * k, y], [x, y + 0.5 * k], [x - 0.9 * k, y]], { high: 0.14, level: 0.66, puff: 0.08, gap: 0.05, ...o }); c.block([[x - 0.9 * k, y + 0.06], [x, y + 0.56 * k], [x, y + 1.45 * k], [x - 0.9 * k, y + 0.95 * k]], { high: 0.12, level: 0.42, puff: 0.08, gap: 0.05 }); c.block([[x + 0.9 * k, y + 0.06], [x, y + 0.56 * k], [x, y + 1.45 * k], [x + 0.9 * k, y + 0.95 * k]], { high: 0.12, level: 0.26, puff: 0.08, gap: 0.05 }); };
    box(0, -0.62); box(-0.95, 0.42); box(0.95, 0.42); box(0, 0.95, 1, { gold: 0.8 }); box(0, -1.62, 1, { gold: 0.8 });
    c.stick([[0, -1.7], [0, -2.75]], { wide: 0.14, high: 0.35, level: 0.7, gap: 0.05 }); c.block([[0.05, -2.75], [0.95, -2.45], [0.05, -2.1]], { high: 0.25, level: 0.7, puff: 0.1, gap: 0.05, glow: 1 });
  },
  // GSParticleStudio：はじける火花
  c => {
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 - Math.PI / 2, l = k % 3 === 0 ? 2.6 : 1.9; c.line([[Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.34], [Math.cos(a) * l, Math.sin(a) * l, 0.05]], { high: 0.42, gap: 0.08, gold: k % 3 === 0 ? 0.95 : 0 }); if (k % 3) c.disc(Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0.17, { high: 0.3, gap: 0.05, glow: 1 }); }
    c.disc(0, 0, 0.66, { high: 0.5, level: 0.2, gap: 0.1, glow: 1 });
  },
];
/** 作品の印を彫った、円い板。輪が回っても、いつも上を向けて重ねるので、輪とは別に彫る */
const medal = k => b => {
  const O = 4.7, c = chisel(b);
  c.disc(O, O, 4.5, { high: 0.95, puff: 0.5, gap: 0.5, level: 0.6 });
  b.ribbon(ring(O, O, 4.0, 0.55), { high: 0.35, level: 1.52, gap: 0.12, shape: ROUND, gold: 0.75 });
  b.ribbon(ring(O, O, 3.45, 0.12), { high: -0.14, level: 1.55, gap: 0, shape: () => 1 });
  EMBLEMS[k](chisel(b, { x: O, y: O, level: 1.5 }));
};
/** 世界を渡る大きな輪。まわりに、作品の円い板が 5 つ載る */
function wheel(b) {
  const O = 18, c = chisel(b);
  // 真ん中から伸びる腕
  for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * Math.PI * 2 - Math.PI / 2; b.ribbon(straight([[O, O, 2.2], [O + Math.cos(a) * 16.2, O + Math.sin(a) * 16.2, 1.5]]), { high: 0.6, gap: 0.4, gold: 0 }); }
  // 外の輪：3 本のひもが編まれていく
  b.ribbon(ring(O, O, 16.2, 3.0), { high: 0.35, gap: 0.5, shape: FLAT });
  const n = 40, strand = k => measured(Array.from({ length: 1440 }, (_, i) => { const a = i / 1440 * Math.PI * 2, r = 16.2 + 0.82 * Math.sin(a * n / 2 + k * Math.PI); return [O + Math.cos(a) * r, O + Math.sin(a) * r, 0.52]; }), true);
  weave(b, [strand(0), strand(1)], { high: 0.42, level: 0.30, gap: 0.12, shape: ROUND, gold: 0.75 });
  for (const r of [14.75, 17.65]) b.ribbon(ring(O, O, r, 0.38), { high: 0.32, level: 0.3, gap: 0.1, shape: ROUND });
  // 内の輪に、ルーンを並べる
  b.ribbon(ring(O, O, 6.4, 2.5), { high: 0.75, gap: 0.45, shape: FLAT });
  const row = Object.keys(RUNES).slice(0, 15);
  row.forEach((name, k) => { const a = k / 15 * Math.PI * 2 - Math.PI / 2, d = { x: O + Math.cos(a) * 6.4, y: O + Math.sin(a) * 6.4, turn: a + Math.PI / 2 }; rune(chisel(b, d), name, 0, 0, 1.55); });
  for (const r of [5.0, 7.8]) b.ribbon(ring(O, O, r, 0.3), { high: 0.2, level: 0.62, gap: 0.08, shape: ROUND, gold: 0.8 });
  // 真ん中は、選んだ作品の名前を書く所。平らに彫り下げる
  c.disc(O, O, 4.9, { high: -0.45, level: 0.75, puff: 0.4, gap: 0 });
}

// ---------------------------------------------------------------- ゲーム分析

/** 世界の樹。幹が 2 つに分かれて、真ん中に、木の葉の形のうろができる */
function tree(b) {
  const O = 44, both = points => [points.map(([x, y, w]) => [O + x, y, w]), points.map(([x, y, w]) => [O - x, y, w])];
  const bark = (s, t, w, o) => { const a = t * w * 0.5; o.h += 0.13 * Math.sin(a * 5.2 + 1.7 * noise(s * 0.16, a * 0.8, 4) * 3) * step(1, 0.7, Math.abs(t)) + 0.05 * noise(s * 1.2, a * 5, 9); };
  // 根
  for (const root of [[[0, 48, 4.2], [4, 52, 3.4], [10, 53.6, 2.5], [17, 53.2, 1.8], [23, 55.2, 1.2], [27, 58, 0.8]], [[0, 48, 3.8], [2.4, 53, 3.0], [6.4, 57, 2.4], [8, 60, 2.2]]]) for (const side of both(root)) b.ribbon(curve(side), { high: 1.0, gap: 0.45, skin: bark, shape: ROUND });
  // 枝：上で左右へ張り出し、うずを巻く
  const limb = (points, r, turns, o = {}) => { for (const [k, side] of both(points).entries()) b.ribbon(curled(side, r, turns, k ? -1 : 1, { tip: 0.2 }), { high: 0.8, gap: 0.35, skin: bark, shape: ROUND, ...o }); };
  limb([[12, 13, 2.4], [18, 7.6, 2.2], [25, 6.0, 1.9], [32, 7.2, 1.6], [37.4, 9.4, 1.3]], 2.2, 1.05);
  limb([[8, 8, 2.0], [14, 3.4, 1.8], [22, 1.2, 1.5], [29, 1.4, 1.2]], 1.5, 1.0);
  limb([[15.5, 20, 1.6], [18.6, 14.8, 1.5], [23, 12.4, 1.2], [27, 12.4, 1.0]], 1.2, 1.0);
  // うろを囲む、2 本の幹。上と下で交わる
  const [right, left] = both([[1.5, 58, 5.4], [3.6, 51, 5.0], [10.6, 45.2, 4.4], [15.4, 37.4, 4.0], [16.8, 28.4, 3.8], [14.8, 19.6, 3.6], [9.4, 12.6, 3.4], [1.8, 8.0, 3.2], [-6.2, 4.6, 2.8], [-14, 0.6, 2.4], [-19, -5, 2.0]]);
  weave(b, [curve(right), curve(left)], { high: 1.35, gap: 0.5, skin: bark, shape: ROUND });
  // 幹をめぐる、金のひも
  for (const k of [0, 1]) { const path = slice(curve(k ? left : right), 9, 44); b.ribbon(beside(path, (s, w) => w * 0.30 * Math.sin(s / 3.4), () => 0.42), { high: 0.26, level: 1.22, gap: 0.10, shape: ROUND, gold: 0.85 }); }
  // 葉
  const c = chisel(b);
  for (const [x, y, a, k] of [[20, 5.6, -1.9, 1], [23.5, 4.9, -1.2, 1.1], [28, 5.2, -1.7, 1], [30.5, 8.6, 1.3, 1], [25.6, 7.6, 1.6, 1.1], [21, 8.6, 1.9, 1], [35, 7.4, -1.1, 0.9], [18, 1.6, -1.6, 0.9], [25, 2.4, 1.4, 0.9], [20.4, 11.4, -1.8, 0.8], [24.6, 13.6, 1.3, 0.8], [11, 4.2, -1.9, 0.9], [34, 10.2, 1.7, 0.9]]) for (const s of [1, -1]) {
    const L = chisel(b, { x: O + x * s, y, size: k, flip: s, turn: s > 0 ? a : -a });
    L.mass([[0, 0], [0.9, -0.62], [2.0, -0.5], [2.9, 0], [2.0, 0.5], [0.9, 0.62]], { high: 0.5, puff: 0.5, gap: 0.14, level: 0.15 });
    L.cut([[0.2, 0], [2.6, 0]], { wide: 0.12, deep: 0.2 });
  }
  void c;
}

/** 記事の題名を書く、つり下がった板。左に、ルーンのための円いくぼみ */
function slab(b) {
  const c = chisel(b);
  for (const x of [3.2, 21.4]) weave(b, [0, 1].map(k => curve(Array.from({ length: 14 }, (_, i) => [x + 0.13 * Math.sin(i * 1.4 + k * Math.PI), -0.8 + i * 0.2, 0.24]))), { high: 0.3, gap: 0.06, shape: ROUND });
  c.block([[0.7, 1.3], [23.9, 1.3], [24.6, 2.0], [24.6, 6.0], [23.9, 6.7], [0.7, 6.7], [0, 6.0], [0, 2.0]], { high: 0.7, puff: 0.3, gap: 0.35 });
  for (const x of [3.2, 21.4]) c.disc(x, 1.85, 0.24, { high: -0.5, level: 0.7, puff: 0.12, gap: 0 });
  c.disc(3.2, 4.15, 1.75, { high: -0.32, level: 0.7, puff: 0.3, gap: 0 });
  b.ribbon(ring(3.2, 4.15, 1.88, 0.22), { high: 0.2, level: 0.64, gap: 0.06, shape: ROUND, gold: 0.8 });
}

// ---------------------------------------------------------------- 連絡先・お礼・境目

/** 大蛇を呼ぶ角笛 */
function horn(b) {
  const path = curve([[4.0, 3.6, 0.9], [6.4, 9.4, 1.7], [12.4, 15.6, 3.0], [21, 18.8, 4.6], [30.5, 18.0, 6.2], [39.4, 13.4, 8.0], [46.4, 7.4, 9.8]]), L = path.long;
  // つり革
  weave(b, [curve([[9, 12, 0.8], [8, 19, 0.8], [14, 24.6, 0.8], [24, 23.4, 0.8], [34, 25.4, 0.8], [41, 21.6, 0.8], [38.6, 14, 0.8]]), curve([[9.6, 12, 0.6], [12, 20.6, 0.6], [18, 22.6, 0.6], [27, 25.2, 0.6], [37, 23.0, 0.6], [39.6, 14, 0.6]])], { high: 0.45, gap: 0.2, shape: ROUND, red: 0.8 });
  const bands = [[0.10, 0.9], [0.30, 1.1], [0.52, 1.3], [0.76, 1.6], [0.965, 1.5]];
  b.ribbon(path, { high: 2.5, gap: 0.6, shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.3)), skin(s, t, w, o) {
    o.h += 0.05 * noise(s * 0.5, t * 6, 2);
    for (const [f, wide] of bands) { const d = Math.abs(s - f * L) / wide; if (d < 1) { o.gold = 0.95; o.h = 0.26 * Math.sqrt(1 - d ** 6); const x = (s - f * L) / wide, wave = Math.sin(t * 9 + (f * 40)) * 0.42; if (Math.abs(Math.abs(x) - 0.80) < 0.06) o.h -= 0.16; else if (Math.abs(x) < 0.72) { const e = Math.min(Math.abs(x - wave), Math.abs(x + wave)); o.h += e < 0.17 ? 0.12 : -0.05; } } }
  } });
  // 帯と帯の間に、光るルーン
  const names = ['r', 'a', 'th', 'u', 'g', 'w', 'h', 'n', 'j', 'b', 'm', 'l', 'd'];
  let i = 0;
  for (let k = 1; k < bands.length; k++) {
    const from = bands[k - 1][0] * L + bands[k - 1][1], to = bands[k][0] * L - bands[k][1], count = [0, 3, 3, 3, 2][k];
    for (let q = 0; q < count; q++) { const s = mix(from, to, (q + 0.5) / count), p = path.findIndex(v => v.s >= s), a = path[p - 1], e = path[p + 1]; rune(chisel(b, { x: path[p].x, y: path[p].y, turn: Math.atan2(e.y - a.y, e.x - a.x) }), names[i++ % names.length], 0, 0, path[p].w * 0.50); }
  }
  // 口：だ円のふちと、暗い中
  const end = path.at(-1), before = path.at(-6), turn = Math.atan2(end.y - before.y, end.x - before.x), m = { x: end.x, y: end.y, turn };
  b.solid(move(ring(0, 0, 2.3, 1, 5.3), m), { high: 1.0, level: 2.0, puff: 0.5, gap: 0.3, gold: 0.95 });
  b.solid(move(ring(0.2, 0, 1.55, 1, 4.4), m), { high: -2.6, level: 2.9, puff: 1.2, gap: 0 });
  // 吹き口
  const s0 = path[0];
  b.solid(move(ring(0, 0, 0.5, 1, 0.95), { x: s0.x, y: s0.y, turn: Math.atan2(path[8].y - s0.y, path[8].x - s0.x) }), { high: 0.8, level: 0.6, puff: 0.4, gap: 0.2, gold: 0.95 });
}

/** いちばん高い山の頂。父と子が、灰を風に返す */
function summit(b) {
  const O = 38, c = chisel(b);
  // 日輪と、まっすぐな光の筋
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, l = k % 2 ? 16.4 : 19.6; if (Math.sin(a) > 0.55) continue; b.ribbon(straight([[O + Math.cos(a) * 11.6, 17 + Math.sin(a) * 11.6, 0.60], [O + Math.cos(a) * l, 17 + Math.sin(a) * l, 0.10]]), { high: 0.35, gap: 0.12, shape: ROUND, gold: 0.95 }); }
  c.disc(O, 17, 10.4, { high: 0.35, puff: 1.0, gap: 0.4, gold: 1 });
  b.ribbon(ring(O, 17, 9.2, 0.35), { high: -0.14, level: 0.36, gap: 0, shape: () => 1, gold: 0.5 });
  // うしろの山なみ
  mountain(b, 13, 40, 22, 14, { seed: 4, high: 0.4 }); mountain(b, 63.5, 40, 22, 15, { seed: 8, high: 0.4 }); mountain(b, 27, 41, 18, 12, { seed: 6, high: 0.45 }); mountain(b, 53, 41, 15, 9, { seed: 11, high: 0.45 });
  // 頂
  b.solid(straight([[O - 4.6, 22.6], [O - 1.6, 21.7], [O + 3.4, 21.9], [O + 6.2, 23.0], [O + 8.6, 26.8], [O + 12.4, 30.2], [O + 14.6, 34.6], [O + 20, 41], [O - 21, 41], [O - 15.4, 35.4], [O - 13.6, 31.2], [O - 9.4, 28.2], [O - 7.6, 24.8]], { closed: true }), { high: 0.95, puff: 1.2, gap: 0.45, skin(x, y, e, o) {
    // 尾根から左右へ、のみで段々に落とす。右ほど深い
    const u = x - O - 1.2 * Math.sin(y * 0.42), side = u > 0 ? 1 : -1, v = (y - 20) * 0.62 - Math.abs(u) * 0.50 + 0.35 * noise(x * 0.5, y * 0.5, 3), f = v - Math.floor(v);
    if (y > 25.4 + 1.2 * Math.sin(x * 1.1) + 0.5 * Math.sin(x * 2.7)) o.h -= (side > 0 ? 0.10 + 0.30 * f : 0.06 + 0.16 * f) * step(0.2, 1.2, e); else o.h += 0.12;
  } });
  // 足もとの帯。両端は、うずを巻く
  for (const f of [1, -1]) b.ribbon(move(curled([[0, 41, 1.5], [20, 41, 1.5], [32.6, 41, 1.3]], 1.9, 1.15, -1, { tip: 0.25 }), { x: O, flip: f }), { high: 0.8, gap: 0.4 });
  // 灰は、金の風になって、右の空へ流れる
  const wind = (points, r, turns, wide) => b.ribbon(curled(points, r, turns, -1, { tip: 0.25 }), { high: 0.5, level: 0.42, gap: 0.2, gold: 1 });
  wind([[O + 5.2, 13.6, 0.5], [O + 10, 10.4, 1.1], [O + 17, 10.8, 1.3], [O + 24, 7.6, 1.2], [O + 30, 5.6, 1.0]], 1.9, 1.1);
  wind([[O + 5.4, 14.2, 0.4], [O + 11, 13.8, 0.9], [O + 18, 15.0, 1.0], [O + 25, 12.6, 0.9], [O + 31.6, 12.0, 0.8]], 1.4, 1.1);
  wind([[O + 5.0, 13.0, 0.4], [O + 8.4, 7.8, 0.8], [O + 14, 5.0, 0.9], [O + 19, 3.4, 0.8]], 1.3, 1.1);
  for (const [x, y, r] of [[13, 7.4, 0.3], [21, 12.4, 0.26], [27, 10.2, 0.3], [34.6, 8.6, 0.24], [23, 4.4, 0.26], [29, 15.2, 0.22], [36, 14.4, 0.2]]) c.disc(O + x, y, r, { high: 0.4, gap: 0.06, gold: 1 });
  // 父（うしろ姿）：毛皮と、背中の斧
  const f = chisel(b, { x: O - 3.4, y: 22.4, size: 1.12, level: 0.75 });
  f.mass([[-2.5, -8.4], [-1.2, -9.4], [1.2, -9.4], [2.5, -8.4], [3.0, -5.8], [2.5, -2.6], [2.6, 0.2], [-2.6, 0.2], [-2.5, -2.6], [-3.0, -5.8]], { high: 0.9, puff: 1.2, gap: 0.24 });
  for (const s of [-1, 1]) for (const [x, y, l] of [[0.4, -8.9, 2.4], [1.2, -8.6, 2.6], [2.0, -8.0, 2.6], [2.6, -7.0, 2.4]]) f.line([[x * s, y, 0.95], [(x + 0.35) * s, y + l * 0.5, 0.8], [(x + 0.45) * s, y + l, 0.1]], { high: 0.4, level: 0.7, gap: 0.08 });
  f.line([[-2.5, -2.8, 0.8], [0, -2.4, 0.9], [2.5, -2.8, 0.8]], { high: 0.3, level: 0.75, gap: 0.1, red: 0.8 });
  f.stick([[1.7, -1.6], [-1.5, -8.4]], { wide: 0.42, high: 0.35, level: 0.95, gap: 0.1 });
  f.mass([[-2.2, -8.9], [-1.2, -9.5], [-0.6, -8.2], [-1.0, -7.2], [-2.0, -6.9], [-2.6, -5.8], [-3.6, -6.8], [-3.7, -8.4], [-3.0, -9.6]], { high: 0.42, level: 1.0, puff: 0.4, gap: 0.12, glow: 0 });
  f.curl([[-1.5, -8.2, 0.16], [-2.4, -8.4, 0.22], [-2.9, -8.0, 0.2]], 0.38, 1.1, -1, { high: 0.1, level: 1.4, gap: 0.04, glow: 1 });
  back(f, 0, -11.0, 1.75);
  // 子：両手を上げて、灰を放つ
  const k = chisel(b, { x: O + 3.0, y: 22.4, size: 1.0, level: 0.75 });
  k.line([[0.8, -5.0, 0.8], [2.0, -6.8, 0.68], [2.7, -8.6, 0.46]], { high: 0.5, gap: 0.14 });
  k.line([[-0.6, -5.0, 0.8], [0.9, -6.6, 0.68], [2.2, -8.2, 0.46]], { high: 0.45, gap: 0.14 });
  k.mass([[-1.2, -5.2], [0, -5.7], [1.2, -5.2], [1.5, -3.2], [1.6, 0.2], [-1.6, 0.2], [-1.5, -3.2]], { high: 0.75, puff: 0.8, gap: 0.2 });
  k.stick([[0.9, -5.6], [-0.5, -1.8]], { wide: 0.85, high: 0.4, level: 0.6, gap: 0.12, skin(s, t, w, o) { o.red = s < 0.8 ? 0.8 : 0; } });
  for (const d of [-0.28, 0, 0.28]) k.stick([[1.0 + d, -6.6], [0.86 + d, -5.6]], { wide: 0.15, high: 0.3, level: 0.5, gap: 0.04 });
  k.line([[-1.5, -1.8, 0.5], [0, -1.55, 0.55], [1.5, -1.8, 0.5]], { high: 0.2, level: 0.72, gap: 0.08, gold: 0.8 });
  back(k, 0, -6.9, 1.3);
}
/** うしろから見た、垂れ耳の頭。工作室のマークと同じ形 */
function back(c, x, y, r) {
  const k = r / 22, at = ([u, v]) => [x + (u - 60) * k, y + (v - 62) * k];
  c.disc(x, y, r, { ry: r * 0.92, high: 0.7, puff: r * 0.8, gap: 0.16, level: 0.35 });
  for (const f of [at, ([u, v]) => at([120 - u, v])]) c.mass(outline(EAR, f), { high: 0.62, puff: 0.42 * r, gap: 0.14, level: 0.55 });
}

/** しっぽ：細くなりながら、自分に 2 回からんで、最後は小さなうずになる */
function tail(b) {
  const loop = (x, y, r, from, to, wide) => Array.from({ length: 9 }, (_, i) => { const a = mix(from, to, i / 8) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r, wide - i * 0.06]; });
  const path = curled([[26.8, 1.9, 6.2], [26.8, 5, 6.1], [26.6, 9, 5.9], [24.6, 14.4, 5.7], [20.2, 18.4, 5.4], ...loop(13.4, 13.2, 6.6, 80, 385, 5.0), [18.6, 20.6, 3.9], [15.4, 24.8, 3.5], [13.4, 29.0, 3.1], [15.6, 32.8, 2.7], [20.0, 34.0, 2.3], [23.6, 32.4, 2.0]], 2.7, 1.3, -1, { tip: 0.16 });
  weave(b, [soft(path, 1.6)], { high: 1.9, gap: 0.55, shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)), skin: hide });
  // 胴とのつなぎ目を留める、金の輪
  b.ribbon(straight([[26.8, 0.6, 7.5], [26.8, 4.4, 7.5]]), { high: 2.35, gap: 0.5, shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3)), skin(s, t, w, o) {
    const x = Math.abs(s - 1.9) / 1.9, u = Math.asin(clamp(t, -1, 1)) * 3.4, wave = Math.sin(u * 2.2) * 0.42, d = Math.min(Math.abs((s - 1.9) / 1.9 - wave), Math.abs((s - 1.9) / 1.9 + wave));
    o.gold = x > 0.72 || d < 0.16 ? 0.95 : 0; o.red = x < 0.72 && d >= 0.16 ? 0.85 : 0; o.h += (x > 0.72 ? 0.16 : d < 0.16 ? 0.14 : -0.06) - 0.4 * Math.max(0, x - 0.9);
  } });
}
/** 胴と同じうろこ（組みひもの手で彫るとき用） */
let hide = () => {};
body({ ribbon: (_, o) => { hide = o.skin; } }, null);

/** 章の境目で、胴を留める円い盾。真ん中の印は、別の板 */
function boss(b) {
  const O = 5.6, c = chisel(b);
  c.disc(O, O, 5.2, { high: 2.6, puff: 0.6, gap: 0.6 });
  const n = 18, strand = k => measured(Array.from({ length: 720 }, (_, i) => { const a = i / 720 * Math.PI * 2, r = 4.35 + 0.42 * Math.sin(a * n / 2 + k * Math.PI); return [O + Math.cos(a) * r, O + Math.sin(a) * r, 0.36]; }), true);
  weave(b, [strand(0), strand(1)], { high: 0.32, level: 2.6, gap: 0.1, shape: ROUND, gold: 0.85 });
  b.ribbon(ring(O, O, 3.45, 0.36), { high: 0.3, level: 2.58, gap: 0.1, shape: ROUND, gold: 0.85 });
  c.disc(O, O, 3.2, { high: -0.45, level: 2.6, puff: 0.5, gap: 0 });
}

/** 胴の 1 くり返し。縦につなげて、道なりに曲げて貼る */
const strip = b => body(b, straight([[4, -3.44, 6.2], [4, ROUND_TRIP + 3.44, 6.2]]), { from: -3.44 });

/** 絵をはめる枠。内がわの穴は 36 × 20.25 */
function frame(b) {
  const x0 = 1.2, y0 = 1.2, x1 = 38.6, y1 = 22.85, c = chisel(b);
  const round = d => [[x0 - d, y0 - d], [x1 + d, y0 - d], [x1 + d, y1 + d], [x0 - d, y1 + d]];
  c.block(round(0.8), { high: 0.95, puff: 0.35, gap: 0.45 });
  b.solid(straight([[1.9, 1.9], [37.9, 1.9], [37.9, 22.15], [1.9, 22.15]], { closed: true }), { high: -1.35, level: 0.95, puff: 0.25, gap: 0 });
  // 4 辺に、よりひも。角は、円い鋲で隠す
  const side = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay), n = Math.round(l / 1.1), dx = (bx - ax) / l, dy = (by - ay) / l; weave(b, [0, 1].map(k => measured(Array.from({ length: n * 14 + 1 }, (_, i) => { const s = i / (n * 14) * l, d = 0.25 * Math.sin(s / l * n * Math.PI + k * Math.PI); return [ax + dx * s - dy * d, ay + dy * s + dx * d, 0.40]; }))), { high: 0.32, level: 0.92, gap: 0.10, shape: ROUND, gold: 0.75 }); };
  side(1.15, 1.15, 38.65, 1.15); side(1.15, 22.9, 38.65, 22.9); side(1.15, 1.15, 1.15, 22.9); side(38.65, 1.15, 38.65, 22.9);
  for (const [x, y] of [[1.15, 1.15], [38.65, 1.15], [38.65, 22.9], [1.15, 22.9]]) { c.disc(x, y, 1.05, { high: 0.55, level: 0.95, puff: 0.6, gap: 0.16, gold: 0.9 }); c.disc(x, y, 0.42, { high: 0.3, level: 1.42, gap: 0.08, red: 0.9 }); }
}

/** 刻んで光らせる文字。4 × 4 の真ん中に置く */
const letter = name => b => rune(chisel(b), name, 2, 2, 3.5);
/** 記事の板に刻む 12 文字（古いルーンの並びの順）と、章の境目の盾に刻む文字 */
const LETTERS = ['f', 'u', 'th', 'a', 'r', 'k', 'g', 'w', 'h', 'n', 'i', 'j', 'm', 'd'];

/** 名前: [幅, 高さ, 彫り方, 1u の画素数] */
export const PIECES = {
  serpent: [40, 46, serpent], sea: [90, 25, sea], axe: [12, 13, axe],
  mask: [11, 22.4, mask], ravens: [11, 22.4, ravens], pad: [11, 22.4, pad], tools: [11, 22.4, tools],
  wheel: [36, 36, wheel], tree: [88, 57, tree, 17], slab: [24.6, 7.2, slab], horn: [52, 27, horn], summit: [76, 41, summit], tail: [32, 42, tail], boss: [11.2, 11.2, boss], frame: [39.8, 24.05, frame],
  ...Object.fromEntries(['arcane', 'sunder', 'destiny', 'level', 'spark'].map((name, k) => [name, [9.4, 9.4, medal(k)]])),
  ...Object.fromEntries(LETTERS.map(name => [`rune-${name}`, [4, 4, letter(name), 36]])),
};

// ---------------------------------------------------------------- 扉

/** 専用ページを開くときに閉じて開く、社の両開きの扉。1 枚の絵の、左半分と右半分を使う */
function doors(b) {
  const O = [50, 28.125], c = chisel(b);
  for (const y of [7.4, 48.8]) for (const f of [1, -1]) {
    b.ribbon(move(curled([[0.4, y, 3.4], [20, y, 3.1], [33, y, 2.6], [38, y - 0.4 * (y > 20 ? -1 : 1), 2.2]], 2.6, 1.15, y > 20 ? -1 : 1, { tip: 0.2 }), { x: 50, flip: f }), { high: 0.75, gap: 0.5 });
    for (const x of [6, 14, 22, 30]) c.disc(50 + f * x, y, 0.62, { high: 0.45, level: 0.7, gap: 0.12, gold: 0.9 });
  }
  b.ribbon(ring(...O, 16.6, 5.4), { high: 0.9, gap: 0.7, shape: FLAT });
  const row = Object.keys(RUNES); row.push(...row.slice(0, 6));
  row.forEach((name, k) => { const a = (k + 0.5) / row.length * Math.PI * 2 - Math.PI / 2; rune(chisel(b, { x: O[0] + Math.cos(a) * 16.6, y: O[1] + Math.sin(a) * 16.6, turn: a + Math.PI / 2 }), name, 0, 0, 2.9); });
  for (const r of [13.7, 19.5]) b.ribbon(ring(...O, r, 0.7), { high: 0.4, level: 0.7, gap: 0.2, shape: ROUND, gold: 0.85 });
  const knot = measured(Array.from({ length: 1500 }, (_, i) => { const a = i / 1500 * Math.PI * 2 * 3, r = 7.6 + 3.9 * Math.cos(a * 8 / 3); return [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r, 1.45]; }), true);
  weave(b, [knot], { high: 1.0, gap: 0.4 });
  // 合わせ目
  b.incise(straight([[50, -1], [50, 58]], { wide: 0.5 }), { deep: 1.3 });
  for (const x of [48.6, 51.4]) b.ribbon(straight([[x, -1, 1.1], [x, 58, 1.1]]), { high: 0.35, gap: 0.2, level: 0.5, shape: ROUND });
}

// ---------------------------------------------------------------- 書き出し

const CACHE = 'node_modules/.cache/scenes/kratos', OUT = 'src/assets/textures/kratos';
/** 板壁の木目（Poly Haven の weathered_planks、CC0）。横・縦の傾きと、明るさ */
async function planks(size) {
  const from = 'D:/Blender-Studies/Portfolio-assets/textures/weathered_planks';
  const get = name => sharp(`${from}/${name}`).resize(size, size).removeAlpha().toColourspace('srgb').raw().toBuffer();
  const [nor, diff, disp] = [await get('nor.jpg'), await get('diff.jpg'), await get('disp.png')], n = size * size, tone = new Float32Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) { tone[i] = (diff[i * 3] * 0.30 + diff[i * 3 + 1] * 0.59 + diff[i * 3 + 2] * 0.11) / 255; sum += tone[i]; }
  return { size, nor, tone, disp, mean: sum / n };
}

const [mode, ...names] = process.argv.slice(2);
/** 壁の板 1 枚ぶんの絵が、何 u か */
const WALL = 40;
if (mode === 'look' || mode === 'doors') {
  await mkdir(CACHE, { recursive: true });
  const wall = await planks(1024);
  const grain = (x, y) => { const s = wall.size, i = ((Math.floor(y / WALL * s) % s + s) % s * s + (Math.floor(x / WALL * s) % s + s) % s); return [(wall.nor[i * 3] / 127.5 - 1) * 0.8, (wall.nor[i * 3 + 1] / 127.5 - 1) * 0.8, 0.35 + 0.65 * wall.tone[i] / wall.mean]; };
  if (mode === 'doors') {
    const b = new Board(100, 56.25, 19.2);
    doors(b);
    await mkdir(OUT, { recursive: true });
    await look(b, `${OUT}/doors.webp`, { torch: [50, 26], size: 74, wide: 1920, grain, cold: 0.8, quality: 78, wood: [0.20, 0.150, 0.118] });
  } else for (const name of names.length ? names : Object.keys(PIECES)) {
    const [w, h, draw, unit = 22] = PIECES[name], t0 = Date.now(), b = new Board(w + 2, h + 2, unit, -1, -1);
    draw(b);
    await look(b, `${CACHE}/${name}.jpg`, { torch: [w * 0.42, h * 0.45], size: Math.max(26, w * 0.7), wide: 1500, grain });
    console.log(name, b.w, b.h, Date.now() - t0, 'ms');
  }
} else {
  await mkdir(OUT, { recursive: true });
  // 棚に並べるように、背の高いものから詰める
  const WIDE = 4096, items = Object.entries(PIECES).map(([name, [w, h, draw, unit = 22]]) => ({ name, w: w + 2, h: h + 2, draw, unit, pw: Math.round((w + 2) * unit), ph: Math.round((h + 2) * unit) })).sort((a, b) => b.ph - a.ph);
  const free = [[0, 0, WIDE, 1e6]];
  for (const it of items) {
    // 入る空きのうち、いちばん上、いちばん左へ
    const at = free.map(([x, y, w, h], i) => ({ x, y, w, h, i })).filter(f => f.w >= it.pw + 4 && f.h >= it.ph + 4).sort((a, b) => a.y - b.y || a.x - b.x)[0];
    free.splice(at.i, 1);
    [it.x, it.y] = [at.x + 2, at.y + 2];
    free.push([at.x + it.pw + 4, at.y, at.w - it.pw - 4, it.ph + 4], [at.x, at.y + it.ph + 4, at.w, at.h - it.ph - 4]);
  }
  const TALL = Math.ceil(Math.max(...items.map(it => it.y + it.ph + 2)) / 4) * 4, n = WIDE * TALL;
  const form = new Uint8Array(n * 3), coat = new Uint8Array(n * 3);
  const none = Math.round((0 - LOW) / (TOP - LOW) * 255);
  for (let i = 0; i < n; i++) { form[i * 3] = form[i * 3 + 1] = 128; form[i * 3 + 2] = none; coat[i * 3] = 255; }
  for (const it of items) {
    const b = new Board(it.w, it.h, it.unit, -1, -1);
    it.draw(b);
    const got = read(b);
    for (let y = 0; y < got.h && y < it.ph; y++) for (const [to, from] of [[form, got.form], [coat, got.coat]]) to.set(from.subarray(y * got.w * 3, (y * got.w + Math.min(got.w, it.pw)) * 3), ((y + it.y) * WIDE + it.x) * 3);
  }
  const raw = { raw: { width: WIDE, height: TALL, channels: 3 } };
  const s = new Board(8, ROUND_TRIP, 32);
  strip(s);
  const band = read(s), wall = await planks(1024), plank = new Uint8Array(1024 * 1024 * 3);
  for (let i = 0; i < 1024 * 1024; i++) { plank[i * 3] = wall.nor[i * 3]; plank[i * 3 + 1] = wall.nor[i * 3 + 1]; plank[i * 3 + 2] = Math.round(clamp(wall.tone[i] / wall.mean * 0.5) * 255); }
  const save = (image, name, options) => image.avif({ chromaSubsampling: '4:4:4', effort: 5, ...options }).toFile(`${OUT}/${name}.avif`).then(i => console.log(name, i.width, i.height, Math.round(i.size / 1024), 'KB'));
  await Promise.all([
    save(sharp(form, raw), 'form', { quality: 62 }), save(sharp(coat, raw).resize(WIDE / 2), 'coat', { quality: 55 }),
    save(sharp(form, raw).resize(WIDE / 2), 'form-small', { quality: 62 }), save(sharp(coat, raw).resize(WIDE / 4), 'coat-small', { quality: 55 }),
    save(sharp(band.form, { raw: { width: band.w, height: band.h, channels: 3 } }), 'strip', { quality: 80 }),
    save(sharp(plank, { raw: { width: 1024, height: 1024, channels: 3 } }), 'planks', { quality: 60 }),
  ]);
  const lines = items.sort((a, b) => a.name.localeCompare(b.name)).map(it => `  ${it.name.includes('-') ? `'${it.name}'` : it.name}: [${[it.x / WIDE, it.y / TALL, (it.x + it.pw) / WIDE, (it.y + it.ph) / TALL].map(v => v.toFixed(5)).join(', ')}, ${it.w}, ${it.h}],`);
  await writeFile('src/lib/scene/kratos-pieces.ts', `/** 彫り物を 1 枚にまとめた絵（assets/textures/kratos/form.avif と coat.avif）の、どこに何があるか。scripts/carve/kratos.mjs が書き出す（手で直さない） */
export type Piece = ${items.map(it => `'${it.name}'`).join(' | ')};
/** 左・上・右・下（0〜1）と、幅・高さ（u。まわりの余白 1u ずつを含む） */
export const PIECES: Record<Piece, readonly [number, number, number, number, number, number]> = {
${lines.join('\n')}
};
/** 高さの絵の、0 と 1 が表す高さ（u） */
export const [LOW, TOP] = [${LOW}, ${TOP}];
/** 胴の絵 1 枚の長さと幅、壁の板の絵 1 枚の大きさ（u） */
export const [STRIP_LONG, STRIP_WIDE, WALL] = [${ROUND_TRIP.toFixed(4)}, 8, ${WALL}];
/** まとめた絵の幅（画素） */
export const SHEET = ${WIDE};
`);
  console.log('sheet', WIDE, TALL);
}
