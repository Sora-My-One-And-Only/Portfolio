import { type BufferGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry, type Vector3, type Vector3Tuple } from 'three';
import { dice, mix, ramp } from '../maths';
import { band, bit, lathe, leaf, slab, sole, strap, taper } from '../parts';
import { KIND } from '../weave';

/** 毛・ひげ色の肌着・革・黒い革・鋼・くすんだ真鍮・毛織り */
export const [FUR, LINEN, HIDE, DARK, STEEL, BRASS, WINE] = ['#d8cbb2', '#85785f', '#4a2c1d', '#1f1715', '#6c747f', '#8f7440', '#6d1712'];
export const [SKIN, CANVAS, WOOL, METAL, HAIR] = [KIND.leather, KIND.canvas, KIND.wool, 0.92 + KIND.steel, KIND.fur];
export const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225];
const TAU = Math.PI * 2;
const rivet = (at: Vector3Tuple, r = 0.0085, tint = BRASS) => bit(new SphereGeometry(r, 12, 8), tint, { at }, 0.62, METAL);
const buckle = (at: Vector3Tuple, turn: Vector3Tuple, size = 1) => [bit(new TorusGeometry(0.026 * size, 0.0058 * size, 8, 4), BRASS, { at, turn: [turn[0], turn[1], turn[2]], size: [1.1, 0.95, 1] }, 0.64, METAL), bit(slab(0.007 * size, 0.046 * size, 0.008 * size), BRASS, { at, turn }, 0.64, METAL)];

/** 首まわりの、毛織りの巻き布。太さのそろわない 3 巻きを、ずらして重ねる */
export const cowl = () => [[0.168, 0.150, 0.372, 0.052, 1], [0.150, 0.142, 0.418, 0.050, 2], [0.128, 0.126, 0.456, 0.040, 3]].map(([rx, rz, y, r, id]) => bit(taper(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU + id; return [Math.sin(a) * rx * (1 + 0.05 * Math.sin(a * 3 + id)), y + 0.016 * Math.sin(a * 2 + id * 1.7) - 0.018 * Math.cos(a - id), Math.cos(a) * rz * (1 + 0.05 * Math.sin(a * 2 + id * 2))] as Vector3Tuple; }), t => r * (0.86 + 0.16 * Math.sin(t * TAU * 5 + id) + 0.08 * Math.sin(t * TAU * 11)), 90, 16, 0.80), WINE, {}, 0.06, WOOL));

/** 肩をおおう革。縁は、うろこのように切りこみ、鋲を打つ */
export function mantle() {
  const edge = (u: number) => 0.045 * Math.abs(Math.sin(u * Math.PI * 9)) ** 0.7;
  const shape = leaf((u, v) => { const a = (u - 0.5) * 4.5, s = Math.sin(a), c = Math.cos(a), k = v * (0.92 + edge(u)); return [s * mix(0.122, 0.292, k ** 0.8), 0.424 - 0.030 * k - (0.095 + 0.030 * Math.max(0, c) + 0.045 * Math.abs(s)) * k * k, 0.004 + c * mix(0.118, 0.214, k ** 0.8)]; }, 96, 14, 0.012);
  return [bit(shape, HIDE, {}, 0.34, SKIN), ...Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9, a = (u - 0.5) * 4.5, s = Math.sin(a), c = Math.cos(a), k = 0.86; return rivet([s * mix(0.122, 0.292, k ** 0.8) * 1.02, 0.424 - 0.030 * k - (0.095 + 0.030 * Math.max(0, c) + 0.045 * Math.abs(s)) * k * k + 0.006, 0.004 + c * mix(0.118, 0.214, k ** 0.8) * 1.03]); })];
}

