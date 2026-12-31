import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { lathe, taper } from '../parts';
import { piece, stitch } from './kit';
import { IRON, LIT, type Looks, WOOD } from './looks';
import { CHROME, TURN, wheel } from './rides';
import { drape } from './skin';
import { box, type Bulk, display, hull, put, type Thing, word } from './thing';

const CREAM = '#f6eeda', INK = '#1a2126', RED = '#dc3d24', SUN = '#f2b01e', MINT = '#3fae88', SEA = '#2f8fd0', PLUM = '#7a6bd6';
const ball = (r: number, tint: string, at: Vector3Tuple, gloss = 0.4, metal = 0, flat = 1) => piece(lathe([[0, -r * flat], [r * 0.38, -r * 0.92 * flat], [r * 0.71, -r * 0.71 * flat], [r * 0.92, -r * 0.38 * flat], [r, 0], [r * 0.92, r * 0.38 * flat], [r * 0.71, r * 0.71 * flat], [r * 0.38, r * 0.92 * flat], [0, r * flat]], 22), tint, { at }, gloss, metal);
/** 手前を向いた、丸いつまみ */
const knob = (r: number, at: Vector3Tuple, tint: string, gloss = 0.7, metal = 0) => piece(lathe([[r, 0], [r, r * 0.35], [r * 0.82, r * 0.5], [r * 0.6, r * 0.46], [0, r * 0.4]], 28), tint, { at, turn: TURN }, gloss, metal);

