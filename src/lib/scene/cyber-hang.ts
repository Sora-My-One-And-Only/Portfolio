import { eyeOf, type View } from './cyber-street';
import { behind, CELL, house, hung, isStreet, mod, rand, ROWS, SLIM } from './cyber-town';

/**
 * 2077 の大通りに置いてあるもの：縦の看板・小さな看板・電線と提灯・渡り廊下・空を行く車。歩道の上の物は cyber-walk.ts。
 * どれも、両側の壁より手前にあるので、街を描いたあとに、遠いほうから順に重ねる（描くのは cyber-hang-paint.ts）。
 * 絵は、scripts/scenes/cyber_things.py が写したものを、scripts/make-cyber-walls.py が 1 枚にまとめたもの
 */
export type Three = readonly [number, number, number];
export type Rect = readonly [number, number, number, number];
export type Spot = readonly [number, number];

/** 重ねるもの 1 つ。z は、並べる順（街の中の奥行き）。live は、電気の来ている区画（なければ、停電しても消えない） */
export type Item =
  /** 絵を貼った四角。from は左下、across は横の辺、up は縦の辺。area は、絵の中の場所（左・上・右・下。0〜1）。solid は、濃さ。own は、自分で明かりを持っている物（停電しても、光る所だけは消えない） */
  | { z: number; kind: 'plate'; from: Three; across: Three; up: Three; area: Rect; ink: Three; live?: Spot; solid?: number; own?: boolean }
  /** 光のにじみ。wide と tall は、半分の大きさ */
  | { z: number; kind: 'glow'; at: Three; wide: number; tall: number; ink: Three; live?: Spot }
  /** たるんだ電線。span は、見えている所（端から端までを 0〜1） */
  | { z: number; kind: 'wire'; from: Three; to: Three; sag: number; thick: number; span: Spot };

/** 奥へ、何区画先まで並べるか */
export const REACH = 13;
/** 大通りの、左と右の建物の番地 */
export const SIDES = [-1, 1] as const;
export const WHITE: Three = [1, 1, 1], STEEL: Three = [0.016, 0.02, 0.024];
/** 絵の中の、何もない所（単色で塗るとき） */
export const PLAIN: Rect = [-1, -1, -1, -1];
/** 濡れた路面に映るものは、いちばん奥（はじめ）に描く */
export const FLOOR = 1e6;

/** まとめた絵の大きさ（画素） */
const SHEET = [1024, 1152] as const;
export const picture = (x: number, y: number, w: number, h: number): Rect => [x / SHEET[0], y / SHEET[1], (x + w) / SHEET[0], (y + h) / SHEET[1]];

/** 壁の面の、横の場所 */
export const wallAt = (i: number, j: number) => (i + 0.5) * CELL - i * house(i, j).wide;

export type Edge = (i: number, z: number, y: number) => number;
/**
 * 手前の建物が、奥の物をどこまで隠すか。建物の幅はまちまちなので、引っこんだ壁ぎわの物は、手前の建物の角に隠れる。
 * 返すのは、奥行き z・高さ y の所で、その側の、見えはじめる横の場所
 */
export function edges(eye: Three): Edge {
  const from = Math.floor(eye[2] / CELL), corners = SIDES.map(i => {
    const list: { x: number; z: number; top: number }[] = [];
    for (let j = from - 1; j < from + REACH; j++) {
      const { wide, tall } = house(i, j), z = (j + 0.5) * CELL + wide;
      if (!isStreet(i, j) && z > eye[2] + 0.2) list.push({ x: wallAt(i, j), z: z - eye[2], top: tall });
    }
    return list;
  });
  return (i, z, y) => {
    let edge = i * 1e3;
    for (const one of corners[i < 0 ? 0 : 1]) {
      const k = (z - eye[2]) / one.z;
      if (k <= 1) break;
      if (y < eye[1] + (one.top - eye[1]) * k) edge = i < 0 ? Math.max(edge, eye[0] + (one.x - eye[0]) * k) : Math.min(edge, eye[0] + (one.x - eye[0]) * k);
    }
    return edge;
  };
}

/** 正面を向いた四角を、建物の角に隠れない所だけにする */
function shown(out: Item[], edge: Edge, one: Extract<Item, { kind: 'plate' }>) {
  const { from, across, up, area } = one, y = from[1] + up[1] / 2, x0 = Math.max(from[0], edge(-1, from[2], y)), x1 = Math.min(from[0] + across[0], edge(1, from[2], y));
  if (x1 <= x0) return;
  const at = (x: number) => area[0] + (area[2] - area[0]) * (x - from[0]) / across[0];
  out.push({ ...one, from: [x0, from[1], from[2]], across: [x1 - x0, across[1], across[2]], area: [at(x0), area[1], at(x1), area[3]] });
}

/** 縦の看板 1 枚。x・y・z は、絵の真ん中。long は、高さの半分 */
interface Blade { x: number; y: number; z: number; long: number; pick: number; i: number; j: number }

