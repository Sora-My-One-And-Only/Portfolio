import { type BufferGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import { GRAIN } from './clad';
import { BONE, BRASS, CLOTH, DARK, FANG, fang, HIDE, HORN, METAL, SKIN, STRAP } from './outfit';
import { bit, fuse, loft, taper } from './make';

/** 柄に、革ひもを巻く */
const wrap = (low: number, high: number, r: number, tint = STRAP, turns = (high - low) / 0.021) => bit(taper(Array.from({ length: Math.ceil(turns * 9) }, (_, i) => { const t = i / (Math.ceil(turns * 9) - 1), a = t * turns * Math.PI * 2; return [Math.cos(a) * r, mix(low, high, t), Math.sin(a) * r] as Vector3Tuple; }), () => 0.0052, Math.ceil(turns * 18), 6, 2.1), tint, {}, 0.26, SKIN);

/** 骨の大剣：竜のあごの骨を削いだ刃に、歯が残っている。柄は、にぎる所が原点で、刃は +y */
export function blade() {
  const LONG = 1.72, TEETH = Array.from({ length: 9 }, (_, i) => ({ t: 0.115 + i * 0.092 + 0.012 * (dice(i, 3) - 0.5), k: 1.30 - 0.055 * i - 0.30 * (i % 3 === 1 ? 1 : 0) })), wide = (t: number) => (0.128 + 0.070 * Math.sin(t * 2.6) - 0.055 * t ** 5) * Math.sqrt(1 - 0.995 * ramp(0.80, 1, t) ** 2), curve = (t: number) => 0.11 * t * t + 0.05 * ramp(0.8, 1, t), back = (t: number) => curve(t) - 0.92 * wide(t), edge = (t: number) => curve(t) + 0.98 * wide(t) + TEETH.reduce((sum, one) => sum + 0.026 * one.k * Math.exp(-(((t - one.t) / 0.017) ** 2)), 0);
  // 断面：背は厚く、まん中に溝があり、刃へ向かって薄くなる
  const thick = (u: number, t: number) => 0.046 * (1.05 - 0.45 * t) * Math.min(1, Math.sqrt(Math.max(0, 1 + u) * 6)) * (1 - 0.42 * Math.exp(-(((u + 0.30) / 0.17) ** 2)) * (1 - ramp(0.7, 0.95, t))) * mix(1, 0.10, ramp(-0.05, 0.92, u)) * Math.sqrt(Math.max(0, 1 - ramp(0.93, 1, u) ** 2));
  const plate = loft(64, 36, (t, a) => { const u = Math.cos(a * Math.PI * 2), chip = 0.006 * (dice(Math.round(t * 40), Math.round(a * 9)) - 0.5); return [mix(back(t), edge(t), (u + 1) / 2), 0.15 + t * LONG, (Math.sin(a * Math.PI * 2) > 0 ? -1 : 1) * thick(u, t) * (1 + chip * 8 + 0.10 * Math.sin(t * 9 + u * 3))]; });
  const tone = (x: number, y: number) => { const t = clamp((y - 0.15) / LONG), u = clamp((x - back(t)) / Math.max(0.01, edge(t) - back(t))); return new Color('#6f5f4a').lerp(new Color('#e6dcc4'), clamp(0.55 + 0.45 * ramp(0.30, 0.8, u) - 0.62 * Math.exp(-(((u - 0.35) / 0.060) ** 2)) + 0.30 * ramp(0.12, 0, u) - 0.45 * ramp(0.16, 0, t) - 0.35 * Math.exp(-(((u - 0.86) / 0.05) ** 2)))); };
  return fuse([
    bit(plate, tone, {}, 0.40, HORN), ...TEETH.map(({ t, k }) => { const y = 0.15 + t * LONG, x = edge(t); return fang([x - 0.060, y - 0.018, 0], [x + 0.050 * k, y + 0.002, 0], [x + 0.128 * k, y + 0.072 * k, 0], 0.037 * k, '#f3ead4'); }),
    // 刃の根もとを、革でくくってある
    ...[0, 1, 2, 3, 4].map(i => bit(new TorusGeometry(0.118 - i * 0.002, 0.0125, 8, 34), i === 2 ? '#a02d18' : HIDE, { at: [0.004, 0.185 + i * 0.025, 0], turn: [Math.PI / 2 + 0.10 * (i % 2 ? 1 : -1), 0, 0.03 * (i - 2)], size: [1.16, 0.46, 1] }, i === 2 ? 0.1 : 0.26, i === 2 ? CLOTH : SKIN)),
    bit(taper([[0, -0.30, 0.006], [0, -0.06, -0.004], [0, 0.20, 0]], t => 0.0255 + 0.004 * t, 14, 12), '#5a3a22', {}, 0.14, GRAIN.up), wrap(-0.245, 0.140, 0.0275), bit(new SphereGeometry(0.044, 20, 14), BONE, { at: [0, -0.315, 0.006], size: [1, 0.86, 0.92] }, 0.45, HORN), ...[-1, 1].map(s => fang([s * 0.022, -0.330, 0.006], [s * 0.050, -0.362, 0.006], [s * 0.056, -0.396, 0.006], 0.015)), bit(new TorusGeometry(0.029, 0.0065, 8, 22).rotateX(Math.PI / 2), BRASS, { at: [0, -0.272, 0.005] }, 0.6, METAL),
  ]);
}

/** 弓：木をしならせ、両端に、角をかぶせてある */
function bow(): BufferGeometry {
  const way = (s: number): Vector3Tuple[] => [[0, 0, 0.02], [0, s * 0.18, 0.002], [0, s * 0.52, -0.080], [0, s * 0.80, 0.060], [0, s * 0.92, 0.190]];
  return fuse([...[-1, 1].flatMap(s => [bit(taper(way(s), t => 0.026 * (1 - 0.55 * t), 40, 12, 0.72), '#8f5f34', {}, 0.16 + 0.01 * s, GRAIN.up), fang([0, s * 0.80, 0.058], [0, s * 0.90, 0.140], [0, s * 1.00, 0.255], 0.024), ...[0.28, 0.60].map(k => bit(new TorusGeometry(0.0235, 0.0065, 8, 20).rotateX(Math.PI / 2), '#a02d18', { at: [0, s * k, k < 0.5 ? -0.030 : -0.066], turn: [s * (k < 0.5 ? 0.24 : -0.35), 0, 0], size: [1, 1, 0.85] }, 0.1, CLOTH))]), wrap(-0.11, 0.11, 0.0255, HIDE).translate(0, 0, 0.012), bit(new CylinderGeometry(0.0028, 0.0028, 1.80, 6), '#efe6d2', { at: [0, 0, 0.176] }, 0.2)]);
}
/** 大槌：岩の頭を、鉄の輪で締め、骨のとげを打ってある */
function hammer(): BufferGeometry {
  const head = loft(26, 28, (t, a) => { const z = (t - 0.5) * 0.56, r = (0.215 + 0.022 * Math.cos(t * Math.PI * 2)) * Math.min(1, Math.sqrt(Math.sin(Math.PI * t) * 7)) * (t === 0 || t === 1 ? 0.001 : 1), f = 1 + 0.045 * (dice(Math.floor(a * 9), Math.floor(t * 5)) - 0.5); return [Math.cos(a * Math.PI * 2) * r * f, 1.02 + Math.sin(a * Math.PI * 2) * r * f, z]; });
  return fuse([
    bit(head, '#8d8374', {}, 0.22, GRAIN.stone), ...[-0.165, 0, 0.165].map((z, i) => bit(new TorusGeometry(i === 1 ? 0.205 : 0.228, 0.020, 8, 34), '#77706a', { at: [0, 1.02, z], size: [1, 1, 1.5] }, 0.55, METAL)), ...[-1, 1].flatMap(s => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.3, [x, y] = [Math.cos(a), Math.sin(a)]; return fang([x * 0.115, 1.02 + y * 0.115, s * 0.255], [x * 0.128, 1.02 + y * 0.128, s * 0.310], [x * 0.145, 1.02 + y * 0.145, s * 0.350], 0.024); })), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return bit(new SphereGeometry(0.0105, 8, 6), BRASS, { at: [Math.cos(a) * 0.249, 1.02 + Math.sin(a) * 0.249, i % 2 ? 0.165 : -0.165] }, 0.6, METAL); }),
    bit(taper([[0, -0.30, 0], [0, 0.4, 0.004], [0, 1.02, 0]], t => 0.027 + 0.006 * t, 16, 12), '#6f4828', {}, 0.15, GRAIN.up), wrap(-0.26, 0.10, 0.0290, DARK), wrap(0.62, 0.76, 0.0330, HIDE), bit(new SphereGeometry(0.040, 18, 12), BRASS, { at: [0, -0.31, 0] }, 0.6, METAL),
  ]);
}
export const ARMS = { blade, bow, hammer, none: null } as const;

