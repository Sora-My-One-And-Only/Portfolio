import { worlds } from '../../../lib/ident/catalog.js';
import { isWorld, type Place } from '../../../lib/worlds';

export type Vec3 = [number, number, number];

/** 球の縁と、そこへ伸びる糸の色。標志の色に合わせる */
const TONES: Record<Place, Vec3> = {
  sora: [0.62, 0.72, 1], strand: [0.72, 0.84, 0.92], cyber: [1, 0.88, 0.16], portal: [0.3, 0.68, 1], ring: [1, 0.72, 0.28], sky: [0.5, 0.78, 1], outer: [1, 0.55, 0.22],
  well: [0.72, 0.35, 1], kratos: [0.62, 0.82, 0.95], pair: [1, 0.42, 0.34], rescue: [1, 0.22, 0.2], last: [0.72, 0.86, 0.5], rift: [0.95, 0.74, 0.34], rebirth: [0.24, 0.95, 0.68],
  xvi: [0.5, 0.7, 1], arcane: [0.42, 0.84, 0.86], zelda: [0.36, 0.88, 1], ghost: [1, 0.8, 0.36], wilds: [0.94, 0.74, 0.42], rdr2: [0.95, 0.2, 0.14], dive: [1, 0.86, 0.14], arc: [0.3, 0.86, 0.78], siege: [0.76, 0.84, 0.94],
  persona: [1, 0.14, 0.18], doctor: [1, 0.32, 0.56], gta6: [1, 0.48, 0.74], dmc: [0.92, 0.2, 0.24], astro: [0.32, 0.64, 1], walk: [1, 0.64, 0.26], ori: [0.6, 0.92, 1], ryza: [1, 0.8, 0.34], nier: [0.92, 0.88, 0.76], scarlet: [1, 0.22, 0.34], sifu: [1, 0.6, 0.34],
  control: [1, 0.26, 0.2], fallout: [0.46, 1, 0.62], miside: [1, 0.56, 0.74], mgs: [0.9, 0.78, 0.5],
  splat: [0.9, 0.98, 0.16], hifi: [1, 0.35, 0.15], mario: [1, 0.16, 0.2], kirby: [1, 0.58, 0.7], forest: [0.52, 0.9, 0.62], pt: [1, 0.66, 0.22],
};

/** 銀河のガスの色：真ん中寄り・腕・腕のむらの 2 色 */
type Hues = [Vec3, Vec3, Vec3, Vec3];
/** いつものサイトだけがある、真ん中の銀河。入口の宇宙と同じ、青緑・青紫・赤紫 */
const HOME: Hues = [[0.66, 0.42, 0.95], [0.24, 0.36, 1], [0.05, 0.6, 0.82], [0.78, 0.2, 0.82]];
/**
 * まわりの銀河。1 つの銀河に、似た空気の世界を 3〜4 つだけ入れる（多く入れると、球が重なって選びにくい）。
 * 世界を足すときは、空いている銀河に入れるか、銀河を 1 つ足す。どこにも入れ忘れていないかは、scripts/test-starmap.mjs が確かめる
 */
export const GROUPS: { places: Place[]; hues: Hues }[] = [
  // 科学と機械
  { places: ['strand', 'cyber', 'portal', 'outer'], hues: [[0.62, 0.7, 1], [0.12, 0.42, 1], [0, 0.78, 0.98], [0.34, 0.22, 1]] },
  // 神話と王
  { places: ['ring', 'kratos', 'rift', 'xvi'], hues: [[1, 0.74, 0.46], [0.95, 0.5, 0.14], [1, 0.8, 0.34], [0.82, 0.24, 0.1]] },
  // 冒険と空
  { places: ['sky', 'rebirth', 'pair', 'arcane'], hues: [[0.66, 0.95, 0.82], [0.06, 0.7, 0.56], [0.24, 0.92, 0.7], [1, 0.46, 0.6]] },
  // 夜と生き残り
  { places: ['rescue', 'last', 'well', 'control'], hues: [[0.95, 0.5, 0.62], [0.76, 0.1, 0.32], [0.52, 0.16, 0.9], [1, 0.26, 0.14]] },
  // 小さな光と友だち
  { places: ['astro', 'walk', 'ori', 'ryza'], hues: [[0.8, 0.94, 1], [0.22, 0.6, 0.98], [0.46, 0.92, 0.9], [1, 0.76, 0.5]] },
  // 戦場
  { places: ['dive', 'arc', 'siege', 'mgs'], hues: [[1, 0.9, 0.62], [0.94, 0.64, 0.08], [0.32, 0.52, 0.7], [0.78, 0.34, 0.08]] },
  // 街の音
  { places: ['persona', 'doctor', 'gta6', 'dmc'], hues: [[1, 0.6, 0.86], [1, 0.14, 0.5], [0.3, 0.52, 1], [1, 0.36, 0.22]] },
  // 草原と風
  { places: ['zelda', 'ghost', 'wilds', 'rdr2'], hues: [[0.94, 0.96, 0.62], [0.4, 0.7, 0.14], [0.88, 0.8, 0.26], [0.14, 0.62, 0.42]] },
  // 刃と糸
  { places: ['nier', 'scarlet', 'sifu'], hues: [[1, 0.93, 0.86], [0.88, 0.12, 0.16], [0.8, 0.76, 0.72], [0.54, 0.1, 0.34]] },
  // 画面の向こう
  { places: ['fallout', 'miside', 'pt'], hues: [[0.8, 1, 0.84], [0.1, 0.78, 0.5], [1, 0.5, 0.62], [0.98, 0.72, 0.2]] },
  // 色と音と、いたずらで遊ぶ
  { places: ['splat', 'hifi', 'mario'], hues: [[1, 0.98, 0.5], [0.86, 0.2, 0.56], [0.3, 0.14, 0.9], [0.95, 0.8, 0.18]] },
  // 野原で、ひと休み
  { places: ['kirby', 'forest'], hues: [[0.98, 0.99, 0.68], [0.1, 0.74, 0.69], [0.4, 0.91, 0.64], [0.98, 0.48, 0.2]] },
];

