import { ConeGeometry, DoubleSide, Group, type ShaderMaterial, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { grid } from '../forge';
import { dice, mix } from '../maths';
import type { Dress } from '../skins';
import { KIND, type Wear } from '../weave';
import { GRAIN } from './clad';
import { flames } from './fire';
import { height, STOPS } from './land';
import { stuff } from './look';
import { bit, fuse, slab, solid } from './make';
import { fang } from './outfit';
import { barrel, BONE, ember, IRON, lash, log, pole, roast, rope, stone, stump, WOOD } from './woodwork';

/** 天幕の布：赤い地に、生成りのぎざぎざと、黒い帯 */
const canvas = (wear: Wear) => stuff({ side: DoubleSide, dirt: 0.10, wear, sheet: ['vec3(vUv * vec2(1.85, 2.3), 0.0)', KIND.wool], crumple: '1.0', sway: 'float loose = smoothstep(0.55, 1.0, uv.y); vec2 g = gust((modelMatrix * vec4(position, 1.0)).xz); p.y += 0.14 * loose * sin(time * 2.1 + position.x * 1.7 + wind.z) * length(g) ; p.z += 0.10 * loose * g.y;', paint: `
  vec2 q = vUv * vec2(9.0, 7.0); float e = fwidth(q.y) + 0.004, zig = abs(fract(q.x) * 2.0 - 1.0), row = floor(q.y), v = fract(q.y); gloss = 0.05; metal = 0.0;
  vec3 red = vec3(0.40, 0.050, 0.026), cream = vec3(0.78, 0.63, 0.40), black = vec3(0.055, 0.035, 0.030); base = red;
  if (mod(row, 3.0) == 1.0) { float d = v - 0.22 - 0.42 * zig; base = mix(red, cream, smoothstep(-e, e, d + 0.10) - smoothstep(-e, e, d - 0.10)); } else if (mod(row, 3.0) == 2.0) { base = mix(red, black, smoothstep(-e, e, 0.24 - abs(v - 0.5))); base = mix(base, cream, 1.0 - smoothstep(0.10, 0.10 + fwidth(q.x) * 2.0, length(vec2((fract(q.x * 1.5) - 0.5) * 0.75, (v - 0.5) * 1.0)))); }
  float back = max(0.0, dot(-n, sunWay)); base *= 0.75 + 0.5 * n3(vec3(vUv * 22.0, 3.0));`, glow: 'c += base * sunTone * max(0.0, dot(-n, sunWay)) * 0.30 * sunlit(at - n * 0.08);' });
/** 天幕：布を、丸太の枠に、綱でくくり付けてある。中に、寝床と木箱 */
export function tent(goods: ShaderMaterial, wear: Wear, at: Vector3Tuple, turn: number, wide = 5.2) {
  const all = new Group(), sag = (u: number) => 1 - (2 * u - 1) ** 2, sheet = grid((u, v) => { const k = v < 0.52 ? v / 0.52 : (v - 0.52) / 0.48, [z, y] = v < 0.52 ? [mix(-3.0, 0, k), 2.95 * Math.sin(k * 1.57) ** 0.85] : [mix(0, 2.55, k), 2.95 - 0.62 * k - 0.22 * Math.sin(k * Math.PI)]; return [(u - 0.5) * wide * (1 + 0.12 * (1 - v)), y - 0.30 * sag(u) * (0.35 + 0.65 * Math.sin(v * Math.PI)) + (v > 0.97 ? -0.12 * Math.abs(Math.sin(u * 28)) : 0), z]; }, 46, 40, () => '#ffffff');
  const h = wide / 2, crate: Vector3Tuple = [1.35, 0.25, -0.8], tusk = (x: number, y: number, s: number, k: number) => fang([x, y, 0], [x + s * 0.16 * k, y + 0.32 * k, 0.02], [x + s * 0.12 * k, y + 0.74 * k, 0.10], 0.105 * k, BONE), frame = fuse([
    pole([-h - 0.05, -0.2, 0.05], [-h + 0.05, 3.35, 0], 0.092), pole([h + 0.05, -0.2, 0.05], [h - 0.05, 3.35, 0], 0.092), pole([-h - 0.35, 2.92, 0], [h + 0.35, 2.92, 0], 0.078, WOOD, 0.078), pole([-h, -0.2, 2.75], [-h + 0.1, 2.65, 2.52], 0.066), pole([h, -0.2, 2.75], [h - 0.1, 2.65, 2.52], 0.066), pole([-h - 0.1, 2.55, 2.50], [h + 0.1, 2.55, 2.50], 0.050, WOOD, 0.050),
    ...[-1, 1].flatMap(s => [...rope([s * (h - 0.05), 2.5, 2.5], [s * (h + 1.3), 0, 3.7], 0.03, 0.020), tusk(s * (h - 0.05), 3.34, s, 1), fang([s * (h + 0.30), 2.92, 0], [s * (h + 0.56), 3.00, 0], [s * (h + 0.74), 3.26, 0.06], 0.082, BONE), ...lash([s * (h - 0.03), 2.92, 0.01], 0.108, 6, 0.018), ...lash([s * (h - 0.09), 2.56, 2.51], 0.080, 4, 0.015)]),
    // 寝床・木箱・つるした干し草と、香草
    bit(slab(2.05, 0.20, 1.00, 0.05), '#7c5735', { at: [-0.9, 0.10, -0.9] }, 0.12, GRAIN.across), bit(slab(1.95, 0.17, 0.92, 0.08), '#c9a873', { at: [-0.9, 0.27, -0.9] }, 0.1, KIND.wool), bit(slab(1.15, 0.10, 0.96, 0.045), '#9a2f1c', { at: [-0.55, 0.36, -0.9], turn: [0, 0.02, 0] }, 0.1, KIND.wool), bit(slab(0.42, 0.15, 0.66, 0.07), '#e0cfa6', { at: [-1.62, 0.40, -0.9], turn: [0, 0, 0.12] }, 0.1, KIND.wool),
    ...[0, 1, 2].map(i => bit(slab(0.84, 0.155, 0.56, 0.014), ['#8f6238', '#a2723f', '#83592f'][i], { at: [crate[0], 0.085 + i * 0.165, crate[2]], turn: [0, 0.3, 0] }, 0.12 + i * 0.013, GRAIN.across)), ...[-1, 1].map(s => bit(slab(0.055, 0.52, 0.585, 0.008), IRON, { at: [crate[0] + s * 0.27, crate[1], crate[2] - s * 0.08], turn: [0, 0.3, 0] }, 0.5, 0.9 + KIND.steel)),
    ...[-1.7, -1.1, 0.2, 0.75].flatMap((x, i) => [...rope([x, 2.86, 0.1], [x, 2.44, 0.1], 0, 0.007), ...(i % 2 ? Array.from({ length: 11 }, (_, k) => bit(new ConeGeometry(0.012, 0.44, 5), i > 2 ? (k % 2 ? '#7d8a4a' : '#5f7038') : k % 2 ? '#b98f48' : '#97712f', { at: [x + 0.045 * Math.cos(k * 2.4), 2.25 + 0.03 * dice(k, i), 0.1 + 0.045 * Math.sin(k * 2.4)], turn: [Math.PI + 0.16 * Math.sin(k * 2.4), 0, 0.16 * Math.cos(k * 2.4)] })) : [0, 1, 2].map(k => bit(new SphereGeometry(0.075, 16, 12), k % 2 ? '#d3b27a' : '#9a5a34', { at: [x, 2.40 - k * 0.135, 0.1], size: [1, 0.86, 1] }, 0.3)))]),
  ]);
  const cloth = solid(sheet, canvas(wear)); all.add(cloth, solid(frame, goods)); all.position.set(...at); all.rotation.y = turn; return all;
}

/** キャンプ：天幕と焚き火。火の上で、骨付き肉が回っている */
export function camp(goods: ShaderMaterial, wear: Wear, joint: Dress) {
  const [x, z, y] = STOPS.camp, all = new Group(), fireAt = new Vector3(x + 0.55, height(x + 0.55, z + 0.4), z + 0.4), low = (a: number, b: number) => height(x + a, z + b) - y, meat = roast(joint, goods), blaze = flames(0.62, 1.15), handle = new Group();
  const [fx, fz] = [0.55, 0.4], floor = low(fx, fz), stones = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2 + 0.2 * dice(i, 4); return stone(i + 5, { at: [fx + Math.cos(a) * 0.54, floor + 0.045, fz + Math.sin(a) * 0.48], size: [0.14 + 0.05 * dice(i, 1), 0.12 + 0.03 * dice(i, 2), 0.13 + 0.04 * dice(i, 3)], turn: [0.3 * dice(i, 6), a, 0.2] }, i % 3 ? '#8f8577' : '#776d62'); });
  const logs = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2 + 0.4; return log([fx + Math.cos(a) * 0.44, floor + 0.05, fz + Math.sin(a) * 0.38], [fx - Math.cos(a) * 0.05, floor + 0.32, fz - Math.sin(a) * 0.05], 0.056, '#5f4c3c', 0.046); }).flat(), coals = Array.from({ length: 9 }, (_, i) => ember([fx + 0.22 * Math.cos(i * 2.4) * Math.sqrt(i / 9), floor + 0.03, fz + 0.20 * Math.sin(i * 2.4) * Math.sqrt(i / 9)], 0.055 + 0.02 * dice(i, 8), i + 40));
  // 肉をのせる、二股の骨と、鉄の串
  const forks = [-1, 1].flatMap(s => { const a = fx + s * 0.79; return [pole([a, floor - 0.1, fz], [a - s * 0.03, floor + 1.14, fz], 0.044, BONE, 0.034, KIND.bone), ...[-1, 1].map(k => fang([a - s * 0.03, floor + 1.10, fz], [a - s * 0.02, floor + 1.22, fz + k * 0.075], [a - s * 0.01, floor + 1.36, fz + k * 0.095], 0.032, BONE)), ...lash([a - s * 0.03, floor + 1.09, fz], 0.040, 4, 0.009)]; });
  all.add(tent(goods, wear, [-1.15, low(-1.1, -3), -3.1], 0.20), solid(fuse([...stones, ...logs, ...coals, ...forks, ...stump([2.05, low(2.05, 0.5) + 0.345, 0.5], 0.33, 0.36), ...barrel([-2.15, low(-2.1, 1.2) + 0.42, 1.2]), ...barrel([-2.95, low(-2.9, 0.6) + 0.40, 0.5], 0.95, [0, 0.7, 0]), ...barrel([-1.55, low(-1.5, 1.9) + 0.24, 2.0], 0.72, [0, 0.5, Math.PI / 2]), pole([fx - 0.95, floor + 1.20, fz], [fx + 0.95, floor + 1.20, fz], 0.0205, IRON, 0.0205, 0.9 + KIND.steel)]), goods));
  handle.position.set(fx, floor + 1.20, fz); handle.add(meat.all); all.add(handle, blaze.all); all.position.set(x, y, z);
  return { all, meat, handle, blaze, fireAt, /** 猟師のすわる切り株 */ seat: new Vector3(x + 2.05, y + low(2.05, 0.5) + 0.345, z + 0.5), /** 肉の場所 */ food: new Vector3(x + fx, y + floor + 1.20, z + fz), low };
}
