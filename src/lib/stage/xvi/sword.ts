import { Color, CylinderGeometry, OctahedronGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import { bit, fuse, lathe, loft, slab, taper } from '../parts';
import { KIND } from '../weave';

const [STEEL, DARK, BRASS, HIDE] = ['#a3abb5', '#4d535c', '#8f7440', '#3a2018'], [METAL, SKIN] = [0.92 + KIND.steel, KIND.leather];
/** 刃の長さと、鍔から下の柄の長さ（m） */
export const LONG = 1.0;
/** 柄に巻いた革ひも */
const wrap = (low: number, high: number, r: number, turns: number) => bit(taper(Array.from({ length: turns * 8 + 1 }, (_, i) => { const t = i / (turns * 8), a = t * turns * Math.PI * 2; return [Math.cos(a) * r, mix(low, high, t), Math.sin(a) * r * 0.86] as Vector3Tuple; }), () => 0.0062, turns * 14, 6, 1.9), HIDE, {}, 0.30, SKIN);

/** 幅の広い両手剣。にぎる所が原点で、刃は -y、平らな面が ±z。まん中の溝・削いだ刃・欠けた縁を、ひと続きの形で作る */
export function sword() {
  const wide = (t: number) => (0.074 - 0.020 * t + 0.007 * ramp(0.10, 0, t)) * Math.sqrt(Math.max(0, 1 - 0.998 * ramp(0.86, 1, t) ** 1.7)), chip = (t: number, side: number) => 1 - 0.055 * Math.max(0, Math.sin(t * 61 + side * 2) * Math.sin(t * 23 + side)) ** 6 - 0.10 * Math.exp(-(((t - (side > 0 ? 0.37 : 0.58)) / 0.007) ** 2));
  const thick = (u: number, t: number) => { const f = Math.abs(u), hollow = 0.42 * Math.exp(-((f / 0.20) ** 4)) * ramp(0.02, 0.07, t) * (1 - ramp(0.66, 0.80, t)); return 0.0150 * (1 - 0.35 * t) * (1 - hollow) * mix(1, 0.05, ramp(0.60, 0.985, f)); };
  const plate = loft(110, 34, (t, a) => { const w = Math.cos(a * Math.PI * 2), u = Math.sign(w) * Math.abs(w) ** 0.8, k = t < 0.004 ? 0.001 : 1; return [u * wide(t) * chip(t, Math.sign(u)) * k, -0.150 - t * LONG, (Math.sin(a * Math.PI * 2) > 0 ? -1 : 1) * thick(u, t) * k]; });
  const guard = (s: number) => bit(taper([[0, -0.128, 0], [s * 0.075, -0.130, 0], [s * 0.135, -0.146, 0], [s * 0.172, -0.176, 0]], t => 0.0195 - 0.006 * Math.sin(t * Math.PI) + 0.004 * t, 22, 10, 0.8), DARK, {}, 0.52, METAL), knob = (s: number) => bit(new SphereGeometry(0.0225, 16, 12), BRASS, { at: [s * 0.177, -0.184, 0], size: [1, 0.86, 0.9] }, 0.62, METAL);
  return {
    steel: fuse([
      bit(plate, (x, y) => { const t = clamp((-y - 0.150) / LONG), u = Math.abs(x) / Math.max(0.004, wide(t)); return tone(u, t); }, {}, 0.70, METAL),
      ...[-1, 1].flatMap(s => [guard(s), knob(s)]), bit(slab(0.108, 0.056, 0.058, 0.014), DARK, { at: [0, -0.130, 0] }, 0.52, METAL), bit(new TorusGeometry(0.0215, 0.0055, 8, 22), BRASS, { at: [0, -0.130, -0.030] }, 0.66, METAL), bit(new TorusGeometry(0.0215, 0.0055, 8, 22), BRASS, { at: [0, -0.130, 0.030] }, 0.66, METAL),
      // 刃の根もとの、角のような返し
      ...[-1, 1].map(s => bit(taper([[s * 0.050, -0.215, 0], [s * 0.092, -0.232, 0], [s * 0.112, -0.268, 0]], t => 0.0135 * (1 - t) ** 0.7 + 0.0008, 12, 8, 0.7), STEEL, {}, 0.66, METAL)),
      bit(lathe([[0.0005, -0.036], [0.024, -0.030], [0.034, -0.008], [0.030, 0.014], [0.014, 0.026], [0.0005, 0.028]], 8), BRASS, { at: [0, 0.200, 0] }, 0.62, METAL), bit(new CylinderGeometry(0.0225, 0.0225, 0.014, 20), DARK, { at: [0, 0.160, 0] }, 0.55, METAL), bit(new CylinderGeometry(0.0235, 0.0235, 0.014, 20), DARK, { at: [0, -0.092, 0] }, 0.55, METAL),
      bit(new CylinderGeometry(0.0165, 0.0180, 0.26, 14), HIDE, { at: [0, 0.034, 0], size: [1, 1, 0.86] }, 0.24, SKIN), wrap(-0.082, 0.150, 0.0182, 14),
    ]),
    /** 鍔にはめた、小さな結晶 */
    stone: fuse([-1, 1].map(s => bit(new OctahedronGeometry(0.019, 0), '#7fd0ff', { at: [0, -0.130, s * 0.030], size: [0.9, 1.05, 0.7] }, 0.9, 0))),
  };
}
const toned = new Color();
/** 刃の色：研いだ縁は明るく、溝は暗い。根もとほど、くすんでいる */
function tone(u: number, t: number) {
  const k = 0.92 + 0.36 * ramp(0.66, 0.95, u) - 0.52 * Math.exp(-((u / 0.23) ** 4)) * ramp(0.02, 0.07, t) * (1 - ramp(0.66, 0.80, t)) - 0.14 * dice(Math.round(t * 26), Math.round(u * 6)) - 0.22 * ramp(0.12, 0, t);
  return toned.set(STEEL).multiplyScalar(k);
}
