import { BoxGeometry, type BufferGeometry, Group, PlaneGeometry, type Vector3Tuple } from 'three';
import { rest } from '../../rest';
import { dice } from '../maths';
import { lathe, slab } from '../parts';
import { discard, drawn, join, piece } from './ink';
import type { Hue } from './paint';
import { ball, plate, ring, rod } from './shapes';
import type { Toon } from './toon';

type Kind = 'flat' | 'ribs' | 'bands' | 'knob' | 'drum' | 'meter' | 'horn';
interface Block { x: number; z: number; w: number; h: number; d: number; kind: Kind; hue: Hue; lit?: Hue; seed: number }
const pick = <T,>(list: readonly T[], x: number, z: number, salt: number) => list[Math.floor(dice(x * 7.3, z * 3.7, salt) * list.length) % list.length];

/** 建物 1 つ。どれも、音を出すものか、つまみのような形をしている */
function build({ x, z, w, h, d, kind, hue, lit = 'cream', seed }: Block) {
  const all: BufferGeometry[] = [], put = (shape: BufferGeometry, color: Hue, at: Vector3Tuple, turn: Vector3Tuple = [0, 0, 0], feel: Parameters<typeof piece>[3] = {}) => all.push(piece(shape, color, { at: [x + at[0], at[1], z + at[2]], turn }, feel)), r = (n: number) => dice(seed * 1.7 + n, seed * 0.31, 5 + n);
  const round = kind === 'knob' || kind === 'drum', thin = { bold: 0, fold: 0 };
  if (round) {
    const R = w / 2; put(rod(R, h, R, 26), hue, [0, h / 2, 0], [0, 0, 0], { bold: 1.1 }); put(rod(R * 1.10, h * 0.035, R * 1.10, 26), lit, [0, h * 0.985, 0], [0, 0, 0], { bold: 0.8 });
    if (kind === 'knob') { put(rod(R * 0.80, h * 0.13, R * 0.70, 26), 'steel', [0, h * 1.065, 0], [0, 0, 0], { bold: 1, gloss: 1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; put(slab(0.05 * w, h * 0.10, 0.05 * w, 0.01), 'lead', [Math.cos(a) * R * 0.77, h * 1.06, Math.sin(a) * R * 0.77], [0, -a, 0], thin); } put(slab(R * 0.10, h * 0.02, R * 0.62, 0.02), 'red', [0, h * 1.135, R * 0.34], [0, 0, 0], thin); }
    else for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; put(rod(0.035 * w, h * 0.30, 0.035 * w, 8), 'steel', [Math.cos(a) * R * 1.06, h * 0.80, Math.sin(a) * R * 1.06], [0, 0, 0], { bold: 0.6, fold: 0 }); put(rod(R * 0.02, h * 0.6, R * 0.02, 6), 'ink', [Math.cos(a) * R * 1.0, h * 0.3, Math.sin(a) * R * 1.0], [0, 0, 0], thin); }
    for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) { if (dice(i * 3 + seed, k, 9) < 0.25) continue; const a = (k / 8 - 0.5) * 2.5; put(new PlaneGeometry(w * 0.09, h * 0.075), dice(i, k + seed, 4) > 0.6 ? 'yellow' : lit, [Math.sin(a) * R * 1.012, h * (0.14 + i * 0.125), Math.cos(a) * R * 1.012], [0, a, 0], thin); }
    return all;
  }
  put(new BoxGeometry(w, h, d), hue, [0, h / 2, 0], [0, 0, 0], { bold: 1.25 }); put(slab(w * 1.07, h * 0.022 + 0.10, d * 1.07, 0.03), lit, [0, h, 0], [0, 0, 0], { bold: 0.8 });
  const sides = [[0, d / 2 + 0.012, w, 0], [Math.PI / 2, w / 2 + 0.012, d, 1], [-Math.PI / 2, w / 2 + 0.012, d, 2]] as const;
  for (const [turn, out, wide, face] of sides) {
    const on = (u: number, y: number): Vector3Tuple => face === 0 ? [u, y, out] : face === 1 ? [out, y, -u] : [-out, y, u];
    if (kind === 'meter' && face === 0) continue;
    if (kind === 'flat') { const [cols, rows] = [Math.max(2, Math.round(wide / 0.62)), Math.max(3, Math.round(h / 0.86))]; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = dice(i + seed * 3, j + face * 7, 2); if (k < 0.16) continue; put(new PlaneGeometry(wide / cols * 0.56, h / rows * 0.52), k > 0.82 ? 'yellow' : k > 0.5 ? lit : 'navy', on((i + 0.5) / cols * wide - wide / 2, (j + 0.55) / rows * h * 0.95 + h * 0.02), [0, turn, 0], thin); } }
    else if (kind === 'ribs') { const cols = Math.max(2, Math.round(wide / 0.70)); for (let i = 0; i < cols; i++) { const u = (i + 0.5) / cols * wide - wide / 2, long = h * (0.62 + 0.26 * dice(i, seed, face)); put(new PlaneGeometry(wide / cols * 0.42, long), i % 3 === 1 ? 'navy' : lit, on(u, h * 0.05 + long / 2), [0, turn, 0], thin); for (let j = 1; j < 9; j++) put(new PlaneGeometry(wide / cols * 0.44, h * 0.007), hue, on(u, h * 0.05 + long * j / 9).map((v, k) => (k === 1 ? v : v * 1.002)) as Vector3Tuple, [0, turn, 0], thin); } }
    else { const rows = Math.max(3, Math.round(h / 1.15)); for (let j = 0; j < rows; j++) { put(new PlaneGeometry(wide * 0.84, h / rows * 0.44), j % 4 === 2 ? 'yellow' : j % 2 ? 'navy' : lit, on(0, (j + 0.55) / rows * h * 0.95 + h * 0.02), [0, turn, 0], thin); } }
  }
  // 屋上の物
  const top = h + h * 0.011 + 0.05, k = r(1);
  if (kind === 'horn') { put(rod(0.10, 0.9), 'lead', [0, top + 0.45, 0]); for (const s of [-1, 1]) put(lathe([[0.05, 0], [0.09, 0.02], [0.13, 0.35], [0.30, 0.68], [0.62, 0.92], [0.60, 0.95], [0.26, 0.70], [0.0, 0.30]], 24).rotateZ(s * -1.15).rotateY(-0.5), s > 0 ? 'yellow' : 'red', [s * 0.06, top + 0.92, 0], [0, 0, 0], { bold: 1.1 }); }
  else if (k < 0.34) { put(rod(w * 0.20, w * 0.34, w * 0.20, 20), 'red', [w * 0.16, top + w * 0.36, 0], [0, 0, 0], { bold: 0.9 }); put(rod(w * 0.215, w * 0.05, w * 0.215, 20), 'cream', [w * 0.16, top + w * 0.52, 0], [0, 0, 0], { bold: 0.7 }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(rod(0.04, w * 0.24, 0.04, 6), 'ink', [w * 0.16 + a * w * 0.13, top + w * 0.09, b * w * 0.13], [0, 0, 0], thin); }
  else if (k < 0.68) { const long = 1.2 + r(3) * 1.8; put(rod(0.05, long, 0.03, 6), 'lead', [-w * 0.18, top + long / 2, 0], [0, 0, 0], { bold: 0.8, fold: 0 }); put(ball(0.11, 10, 8), 'red', [-w * 0.18, top + long, 0], [0, 0, 0], { bold: 0.7, fold: 0 }); for (const i of [0, 1, 2]) put(slab(0.62 - i * 0.14, 0.05, 0.05, 0.01), 'lead', [-w * 0.18, top + long * (0.45 + i * 0.16), 0], [0, 0, 0], { bold: 0.5, fold: 0 }); put(slab(w * 0.34, 0.42, d * 0.34, 0.05), lit, [w * 0.20, top + 0.20, 0], [0, 0, 0], { bold: 0.8 }); }
  else { put(slab(w * 0.52, 0.7, d * 0.5, 0.05), hue, [0, top + 0.34, 0], [0, 0, 0], { bold: 0.9 }); put(slab(w * 0.30, 0.44, d * 0.3, 0.05), lit, [w * 0.04, top + 0.88, 0], [0, 0, 0], { bold: 0.8 }); }
  return all;
}