/** 信号弾の銃：太い筒と、木の握り。筒の先は +y */
export const flaregun = () => fuse([
  bit(taper([[0, -0.02, 0], [0, 0.12, 0], [0, 0.27, 0]], t => 0.036 + 0.004 * t, 12, 18), '#6d6660', {}, 0.55, METAL), ...[0.005, 0.10, 0.262].map((y, i) => bit(new TorusGeometry(0.040, i === 2 ? 0.0085 : 0.006, 8, 24).rotateX(Math.PI / 2), BRASS, { at: [0, y, 0] }, 0.62, METAL)), bit(new CylinderGeometry(0.031, 0.031, 0.004, 18), '#0c0908', { at: [0, 0.2705, 0] }, 0.05),
  bit(taper([[0, 0.02, 0.018], [0, -0.03, 0.048], [0, -0.075, 0.098]], t => 0.024 + 0.006 * t, 12, 12, 0.82), '#7a4c28', {}, 0.2, GRAIN.up), bit(new TorusGeometry(0.022, 0.0035, 6, 18, 3.6), '#5c5650', { at: [0, -0.012, -0.004], turn: [0, Math.PI / 2, 0.6] }, 0.5, METAL), fang([0, 0.045, 0.034], [0, 0.030, 0.056], [0, 0.044, 0.078], 0.0075, FANG),
]);