const kept = new Map<number, Blade[]>();
/** その区画に張り出している、縦の看板。表に書いた 1 枚と、奥にもう 1 枚 */
function bladesAt(j: number): Blade[] {
  const row = mod(j, ROWS);
  let made = kept.get(row);
  if (!made) {
    made = [];
    const centre = (row + 0.5) * CELL;
    for (const i of SIDES) {
      if (isStreet(i, row)) continue;
      const wall = wallAt(i, row), { wide } = house(i, row);
      for (let slot = 0; slot < 2; slot++) {
        const { x, y, size, pick, k } = hung(i, row, 1, slot), other = behind(i, row, slot);
        if (size >= 0) continue;
        const put = (z: number, high: number, long: number, which: number) => made!.push({ x: wall - i * (0.35 + long * SLIM), y: high, z, long, pick: which, i, j: row });
        put(centre - x * i, y, -size, pick);
        // 奥の 1 枚は、少し小さく、高さをずらす
        if (other !== undefined) put(centre + wide * (0.1 + 0.5 * k), y + (k < 0.7 ? 1.6 : -1.4), -size * 0.78, other);
      }
    }
    kept.set(row, made);
  }
  return made.map(one => ({ ...one, j, z: one.z + (j - row) * CELL }));
}

/** 路面に映す、近いほうから many 枚の看板。シェーダー（cyber-shader.ts の blades）へ、そのまま渡す */
export function nearBlades(v: View, many: number) {
  const out = new Float32Array(many * 4).fill(-1e3), from = Math.floor(v.travel / CELL);
  let n = 0;
  for (let j = from; j < from + REACH && n < many; j++) {
    for (const { x, y, z, long, pick } of bladesAt(j).sort((a, b) => a.z - b.z)) if (n < many && z > v.travel + 2 && y < 16) out.set([x, y, z, pick + long / 10], 4 * n++);
  }
  return out;
}

/** 看板の箱 1 つ：正面・通りの真ん中を向いた横腹・上か下の面・腕 2 本 */
function sign(out: Item[], eye: Three, edge: Edge, { x, y, z, i, j }: { x: number; y: number; z: number; i: number; j: number }, wide: number, long: number, area: Rect) {
  const live = [i, j] as const, thick = 0.3, inner = x - i * wide, [u0, v0, u1, v1] = area, side = i < 0 ? u1 - 0.004 : u0 + 0.004, corner = edge(i, z, y);
  if ((inner - corner) * i > 0) return;
  // 横腹は、正面の縁の色をのばす
  if ((eye[0] - inner) * -i > 0) out.push({ z: z + 0.002, kind: 'plate', from: [inner, y - long, z], across: [0, 0, thick], up: [0, long * 2, 0], area: [side, v0, side, v1], ink: [0.42, 0.42, 0.45], live });
  const flat = eye[1] < y - long ? y - long : eye[1] > y + long ? y + long : null;
  if (flat !== null) shown(out, edge, { z: z + 0.001, kind: 'plate', from: [x - wide, flat, z], across: [wide * 2, 0, 0], up: [0, 0, thick], area: PLAIN, ink: STEEL });
  for (const high of [0.62, -0.62]) shown(out, edge, { z: z + 0.003, kind: 'plate', from: [i < 0 ? x - wide - 0.36 : x + wide, y + long * high - 0.05, z + 0.1], across: [0.36, 0, 0], up: [0, 0.1, 0], area: PLAIN, ink: STEEL });
  shown(out, edge, { z, kind: 'plate', from: [x - wide, y - long, z], across: [wide * 2, 0, 0], up: [0, long * 2, 0], area, ink: WHITE, live });
}

/** 電線。空の車とカメラの通る高さを避けた、4 つの帯に渡す。何本かは、提灯を吊る */
function wires(out: Item[], edge: Edge, j: number) {
  const row = mod(j, ROWS);
  if (isStreet(1, row)) return;
  for (let n = 0; n < 3; n++) {
    const [a, b, c, d] = [0, 1, 2, 3].map(q => rand(row, n * 7 + q, 41));
    const low = [12.6, 18.9, 25.2, 31][Math.floor(a * 4)] + b * 1.7, left = low + 1.2 + 2.6 * c, right = low + 1.2 + 2.6 * d, z = (j + 0.12 + 0.76 * rand(row, n, 47)) * CELL;
    if (Math.max(left, right) > Math.min(house(-1, row).tall, house(1, row).tall) - 1) continue;
    const from: Three = [wallAt(-1, row), left, z], to: Three = [wallAt(1, row), right, z], sag = (left + right) / 2 - low, at = (x: number) => (x - from[0]) / (to[0] - from[0]);
    const span: Spot = [Math.max(0, at(edge(-1, z, left))), Math.min(1, at(edge(1, z, right)))];
    out.push({ z, kind: 'wire', from, to, sag, thick: 0.02 + 0.022 * c, span });
    if (d < 0.3) {
      for (let k = 1; k < 8; k++) {
        const t = k / 8 + (rand(row, k, 53) - 0.5) * 0.05, y = left + (right - left) * t - sag * 4 * t * (1 - t);
        if (t > span[0] && t < span[1]) out.push({ z: z - 0.01, kind: 'plate', from: [from[0] + (to[0] - from[0]) * t - 0.24, y - 0.62, z], across: [0.48, 0, 0], up: [0, 0.6, 0], area: picture(960, 896, 64, 80), ink: WHITE, live: [n % 2 ? 1 : -1, j] });
      }
    } else if (c > 0.55) {
      // 2 本目を、すぐ下に沿わせる
      out.push({ z: z + 0.05, kind: 'wire', from: [from[0], left - 0.5, z], to: [to[0], right - 0.7, z], sag: sag * 1.1, thick: 0.016, span });
    }
  }
}

