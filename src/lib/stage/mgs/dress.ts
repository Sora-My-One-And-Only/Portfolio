import { CanvasTexture, Color, type Vector3Tuple } from 'three';
import { clamp, dice, mix } from '../maths';
import type { Puff } from '../puffs';
import type { Mood } from './air';

const TAU = Math.PI * 2, ROWS = 5;
/** 貨物の箱に吹き付ける、型抜きの番号。5 つを縦に並べた、1 枚の絵 */
export async function codes() {
  await Promise.race([document.fonts.load("800 100px 'Big Shoulders Stencil'", 'SORA 0123'), new Promise(done => setTimeout(done, 1500))]).catch(() => {});
  const board = Object.assign(document.createElement('canvas'), { width: 768, height: 126 * ROWS }), pen = board.getContext('2d')!; pen.fillStyle = '#efe9da'; pen.textBaseline = 'middle';
  for (let i = 0; i < ROWS; i++) { pen.font = "800 112px 'Big Shoulders Stencil', 'Arial Narrow', sans-serif"; pen.letterSpacing = '10px'; pen.fillText(`SORA 0${i + 1}`, 8, 126 * (i + 0.5) + 6); pen.font = "700 44px 'Big Shoulders Stencil', 'Arial Narrow', sans-serif"; pen.letterSpacing = '4px'; pen.fillText('SHIP TO', 520, 126 * (i + 0.34) + 4); pen.fillText('HOME', 520, 126 * (i + 0.72) + 4); }
  const one = new CanvasTexture(board); one.colorSpace = 'srgb'; one.anisotropy = 8; return { art: one, rows: ROWS };
}
/** 着地や、持ち上がる瞬間の土ぼこり。s は、そこからの秒数 */
export function thump([x, y, z]: Vector3Tuple, s: number, wide: number, power = 0.55, many = 12): Puff[] {
  if (s <= 0 || s > 1.6) return []; const out = 1 - Math.exp(-s * 4.2), thin = (1 - s / 1.6) ** 1.5;
  return Array.from({ length: many }, (_, i) => { const a = i / many * TAU + dice(i, 3) * 0.6, r = wide * (0.42 + 0.72 * out * (0.8 + 0.4 * dice(i, 1))); return { at: [x + Math.cos(a) * r, y + 0.04 + (0.05 + 0.16 * out * dice(i, 2)) * wide, z + Math.sin(a) * r * 0.42 + 0.04] as Vector3Tuple, size: wide * (0.10 + 0.24 * out * (0.7 + 0.6 * dice(i, 4))), dense: power * thin }; });
}
/** 立ちのぼる細い煙：t は止まらない時計、much は濃さ。lean は、風で流れる向き（m／秒） */
export function plume([x, y, z]: Vector3Tuple, time: number, much: number, { high = 1.2, size = 0.05, many = 16, lean = 0.2, soot = 1 } = {}): Puff[] {
  if (much <= 0.01) return []; return Array.from({ length: many }, (_, i) => { const k = ((i + time * 1.6 * many / 10) / many) % 1, id = Math.floor((i + time * 1.6 * many / 10) / many) * many + i; return { at: [x + lean * high * k * k * 1.5 + 0.10 * high * Math.sin(k * 5 + id) * k, y + high * k ** 0.85, z + 0.06 * high * Math.cos(id * 2.1) * k] as Vector3Tuple, size: size * (0.8 + 4.2 * k), dense: much * clamp(k * 9) * (1 - k) ** 1.3, soot }; });
}
const c = new Color(), d = new Color(), ink = (a: string, b: string, k: number) => `#${c.set(a).lerp(d.set(b), k).getHexString()}`, vec = (a: Vector3Tuple, b: Vector3Tuple, k: number) => a.map((one, i) => mix(one, b[i], k)) as Vector3Tuple;
/** 2 つの時刻の、間の空と光 */
export function between(a: Mood, b: Mood, k: number): Mood {
  if (k <= 0) return a; if (k >= 1) return b; return {
    sky: a.sky.map((one, i) => ink(one, b.sky[i], k)) as Mood['sky'], glow: [ink(a.glow[0], b.glow[0], k), mix(a.glow[1], b.glow[1], k), vec(a.glow[2], b.glow[2], k), mix(a.glow[3], b.glow[3], k)], cloud: [ink(a.cloud[0], b.cloud[0], k), mix(a.cloud[1], b.cloud[1], k)], stars: mix(a.stars, b.stars, k), moon: [vec(a.moon[0], b.moon[0], k), mix(a.moon[1], b.moon[1], k)],
    key: [ink(a.key[0], b.key[0], k), mix(a.key[1], b.key[1], k), vec(a.key[2], b.key[2], k)], fill: [ink(a.fill[0], b.fill[0], k), ink(a.fill[1], b.fill[1], k), mix(a.fill[2], b.fill[2], k)], lamps: a.lamps.map((one, i) => [ink(one[0], b.lamps[i][0], k), mix(one[1], b.lamps[i][1], k), vec(one[2], b.lamps[i][2], k), mix(one[3], b.lamps[i][3], k)]) as Mood['lamps'], fog: [ink(a.fog[0], b.fog[0], k), mix(a.fog[1], b.fog[1], k), mix(a.fog[2], b.fog[2], k)], expo: mix(a.expo, b.expo, k), env: mix(a.env, b.env, k),
  };
}
/** 目標へ、なめらかに寄る。rate が大きいほど速い */
export const near = (now: number, goal: number, rate: number, dt: number) => now + (goal - now) * (1 - Math.exp(-dt * rate));
/** 向きの差を、-π〜π に直す */
export const turned = (a: number) => a - TAU * Math.round(a / TAU);