/** 左の肩だけの、鋼の肩当て。3 枚を、うろこのように重ねる */
export function pauldron() {
  const plate = (k: number) => bit(new SphereGeometry(1, 34, 14, 0, TAU, 0, 1.42).scale(0.108 - k * 0.010, 0.070 - k * 0.004, 0.112 - k * 0.010), (_x, y) => new Color(STEEL).multiplyScalar(0.62 + 0.75 * ramp(0.006, 0.05, y)), { at: [-0.192 - k * 0.026, 0.338 - k * 0.036, 0], turn: [0, 0, 0.52 + k * 0.24] }, 0.60, METAL);
  const rim = (k: number) => bit(new TorusGeometry(1, 0.055, 8, 40).rotateX(Math.PI / 2).scale(0.106 - k * 0.010, 0.09, 0.110 - k * 0.010), BRASS, { at: [-0.192 - k * 0.026, 0.338 - k * 0.036, 0], turn: [0, 0, 0.52 + k * 0.24] }, 0.56, METAL);
  return [plate(2), rim(2), plate(1), rim(1), plate(0), rim(0), ...[-1, 1].map(s => rivet([-0.205, 0.392, s * 0.052], 0.010)), bit(taper([[-0.150, 0.392, 0], [-0.196, 0.418, 0], [-0.246, 0.404, 0]], t => 0.0095 * Math.sin(Math.PI * (0.12 + 0.8 * t)), 16, 8, 0.8), STEEL, {}, 0.62, METAL)];
}

/** 背中を斜めに渡る、剣を吊る帯。out は、外とうの外側を向く */
export function sling() {
  const out = (at: Vector3, to: Vector3) => { to.set(at.x, 0, at.z); }, path: Vector3Tuple[] = [[0.150, 0.402, -0.120], [0.205, 0.420, 0.010], [0.190, 0.352, 0.150], [0.090, 0.220, 0.258], [-0.060, 0.060, 0.262], [-0.160, -0.040, 0.176], [-0.196, -0.072, 0.040]];
  const ring = (at: Vector3Tuple, size = 1) => bit(new TorusGeometry(0.034 * size, 0.0062, 8, 26), BRASS, { at, turn: [0.05, 0, 0] }, 0.66, METAL);
  return [bit(strap(path, 0.056, 0.0095, out, 60), DARK, {}, 0.36, SKIN), ring([0.105, 0.236, 0.268]), ring([-0.078, 0.034, 0.284]), ...buckle([0.016, 0.142, 0.283], [0, 0, 0.86], 1.15), ...[0.30, 0.70].map((_, i) => rivet(i ? [-0.148, -0.030, 0.246] : [0.160, 0.312, 0.206], 0.008))];
}

/** 腰の帯と、裾をおおう革の短冊 */
export function waist() {
  const flap = (i: number) => { const a = i / 9 * TAU + 0.2, w = 0.30; return bit(leaf((u, v) => { const b = a + (u - 0.5) * 2 * w, r = 0.166 + 0.050 * v + 0.006 * (i % 2); return [Math.sin(b) * r * 1.06, 0.030 - (0.225 + 0.02 * dice(i, 3)) * v * (0.94 + 0.06 * Math.sin(u * Math.PI)), Math.cos(b) * r]; }, 6, 8, 0.012), i % 2 ? HIDE : DARK, {}, 0.32, SKIN); };
  return [...Array.from({ length: 9 }, (_, i) => flap(i)), bit(band(0.158, 0.058, 0.010, 44).scale(1.06, 1, 0.96), DARK, { at: [0, 0.032, 0] }, 0.38, SKIN), ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU + 0.22; return rivet([Math.sin(a) * 0.180, 0.032, Math.cos(a) * 0.163], 0.0075); }), ...buckle([0, 0.032, -0.166], [0, 0, 0], 1.4)];
}