/** 高い建物どうしをつなぐ、渡り廊下と配管の橋 */
function bridge(out: Item[], edge: Edge, j: number) {
  const row = mod(j, ROWS);
  if (isStreet(1, row) || rand(row, 5, 61) > 0.7) return;
  const least = Math.min(house(-1, row).tall, house(1, row).tall);
  if (least < 39.5) return;
  const kind = rand(row, 6, 61) < 0.6 ? 0 : 1, y = 33.8 + Math.min(10, least - 39.5) * rand(row, 7, 61), z = (j + 0.25 + 0.3 * rand(row, 8, 61)) * CELL, left = wallAt(-1, row), across: Three = [wallAt(1, row) - left, 0, 0];
  shown(out, edge, { z: z + 0.01, kind: 'plate', from: [left, y, z], across, up: [0, 0, 3.4], area: picture(512, 640 + kind * 128, 512, 128), ink: WHITE, live: [1, j] });
  shown(out, edge, { z, kind: 'plate', from: [left, y, z], across, up: [0, 3.6, 0], area: picture(0, 640 + kind * 128, 512, 128), ink: WHITE, live: [-1, j] });
}

/** 空を行く車。奥から来る車は白い灯り、去る車は赤い灯り。近づくと、こちらを避けて、上か下へそれる */
const CARS = 12, FAR = 262;
function cars(out: Item[], v: View, eye: Three) {
  for (let k = 0; k < CARS; k++) {
    const way = k % 2 * 2 - 1, [a, b, c, d] = [1, 2, 3, 4].map(n => rand(k, n, 71)), z = mod(a * FAR + v.clock * (9 + 11 * b) * way, FAR) + 0.4;
    if (z < 3) continue;
    const lane = 9 + Math.floor(d * 4) * 6.5, off = lane - eye[1], near = Math.min(1, Math.max(0, (46 - z) / 36)), turn = off / (Math.abs(off) + 0.6);
    const y = lane + turn * Math.max(0, 9 - Math.abs(off)) * near * near * (3 - 2 * near), x = CELL / 2 + way * (2.6 + 2.6 * c) + 0.12 * Math.sin(v.clock * 0.9 + k * 2), at = eye[2] + z;
    const lean = 0.05 * Math.sin(v.clock * 0.7 + k * 1.7), kind = k % 3 === 2 ? 2 : 0, wide = 3.2, tall = 1.6, fade = Math.min(1, (z - 3) / 4);
    const [r, g, b_]: Three = way < 0 ? [0.95, 0.98, 1] : [1, 0.1, 0.2], dim = Math.exp(-z * 0.011) * 0.8 * fade;
    // 濡れた路面に、縦に長く映る灯り
    out.push({ z: FLOOR + z, kind: 'glow', at: [x, -y, at], wide: 1.2, tall: 4.5, ink: [r * dim * 0.16, g * dim * 0.16, b_ * dim * 0.16] });
    out.push({ z: at + 0.01, kind: 'plate', from: [x - wide / 2 + lean * tall / 2, y - tall / 2 - lean * wide / 2, at], across: [wide, lean * wide, 0], up: [-lean * tall, tall, 0], area: picture((kind + (way < 0 ? 0 : 1)) * 256, 512, 256, 128), ink: [fade, fade, fade] });
    out.push({ z: at, kind: 'glow', at: [x, y, at], wide: 2.4, tall: 1.4, ink: [r * dim, g * dim, b_ * dim] });
  }
}

/** 道に張り出したものを、out に足す */
export function hangings(out: Item[], v: View, edge: Edge) {
  const eye = eyeOf(v), from = Math.floor(v.travel / CELL);
  for (let j = from; j < from + REACH; j++) {
    for (const one of bladesAt(j)) if (one.z > v.travel + 0.5) sign(out, eye, edge, one, one.long * SLIM, one.long, picture(one.pick * 128, 0, 128, 512));
    for (const i of SIDES) {
      if (isStreet(i, j)) continue;
      // 広告の下には、小さな四角い看板
      const { y, size } = hung(i, j, 1, 0), [a, b] = [rand(i, mod(j, ROWS), 81), rand(i, mod(j, ROWS), 82)], z = (j + 0.5) * CELL + (a - 0.5) * 11;
      if (size > 0 && y - size > 4.7 && z > v.travel + 0.5) sign(out, eye, edge, { x: wallAt(i, j) - i * 0.9, y: 3.9, z, i, j }, 0.55, 0.55, picture(Math.floor(b * 7) * 128, 896, 128, 128));
    }
    wires(out, edge, j);
    bridge(out, edge, j);
  }
  cars(out, v, eye);
}