const HUES: readonly Hue[] = ['orange', 'pink', 'yellow', 'grape', 'blue', 'cream', 'cyan', 'red', 'steel'], LITS: readonly Hue[] = ['cream', 'cyan', 'white', 'yellow'];
/** 街ぜんたい。建物は、奥へ行くほど遅れて動く（真ん中の塔から、拍が広がっていくように見える）。建物が多いので、1 列ずつ、間に画面を描かせながら建てる */
export async function city(toon: Toon, small: boolean) {
  const all = new Group(), parts: BufferGeometry[] = [];
  const add = (b: Block, strength = 0.030) => { const made = build(b), late = Math.hypot(b.x, b.z + 20) * 0.012; for (const one of made) { one.userData.hop = [b.x, b.z, strength * (0.8 + 0.5 * dice(b.x, b.z, 1)), late % 1]; parts.push(one); } };
  const rows = small ? [[-15, 9, 4.6], [-25, 9, 5.6], [-38, 9, 7.4]] : [[-14, 11, 4.3], [-21, 11, 5.0], [-30, 12, 6.2], [-42, 12, 8.0]];
  for (const [row, [z, many, gap]] of rows.entries()) { await rest(); for (let i = 0; i < many; i++) { const x = (i - (many - 1) / 2) * gap + (dice(i, row, 3) - 0.5) * gap * 0.5, zz = z + (dice(i, row, 4) - 0.5) * 4, near = Math.abs(x) < 6.4 - row * 0.9; if (near && row < 3) continue; const w = gap * (0.62 + 0.26 * dice(i, row, 6)), h = (6.5 + 10 * dice(i, row, 7)) * (1 + row * 0.32) * (0.78 + 0.40 * Math.min(1, Math.abs(x) / 22)); add({ x, z: zz, w, h, d: w * 0.9, kind: pick(['flat', 'ribs', 'bands', 'flat', 'knob', 'drum', 'ribs', 'horn'] as const, i, row, 8), hue: pick(HUES, i, row, 9), lit: pick(LITS, i, row, 10), seed: i * 13 + row * 71 }); } }
  await rest();
  // 手前の、低い屋上。街の足もとの、何もない地面が見えないようにする
  ([[-10.6, 2.3, 4.4, 'pink'], [-6.3, 1.5, 3.7, 'orange'], [-2.4, 2.5, 3.6, 'grape'], [1.6, 1.7, 4.0, 'yellow'], [5.8, 2.7, 3.9, 'blue'], [10.2, 1.9, 4.4, 'red']] as const).forEach(([x, h, w, hue], i) => add({ x, z: -5.6 - (i % 2) * 1.5, w, h, d: 3.0, kind: 'bands', hue, lit: i % 2 ? 'cyan' : 'cream', seed: 300 + i * 7 }, 0.045));
  all.add(drawn(join(parts), toon)); await rest();
  /** 真ん中の音の塔：4 つのスピーカーが、拍で前へ出る */
  const tower = new Group(), T = (shape: BufferGeometry, hue: Hue, at: Vector3Tuple, feel: Parameters<typeof piece>[3] = {}, turn: Vector3Tuple = [0, 0, 0]) => piece(shape, hue, { at, turn }, feel); tower.position.set(-1.6, 0, -25); tower.rotation.y = 0.12;
  tower.add(drawn(join([T(slab(6.6, 21, 5.4, 0.28), 'grape', [0, 10.5, 0], { bold: 1.4 }), T(slab(7.2, 0.8, 6.0, 0.2), 'yellow', [0, 21.2, 0], { bold: 1.1 }), T(slab(7.6, 1.4, 6.4, 0.2), 'navy', [0, 0.7, 0], { bold: 1.1 }), ...[-1, 1].flatMap(s => [T(slab(0.7, 20.4, 0.5, 0.12), 'orange', [s * 3.15, 10.6, 2.72], { bold: 0.8 })]), ...[4.0, 9.4, 14.8].flatMap((y, i) => [T(ring(i === 2 ? 1.70 : 2.24, 0.24, 40), 'yellow', [0, y, 2.80], { bold: 1.0, fold: 0, gloss: 1 }), ...[0, 1, 2, 3, 4, 5].map(k => T(rod(0.12, 0.2, 0.12, 6).rotateX(Math.PI / 2), 'cream', [Math.cos(k * 1.047 + 0.5) * (i === 2 ? 1.95 : 2.52), y + Math.sin(k * 1.047 + 0.5) * (i === 2 ? 1.95 : 2.52), 2.84], { bold: 0.4, fold: 0 }))]), ...[-1, 1].map(s => T(ring(0.62, 0.14, 26), 'red', [s * 1.5, 18.5, 2.8], { bold: 0.8, fold: 0 })), T(rod(0.10, 5, 0.05, 8), 'lead', [0, 24, 0]), T(ball(0.34, 14, 10), 'red', [0, 26.6, 0], { bold: 0.9, fold: 0, gloss: 1 })]), toon));
  const cones = ([[0, 4.0, 2.06], [0, 9.4, 2.06], [0, 14.8, 1.52], [-1.5, 18.5, 0.52], [1.5, 18.5, 0.52]] as Vector3Tuple[]).map(([x, y, r]) => { const one = new Group(); one.position.set(x, y, 2.72); one.add(drawn(join([T(lathe([[0, -r * 0.30], [r * 0.34, -r * 0.30], [r * 0.90, 0.02], [r, 0.03], [r * 1.02, -0.05], [0, -r * 0.5]], 36).rotateX(Math.PI / 2), 'ink', [0, 0, 0], { bold: 0.3, fold: 0 }), T(lathe([[0, 0], [r * 0.40, 0], [r * 0.34, r * 0.12], [r * 0.18, r * 0.20], [0, r * 0.23]], 24).rotateX(Math.PI / 2), 'lead', [0, 0, -r * 0.28], { bold: 0.7, fold: 0, gloss: 1 }), T(ring(r * 0.66, r * 0.022, 30), 'navy', [0, 0, -r * 0.10], { bold: 0, fold: 0 })]), toon)); tower.add(one); return one; }); all.add(tower);
  /** 目盛りの楼：9 本の棒が、拍ごとに跳ねる */
  const meter = new Group(); meter.position.set(9.6, 0, -19); meter.rotation.y = -0.22; meter.add(drawn(join([T(slab(7.4, 9.4, 3.4, 0.2), 'blue', [0, 4.7, 0], { bold: 1.3 }), T(slab(6.6, 7.4, 0.14, 0.05), 'ink', [0, 5.1, 1.74], { bold: 0.7 }), T(slab(7.9, 0.5, 3.9, 0.14), 'cream', [0, 9.6, 0], { bold: 0.9 })]), toon)); const bars = Array.from({ length: 9 }, (_, i) => { const one = new Group(); one.position.set((i - 4) * 0.70, 1.66, 1.88); one.add(drawn(join([T(slab(0.50, 1, 0.10, 0.02), i > 6 ? 'red' : i > 4 ? 'yellow' : 'green', [0, 0.5, 0], { glow: 1, bold: 0.3, fold: 0 })]), toon)); meter.add(one); return one; }); all.add(meter);
  /** 磁帯の看板：2 つの巻き枠が回る */
  const board = new Group(); board.position.set(-13.2, 9.8, -15.4); board.rotation.set(0, 0.34, 0.03); board.add(drawn(join([T(slab(7.0, 4.3, 0.5, 0.18), 'pink', [0, 2.3, 0], { bold: 1.3 }), T(slab(6.0, 2.5, 0.1, 0.06), 'cream', [0, 2.75, 0.28], { bold: 0.8 }), T(slab(5.4, 0.36, 0.06, 0.02), 'red', [0, 3.55, 0.36], { bold: 0.3, fold: 0 }), T(slab(3.5, 1.10, 0.1, 0.22), 'navy', [0, 2.42, 0.36], { bold: 0.7 }), T(plate([[-2.0, 0.16], [2.0, 0.16], [1.7, 1.0], [-1.7, 1.0]], 0.12, 0.02), 'cream', [0, 0.06, 0.30], { bold: 0.7 }), ...[-2.4, 2.4].flatMap(x => [T(rod(0.14, 5, 0.14, 8), 'lead', [x, -2.2, -0.2], { bold: 0.8, fold: 0 })])]), toon)); const reels = [-1.06, 1.06].map(x => { const one = new Group(); one.position.set(x, 2.42, 0.44); one.add(drawn(join([T(ring(0.34, 0.10, 24), 'white', [0, 0, 0], { bold: 0.5, fold: 0 }), ...[0, 1, 2, 3, 4, 5].map(i => T(slab(0.09, 0.20, 0.06, 0.01), 'white', [Math.cos(i * 1.047) * 0.24, Math.sin(i * 1.047) * 0.24, 0], { bold: 0.2, fold: 0 }, [0, 0, i * 1.047 + Math.PI / 2]))]), toon)); board.add(one); return one; }); all.add(board);
  return {
    all, tower, meter, board,
    move(beat: number, calm: boolean) {
      const f = beat - Math.floor(beat), punch = calm ? 0 : Math.min(1, f / 0.06) * Math.exp(-f * 4.4) * Math.cos(f * 5);
      cones.forEach((one, i) => { one.position.z = 2.72 + (i < 3 ? 0.55 : 0.2) * punch; one.scale.setScalar(1 + 0.05 * punch); }); tower.scale.set(1 - 0.012 * punch, 1 + 0.024 * punch, 1); tower.rotation.z = calm ? 0 : 0.014 * Math.sin(beat * Math.PI);
      const n = Math.floor(beat); bars.forEach((one, i) => { const a = 0.25 + 0.75 * dice(i, n % 16, 5), b = 0.25 + 0.75 * dice(i, (n + 15) % 16, 5), k = Math.min(1, f / 0.10); one.scale.y = calm ? 1.2 + 4.4 * dice(i, 3, 5) : 6.2 * (b * (1 - k) * 0.7 + a * k * (1 - 0.34 * f)); }); meter.scale.y = 1 + 0.022 * punch; reels.forEach(one => { one.rotation.z = calm ? 0 : -beat * 0.8; }); board.rotation.z = 0.03 + (calm ? 0 : 0.012 * Math.sin(beat * Math.PI + 1));
    },
    drop: () => discard(all),
  };
}
export type City = Awaited<ReturnType<typeof city>>;