/** 木の、大きなテレビ。絵の下に、つまみと音の出る細い口、上に 2 本のアンテナ */
export async function television(looks: Looks): Promise<Thing> {
  const all = new Group(), W = 1.92, H = 1.1386, Y = 1.10, z = 0.50, low = 0.375, screen = display(W, H, [0, Y, z + 0.004], 0.028);
  put(all, [await hull([{ at: [0, 0.99, -0.02], half: [1.09, 0.76, 0.52], round: 0.10, color: '#b9713a' }, { at: [0, Y, 0.60], half: [W / 2 + 0.055, H / 2 + 0.055, 0.18], round: 0.09, color: '#b9713a', dent: true, melt: 0.04 }], 0.040, 0.62, WOOD)], looks.paint);
  put(all, [
    box(W + 0.13, H + 0.13, 0.10, '#202a2c', [0, Y, z - 0.085], { round: 0.045, gloss: 0.6 }), box(1.94, 0.155, 0.03, '#e9dcc0', [0, low, z + 0.002], { round: 0.014, gloss: 0.4 }), ...[0.84, 0.66].flatMap(x => [knob(0.064, [x, low, z + 0.014], '#3a2415', 0.6), knob(0.040, [x, low, z + 0.036], CHROME, 0.86, 1), box(0.010, 0.030, 0.010, INK, [x, low + 0.018, z + 0.060])]), ...Array.from({ length: 4 }, (_, i) => box(1.16, 0.014, 0.014, '#7a4f2a', [-0.30, low + 0.048 - i * 0.032, z + 0.018], { round: 0.005 })), box(0.036, 0.036, 0.02, '#ff7a4a', [0.48, low, z + 0.018], { round: 0.016, gloss: 0.10, metal: LIT }),
    // 斜めに開いた脚・背中の箱・2 本のアンテナ
    ...[-1, 1].flatMap(s => [0.30, -0.36].map(d => piece(taper([[s * 0.82, 0.30, d], [s * 0.93, 0.02, d * 1.25]], t => 0.050 - 0.020 * t, 8, 14), '#8a4f26', {}, 0.6, WOOD))), box(1.5, 0.9, 0.24, '#5b3a22', [0, 0.98, -0.64], { round: 0.06, gloss: 0.3 }),
  ], looks.kit);
  const horns = new Group(); put(horns, [ball(0.095, '#3a2415', [0, 0, 0], 0.6, 0, 0.7), ...[-1, 1].flatMap(s => [piece(stitch([0, 0.03, 0], [s * 0.56, 0.60, -0.04], 0.013), CHROME, {}, 0.86, 1), ball(0.034, RED, [s * 0.565, 0.61, -0.04], 0.7)])], looks.kit); horns.position.set(0, 2.14, -0.34); all.add(horns, screen.mesh);
  let twist = 0;
  return {
    all, face: { y: Y, w: W, h: H, z: z + 0.004 }, show: screen.show, poke(_name, much) { twist = much; }, live(_alive, time) { horns.rotation.z = 0.02 * Math.sin(time * 1.3) + twist * 0.22 * Math.sin(time * 19); },
    spots: { tube: { at: [0, 2.50, -0.3], r: 0.30 } },
    wrap: { lumps: [{ at: [0, 1.01, -0.06], half: [1.22, 0.87, 0.70], round: 0.28 }, { at: [0, 1.90, -0.02], half: [0.68, 0.40, 0.56], round: 0.37 }], melt: 0.07, heart: [0, 1.00, -0.04], open: 'front', mouth: { at: [0, 0.995], half: [1.01, 0.72], round: 0.12 }, lip: 0.068, eyes: [[0.25, 1.94, 0.52], 0.108], ears: [[0.42, 2.18, 0.10], 1.12], drape: drape([0.42, 2.18, 0.10], 1.235, 1.86, 0.72, 0.66), under: '#c98a52' },
  };
}
/** 停留所の、灯りのつく大きな看板。上に、首の曲がった 3 つの灯り */
export async function billboard(looks: Looks): Promise<Thing> {
  const all = new Group(), W = 1.96, H = 1.1025, Y = 1.12, z = 0.17, screen = display(W, H, [0, Y, z]);
  put(all, [box(W + 0.18, H + 0.18, 0.26, SEA, [0, Y, 0], { round: 0.06, gloss: 0.8, metal: IRON }), ...[-0.80, 0.80].map(x => box(0.13, 0.66, 0.13, '#e8e2d0', [x, 0.32, 0], { round: 0.04, gloss: 0.6, metal: IRON }))], looks.paint);
  put(all, [
    box(W + 0.07, H + 0.07, 0.05, CREAM, [0, Y, z - 0.034], { round: 0.018, gloss: 0.5 }), ...[-0.80, 0.80].map(x => box(0.34, 0.07, 0.34, '#b8b6a8', [x, 0.03, 0], { round: 0.02, metal: IRON })), box(1.86, 0.045, 0.30, '#c98d52', [0, 0.29, 0.12], { round: 0.018, gloss: 0.5, metal: WOOD }),
  ], looks.kit); all.add(screen.mesh);
  return {
    all, face: { y: Y, w: W, h: H, z }, show: screen.show,
    wrap: { lumps: [{ at: [0, 1.15, -0.05], half: [1.20, 0.79, 0.36], round: 0.28 }, { at: [0, 1.97, -0.02], half: [0.64, 0.40, 0.38], round: 0.34 }], melt: 0.07, heart: [0, Y, -0.05], open: 'front', mouth: { at: [0, Y], half: [W / 2 + 0.030, H / 2 + 0.030], round: 0.10 }, lip: 0.066, eyes: [[0.235, 1.99, 0.35], 0.105], ears: [[0.42, 2.22, 0.06], 1.1], drape: drape([0.42, 2.22, 0.06], 1.215, 1.92, 0.42, 0.66), under: '#5fb0dd' },
  };
}
/** 横に長いゲーム機。手前へせり出した台に、つまみとボタン。となりに、カプセルの販売機 */
export async function arcade(looks: Looks): Promise<Thing> {
  const all = new Group(), W = 1.92, H = 1.08, Y = 1.30, z = 0.30, top = 0.655, screen = display(W, H, [0, Y, z + 0.012], 0.012);
  const shell: Bulk[] = [{ at: [0, 0.99, -0.18], half: [1.06, 0.97, 0.46], round: 0.10, color: PLUM }, { at: [0, 0.52, 0.30], half: [1.05, 0.13, 0.34], round: 0.09, color: PLUM, melt: 0.10 }];
  put(all, [await hull(shell, 0.040, 0.8, IRON)], looks.paint);
  put(all, [
    box(W + 0.11, H + 0.11, 0.05, INK, [0, Y, z - 0.018], { round: 0.02, gloss: 0.5 }), box(1.92, 0.045, 0.54, '#26203f', [0, top - 0.020, 0.33], { round: 0.018, gloss: 0.6 }), box(2.06, 0.05, 0.05, SUN, [0, top - 0.075, 0.645], { round: 0.02, gloss: 0.6 }), ...[-1.055, 1.055].map(x => box(0.03, 1.86, 0.05, SUN, [x, 0.99, 0.262], { round: 0.012, gloss: 0.6 })),
    // 2 人ぶんの、つまみとボタン
    ...[-0.62, 0.36].flatMap((x, i) => [piece(lathe([[0.10, 0], [0.09, 0.012], [0.026, 0.022], [0.014, 0.03], [0.013, 0.12]], 24), CHROME, { at: [x, top, 0.38], turn: [0.1, 0, i ? -0.12 : 0.14] }, 0.8, 1), ball(0.046, i ? MINT : RED, [x + (i ? 0.016 : -0.018), top + 0.140, 0.394], 0.8), ...[0, 1, 2, 3].map(k => piece(lathe([[0, 0.030], [0.030, 0.028], [0.038, 0.018], [0.042, 0]], 22), [SUN, RED, MINT, SEA][(k + i) % 4], { at: [x + 0.22 + (k % 2) * 0.115, top, 0.44 - Math.floor(k / 2) * 0.13] }, 0.75))]),
    ...[-0.95, 0.95].flatMap(x => [0.2, -0.5].map(d => box(0.15, 0.08, 0.15, INK, [x, 0.03, d], { round: 0.02 }))),
  ], looks.kit); all.add(screen.mesh);
  // カプセルの販売機
  const shop = new Group(), round = (i: number): BufferGeometry[] => { const [a, k, y] = [dice(i, 3) * Math.PI * 2, Math.sqrt(dice(i, 7)) * 0.17, 0.90 + dice(i, 11) * 0.28], at: Vector3Tuple = [Math.cos(a) * k * 1.15, y, Math.sin(a) * k], turn: Vector3Tuple = [dice(i, 13) * 6, dice(i, 17) * 6, 0], half = (up: number): [number, number][] => [[0, 0.066 * up], [0.026, 0.060 * up], [0.047, 0.047 * up], [0.061, 0.025 * up], [0.066, 0]]; return [piece(lathe(half(1), 16), [RED, SUN, MINT, SEA, PLUM][i % 5], { at, turn }, 0.7), piece(lathe(half(-1), 16), CREAM, { at, turn }, 0.7)]; };
  put(shop, [box(0.52, 0.62, 0.46, RED, [0, 0.44, 0], { round: 0.06, gloss: 0.78, metal: IRON }), box(0.56, 0.06, 0.50, CREAM, [0, 0.79, 0], { round: 0.02, gloss: 0.6 }), box(0.56, 0.10, 0.50, RED, [0, 1.38, 0], { round: 0.04, gloss: 0.78, metal: IRON }), box(0.40, 0.09, 0.40, INK, [0, 0.09, 0], { round: 0.02 }), box(0.20, 0.15, 0.03, INK, [0, 0.27, 0.225], { round: 0.03 }), ...word([2, 5, 0], 0.062, CREAM, [0, 1.38, 0.256], 0.0072), ...Array.from({ length: 26 }, (_, i) => round(i)).flat()], looks.kit);
  put(shop, [...[-1, 1].flatMap(x => [-1, 1].map(d => box(0.030, 0.56, 0.030, CREAM, [x * 0.245, 1.08, d * 0.215], { round: 0.010, gloss: 0.7, metal: IRON })))], looks.kit); put(shop, [box(0.48, 0.54, 0.42, '#dff4f4', [0, 1.08, 0], { round: 0.03 })], looks.glass).castShadow = false;
  const crank = new Group(); put(crank, [knob(0.095, [0, 0, 0], CHROME, 0.86, 1), box(0.17, 0.045, 0.045, CREAM, [0, 0, 0.055], { round: 0.018, gloss: 0.6 })], looks.kit); crank.position.set(0, 0.52, 0.235); shop.add(crank); shop.position.set(-1.47, 0, 0.30); shop.rotation.y = 0.16; shop.scale.setScalar(0.72); all.add(shop);
  let turn = 0;
  return {
    all, face: { y: Y, w: W, h: H, z: z + 0.012 }, show: screen.show, poke(_name, much) { turn = much; }, live() { crank.rotation.z = -turn * Math.PI * 2; }, spots: { gacha: { at: [-1.47, 0.52, 0.46], r: 0.32 } },
    wrap: { lumps: [{ at: [0, 1.10, -0.16], half: [1.19, 0.98, 0.58], round: 0.26 }, { at: [0, 2.12, -0.10], half: [0.66, 0.40, 0.50], round: 0.36 }], melt: 0.07, heart: [0, 1.15, -0.14], open: 'front', mouth: { at: [0, 1.15], half: [0.99, 0.745], round: 0.12 }, lip: 0.066, eyes: [[0.25, 2.15, 0.40], 0.106], ears: [[0.42, 2.38, 0.06], 1.12], drape: drape([0.42, 2.38, 0.06], 1.205, 2.06, 0.52, 0.66), under: PLUM },
  };
}
/** 大きな水槽。絵は水の中に浮かび、底に小石と水草、横を泡がのぼる */
export async function tank(looks: Looks): Promise<Thing> {
  const all = new Group(), W = 1.92, H = 1.08, Y = 1.17, z = 0.40, floor = 0.52, screen = display(W, H, [0, Y, z - 0.10]);
  put(all, [box(2.26, 0.38, 0.90, MINT, [0, 0.27, -0.06], { round: 0.07, gloss: 0.8, metal: IRON }), ...[1.86, 0.48].map(y => box(2.24, 0.08, 0.90, '#e8e2d0', [0, y, -0.06], { round: 0.03, gloss: 0.75, metal: IRON }))], looks.paint);
  const reef: BufferGeometry[] = Array.from({ length: 150 }, (_, i) => { const r = 0.018 + dice(i, 5) * 0.030; return ball(r, ['#e9d3a6', '#d9b98a', '#f3e6c8', '#c9a27a', '#8fc4c0'][i % 5], [(dice(i, 1) - 0.5) * 2.06, floor + 0.015 + dice(i, 9) * 0.030, z - 0.05 - dice(i, 2) * 0.10], 0.55, 0, 0.72); });
  const weed = (x: number, tall: number, tint: string, k: number): BufferGeometry[] => Array.from({ length: 4 }, (_, i) => { const a = (i - 1.5) * 0.022; return piece(taper([[x + a, floor + 0.02, z - 0.06], [x + a * 1.6 + 0.018 * Math.sin(k + i), floor + tall * 0.5, z - 0.07], [x + a * 2 - 0.018 * Math.sin(k + i), floor + tall * (0.75 + dice(i, k) * 0.35), z - 0.07]], t => 0.015 * (1 - t) + 0.002, 12, 7, 0.45), tint, {}, 0.5); });
  put(all, [...[-1, 1].flatMap(s => [0.36, -0.48].map(d => box(0.07, 1.34, 0.07, '#e8e2d0', [s * 1.09, 1.17, d], { round: 0.02, gloss: 0.75, metal: IRON }))), box(2.14, 1.34, 0.03, '#0d5f7c', [0, 1.17, z - 0.13], { gloss: 0.6 }), ...reef, ...weed(-1.02, 0.62, '#4fae4a', 1), ...weed(1.02, 0.80, '#5cbf6a', 2), ...[-0.60, 0.60].map(x => box(0.46, 0.22, 0.03, '#37a07c', [x, 0.27, 0.395], { round: 0.012, gloss: 0.7, metal: IRON })), ...[-0.42, 0.42].map(x => ball(0.028, CHROME, [x, 0.27, 0.424], 0.86, 1)), ...[-1, 1].flatMap(s => wheel(0.075, 0.07, [s * 0.95, 0.075, 0.28], 1, 'z'))], looks.kit);
  put(all, [box(2.12, 1.30, 0.012, '#d8f4f6', [0, 1.17, z], { round: 0.004 })], looks.glass).castShadow = false; all.add(screen.mesh);
  const bubbles = Array.from({ length: 16 }, (_, i) => { const one = put(new Group(), [ball(0.016 + dice(i, 21) * 0.018, '#e9fbff', [0, 0, 0], 0.95)], looks.glass); one.castShadow = false; all.add(one); return { one, x: (i % 2 ? 1 : -1) * (0.985 + dice(i, 23) * 0.05), a: dice(i, 25), v: 0.16 + dice(i, 27) * 0.14 }; });
  return {
    all, face: { y: Y, w: W, h: H, z: z - 0.10 }, show: screen.show, live(_alive, time) { bubbles.forEach(({ one, x, a, v }, i) => { const t = (a + time * v) % 1; one.position.set(x + 0.014 * Math.sin(time * 2 + i), floor + 0.06 + t * 1.20, z - 0.045); one.scale.setScalar(0.6 + 0.6 * t); }); },
    wrap: { lumps: [{ at: [0, 1.11, -0.08], half: [1.24, 0.86, 0.60], round: 0.28 }, { at: [0, 2.02, -0.04], half: [0.66, 0.40, 0.52], round: 0.36 }], melt: 0.07, heart: [0, 1.17, -0.08], open: 'front', mouth: { at: [0, 1.17], half: [1.050, 0.665], round: 0.11 }, lip: 0.066, eyes: [[0.25, 2.06, 0.48], 0.106], ears: [[0.42, 2.28, 0.08], 1.12], drape: drape([0.42, 2.28, 0.08], 1.255, 1.95, 0.6, 0.66), under: '#4fb6c0' },
  };
}
