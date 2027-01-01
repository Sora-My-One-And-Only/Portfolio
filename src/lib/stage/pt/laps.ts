import { Vector3, type Vector3Tuple } from 'three';
import { LIT } from './look';
import type { Mood } from './light';
import { END, MID } from './plan';

/** 絞った明かり：場所・照らす先・色・強さ（1 m 先で）・外の縁と芯の角度（度） */
export interface Beam { from: Vector3Tuple | Vector3; to: Vector3Tuple | Vector3; tint: string; power: number; wide: number; core: number }
/** 1 周ごとの廊下。変わるのは、明かりと、いくつかの物だけ */
export interface Lap { mood: Mood; beam?: Beam; /** 時計の数字 */ clock: string; /** 浴室の戸の開き（ラジアン） */ gap: number; /** 受話器が外れている */ off?: boolean }
const WARM = '#ffdcac', DIM = '#94896a';
export const LAPS: Lap[] = [
  { mood: { one: [WARM, 5], two: [WARM, 6.4], day: [WARM, 0.004], air: [DIM, 0.09], eyes: 1.1, haze: 0.005 }, beam: { from: [4.6, 2.55, -MID], to: [END, 1.45, -MID], tint: '#ffe3b6', power: 13, wide: 60, core: 18 }, clock: '23:59', gap: 0.10 },
  { mood: { one: [WARM, 9], two: [WARM, 6], day: [WARM, 0.004], air: [DIM, 0.10], eyes: 1, haze: 0.004 }, beam: { from: [0.75, 2.5, -2.55], to: [-1.2, 1.42, -2.55], tint: '#ffd9a4', power: 3.4, wide: 50, core: 16 }, clock: '23:59', gap: 0.16 },
  { mood: { one: [WARM, 5], two: [WARM, 5.6], day: [WARM, 0.004], air: [DIM, 0.09], eyes: 0.95, haze: 0.004 }, clock: '23:59', gap: 0.26 },
  { mood: { one: [WARM, 0], two: [WARM, 0], day: ['#c9b48a', 0.002], air: ['#7d7a68', 0.035], eyes: 0.6, haze: 0.0 }, clock: '23:59', gap: 0 },
  { mood: { one: ['#ff4a2c', 8], two: ['#ff3a20', 7], day: ['#ff5a3a', 0.004], air: ['#8a3222', 0.12], eyes: 0.9, haze: 0.005 }, clock: '23:59', gap: 0.42, off: true },
  { mood: { one: [WARM, 0], two: [WARM, 0], day: ['#e9e2cf', 0.0], air: ['#cfcabb', 0.50], eyes: 0, haze: 0 }, beam: { from: [-3.4, 4.2, -5.2], to: [0, 1.1, 0], tint: '#f4ecd8', power: 26, wide: 62, core: 30 }, clock: '0:00', gap: 0 },
];
/** 外から、ふり返って見た、いま出てきた廊下：いつもの、あたたかい灯りに戻っている */
export const HOME: Lap = { mood: { one: [WARM, 9], two: [WARM, 13], day: ['#efe8d6', 0.6], air: ['#c2a56a', 0.16], eyes: 0, haze: 0.006 }, clock: '0:00', gap: 0.1 };
/** 突き当たりの戸へ歩いていく間、戸を、ぼんやり浮かび上がらせる明かり（long は、廊下がのびている分） */
export const wash = (lap: number, long = 0): Beam => ({ from: [4.6 + long, 2.55, -MID], to: [END + long, 1.45, -MID], tint: lap === 4 ? '#ff6a48' : '#ffe0b0', power: lap === 4 ? 6 : 6.5, wide: 60, core: 18 });
const dir = new Vector3(), cos = (deg: number) => Math.cos((deg * Math.PI) / 180);
/** 絞った明かりを当てる。k は、強さの割合 */
export function aim(beam: Beam | undefined, k = 1) {
  if (!beam || k <= 0) { LIT.uTorch.value.setRGB(0, 0, 0); return; }
  const [a, b] = [beam.from, beam.to].map(v => (v instanceof Vector3 ? v : new Vector3(...v))); dir.copy(b).sub(a).normalize(); LIT.uTorchAt.value.set(a.x, a.y, a.z, cos(beam.wide)); LIT.uTorchTo.value.set(dir.x, dir.y, dir.z, cos(beam.core)); LIT.uTorch.value.set(beam.tint).multiplyScalar(beam.power * k);
}