const pipe = (rows: [number, number][], tint: string, gloss: number, kind: number) => bit(lathe([...rows].reverse(), 22), tint, {}, gloss, kind), ring = (r: number, high: number, y: number, tint: string, gloss = 0.36, kind: number = SKIN) => bit(band(r, high, 0.007, 28), tint, { at: [0, y, 0] }, gloss, kind);
/** 腕：綿入れの袖・革の手甲と鋼の板・指の出た手袋。s は左 -1・右 1 */
export function armOf(s: number): BufferGeometry[][] {
  const quilt: [number, number][] = [[0.001, 0.074], [0.034, 0.069], [0.060, 0.050], ...Array.from({ length: 9 }, (_, i): [number, number] => [0.075 + 0.0085 * Math.abs(Math.sin((i + 0.5) * Math.PI / 2)) - 0.001 * i, 0.022 - i * 0.031])], cuff: [number, number][] = [[0.066, 0.012], [0.066, -0.028], [0.060, -0.044], [0.0625, -0.050], [0.0605, -0.110], [0.055, -0.178], [0.058, -0.186], [0.054, -0.196], [0.042, -0.198]];
  return [[pipe(quilt, LINEN, 0.12, CANVAS)], [bit(new SphereGeometry(0.069, 18, 12), LINEN, {}, 0.12, CANVAS), pipe(cuff, HIDE, 0.36, SKIN), bit(slab(0.066, 0.118, 0.014, 0.006), STEEL, { at: [s * 0.020, -0.112, 0.056], turn: [-0.05, s * 0.34, 0] }, 0.62, METAL), ...[-0.070, -0.152].flatMap(y => [ring(y > -0.1 ? 0.0625 : 0.058, 0.018, y, DARK), rivet([s * 0.022, y, y > -0.1 ? 0.072 : 0.068], 0.007)])], [bit(new SphereGeometry(0.050, 18, 14), DARK, { at: [0, -0.008, 0], size: [0.94, 1, 1] }, 0.34, SKIN), bit(new SphereGeometry(0.052, 18, 14), FUR, { at: [0, -0.050, -0.006], size: [0.96, 0.90, 1.02] }, 0.2, HAIR), bit(new SphereGeometry(0.025, 12, 10), FUR, { at: [s * -0.036, -0.020, -0.040], size: [0.8, 1.4, 0.9] }, 0.2, HAIR), ring(0.045, 0.018, 0.030, DARK)]];
}
/** 脚：厚い布のズボン・折り返しの長靴・鋼のひざ当て */
export function legOf(s: number): BufferGeometry[][] {
  const boot: [number, number][] = [[0.078, 0.004], [0.092, -0.018], [0.100, -0.026], [0.103, -0.040], [0.100, -0.082], [0.094, -0.090], [0.090, -0.086], [0.084, -0.120], [0.075, -0.200], [0.070, -0.270], [0.074, -0.340]];
  return [[pipe([[0.096, 0.05], [0.108, -0.04], [0.103, -0.15], [0.086, -THIGH - 0.02]], '#2c2a2c', 0.10, CANVAS)], [bit(new SphereGeometry(0.085, 18, 12), '#2c2a2c', {}, 0.10, CANVAS), pipe(boot, HIDE, 0.36, SKIN), bit(new SphereGeometry(1, 22, 12, 0, TAU, 0, 1.45).scale(0.060, 0.030, 0.070), STEEL, { at: [0, -0.018, -0.082], turn: [-1.45, 0, 0] }, 0.62, METAL), ...[-0.150, -0.235, -0.300].flatMap((y, i) => [ring([0.081, 0.074, 0.073][i], 0.019, y, DARK), ...buckle([s * 0.062, y, -0.048], [0, s * -0.9, 0], 0.62)])], [bit(new SphereGeometry(1, 28, 20).scale(0.072, 0.064, 0.130), HIDE, { at: [0, -0.012, -0.046] }, 0.36, SKIN), bit(sole(0.250, 0.124, 0.024), DARK, { at: [0, -0.040, -0.046] }, 0.24, SKIN), bit(new CylinderGeometry(0.050, 0.048, 0.030, 18), DARK, { at: [0, -0.054, 0.032], size: [1.04, 1, 0.92] }, 0.24, SKIN), ring(0.066, 0.016, 0.012, DARK)]];
}