/** 銀河。ring は、まわりを囲む向き（真ん中の銀河にはない）、tilt は円盤の傾き、mirror は渦の向き、from は回り始めの角度 */
export interface Cluster { at: Vec3; size: number; ring: number; tilt: [number, number]; mirror: boolean; from: number; hues: Hues }
/** 行き先。home は、どの銀河にあるか、r は銀河の半径を 1 とした、中心からの遠さ、rise は、円盤から浮かぶ高さ */
export interface Spot { id: Place; name: string; tone: Vec3; home: number; r: number; angle: number; rise: number }

/** まわりの銀河の大きさと、真ん中からの遠さ。銀河が増えたら、輪を広げる */
const SIZE = 0.54;
export const RING = Math.max(1.36, (GROUPS.length * SIZE * 2.5) / (Math.PI * 2));
export const CLUSTERS: Cluster[] = [
  { at: [0, 0, 0], size: 0.46, ring: 0, tilt: [0, 0], mirror: false, from: 0, hues: HOME },
  ...GROUPS.map(({ hues }, i): Cluster => {
    const ring = (i / GROUPS.length) * Math.PI * 2;
    const [x, z] = [Math.sin(ring), Math.cos(ring)];
    // 高さと傾きを変えて、1 枚の盤に並んで見えないようにする。どれも少し内へ傾け、奥にあるときも、真横を向いて線にならないようにする
    const [inward, aside] = [0.2, 0.22 * Math.sin(i * 2.1 + 0.9)];
    return { at: [x * RING, 0.12 * Math.cos(i * 2.6 + 0.4), z * RING], size: SIZE, ring, tilt: [-x * inward + z * aside, -z * inward - x * aside], mirror: i % 2 === 1, from: i * 1.3, hues };
  }),
];

const nameOf = new Map((worlds as { key: string; name: string }[]).map(({ key, name }) => [key, name]));
export const SPOTS: Spot[] = [
  { id: 'sora', name: nameOf.get('sora') ?? 'Sora Studio', tone: TONES.sora, home: 0, r: 0, angle: 0, rise: 0.16 },
  ...GROUPS.flatMap(({ places }, i) => places.filter(id => isWorld(id) && nameOf.has(id)).map((id, k, all): Spot => (
    { id, name: nameOf.get(id)!, tone: TONES[id], home: i + 1, r: 0.66 + 0.05 * Math.sin(k * 2.4 + i), angle: ((k + 0.5) / all.length) * Math.PI * 2, rise: 0.2 + 0.07 * Math.cos(k * 2.2 + i) }
  ))),
];
export const indexOf = (id: Place | null) => Math.max(0, SPOTS.findIndex(spot => spot.id === id));

/** いまの回り具合での、銀河の円盤の上の場所（銀河の中の座標） */
export const footOf = ({ r, angle }: Spot, spin: number): Vec3 => [Math.sin(angle + spin) * r, 0, Math.cos(angle + spin) * r];

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: Vec3): Vec3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
/** 銀河の向き（横・上・手前の 3 本の軸）。lean は、傾きをどれだけ効かせるか（0〜1） */
export function axesOf({ tilt, mirror }: Cluster, lean: number): [Vec3, Vec3, Vec3] {
  const up = unit([tilt[0] * lean, 1, tilt[1] * lean]);
  const side = unit(cross(up, [0, 0, 1]));
  const front = cross(side, up);
  return [side, up, mirror ? [-front[0], -front[1], -front[2]] : front];
}
/** 銀河の中の座標を、宇宙ぜんたいの座標にする */
export const outOf = ({ at, size }: Cluster, axes: [Vec3, Vec3, Vec3], point: Vec3) => at.map((v, i) => v + size * (axes[0][i] * point[0] + axes[1][i] * point[1] + axes[2][i] * point[2])) as Vec3;
