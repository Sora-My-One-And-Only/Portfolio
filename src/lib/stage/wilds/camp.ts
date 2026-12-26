import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { grid, rock } from '../forge';
import { dice, mix } from '../maths';
import { flames } from './fire';
import { height, STOPS } from './land';
import { stuff } from './look';
import { bit, fuse, solid, taper } from './make';

const [WOOD, DARKWOOD, BONE, ROPE] = ['#7a5534', '#4c321f', '#e6d8b8', '#b89a68'];
/** 綱：2 点の間に、たるませて張る */
export const rope = (a: Vector3Tuple, b: Vector3Tuple, sag: number, r = 0.018, tint = ROPE) => bit(taper([a, [mix(a[0], b[0], 0.3), mix(a[1], b[1], 0.3) - sag * 0.85, mix(a[2], b[2], 0.3)], [mix(a[0], b[0], 0.7), mix(a[1], b[1], 0.7) - sag * 0.85, mix(a[2], b[2], 0.7)], b], () => r, 16, 5), tint);
export const pole = (a: Vector3Tuple, b: Vector3Tuple, r: number, tint = WOOD, r2 = r * 0.72) => bit(taper([a, [mix(a[0], b[0], 0.5) + r * 0.5, mix(a[1], b[1], 0.5), mix(a[2], b[2], 0.5) - r * 0.4], b], t => mix(r, r2, t), 10, 8), (x, y) => new Color(tint).multiplyScalar(0.78 + 0.4 * dice(Math.round(x * 30), Math.round(y * 9))), {}, 0.1);
/** 樽：板のふくらみと、鉄の輪 */
export const barrel = (at: Vector3Tuple, size = 1, turn: Vector3Tuple = [0, 0, 0], tint = '#8a5c33') => { const staves = new CylinderGeometry(0.30, 0.30, 0.86, 20, 8), spot = staves.getAttribute('position'); for (let i = 0; i < spot.count; i++) { const y = spot.getY(i), k = 1 + 0.24 * (1 - (y / 0.43) ** 2); spot.setXYZ(i, spot.getX(i) * k, y, spot.getZ(i) * k); } staves.computeVertexNormals(); const place = { at, turn, size }; return [bit(staves, (x, _y, z) => new Color(tint).multiplyScalar(0.68 + 0.5 * dice(Math.round(Math.atan2(z, x) * 3.4), 5)), place, 0.18), ...[-0.31, -0.12, 0.12, 0.31].map(y => bit(new TorusGeometry(0.30 * (1 + 0.24 * (1 - (y / 0.43) ** 2)) + 0.006, 0.017, 5, 26).rotateX(Math.PI / 2).translate(0, y, 0), '#4c4743', place, 0.55, 0.85))]; };

/** 骨付き肉。焼き色は、doneness（0 生・1 こんがり・2 黒こげ）で変わる */
export function roast() {
  const own = { doneness: { value: 0.6 } }, meat = new SphereGeometry(0.215, 26, 18), spot = meat.getAttribute('position'); for (let i = 0; i < spot.count; i++) { const [x, y, z] = [spot.getX(i), spot.getY(i), spot.getZ(i)], k = 1 + 0.07 * Math.sin(x * 21 + 2 * Math.sin(z * 9)) * Math.cos(y * 12); spot.setXYZ(i, x * 1.32, y * k * 0.94, z * k * 0.94); } meat.computeVertexNormals();
  const flesh = solid(bit(meat, '#ffffff', {}, 0.55), stuff({ dirt: 0.12, uniforms: own, head: 'uniform float doneness;', paint: `
    float w = n3(vSpot * 14.0), band = 0.5 + 0.5 * sin(vSpot.x * 44.0 + w * 3.0); vec3 raw = mix(vec3(0.62, 0.16, 0.14), vec3(0.86, 0.52, 0.42), smoothstep(0.55, 0.8, w)), gold = mix(vec3(0.42, 0.15, 0.035), vec3(0.80, 0.42, 0.10), 0.35 + 0.5 * w + 0.25 * band), coal = vec3(0.022, 0.018, 0.017);
    base = mix(mix(raw, gold, smoothstep(0.1, 0.95, doneness)), coal, smoothstep(1.15, 1.9, doneness + 0.25 * w)); gloss = mix(0.65, 0.2, smoothstep(1.2, 1.9, doneness));` }));
  const bones = solid(fuse([-1, 1].flatMap(s => [bit(new CylinderGeometry(0.040, 0.046, 0.30, 10), BONE, { at: [s * 0.38, 0, 0], turn: [0, 0, Math.PI / 2] }, 0.4), ...[-1, 1].map(k => bit(new SphereGeometry(0.062, 12, 9), '#f2e7cb', { at: [s * 0.54, k * 0.036, 0] }, 0.4))])), stuff({ dirt: 0.15 }));
  const all = new Group(); all.add(flesh, bones); return { all, own };
}

/** 天幕の布：赤い地に、生成りのぎざぎざと、黒い帯 */
const canvas = () => stuff({ side: DoubleSide, dirt: 0.10, sway: 'float loose = smoothstep(0.55, 1.0, uv.y); vec2 g = gust((modelMatrix * vec4(position, 1.0)).xz); p.y += 0.14 * loose * sin(time * 2.1 + position.x * 1.7 + wind.z) * length(g) ; p.z += 0.10 * loose * g.y;', paint: `
  vec2 q = vUv * vec2(9.0, 7.0); float e = fwidth(q.y) + 0.004, zig = abs(fract(q.x) * 2.0 - 1.0), row = floor(q.y), v = fract(q.y); gloss = 0.05; metal = 0.0;
  vec3 red = vec3(0.40, 0.050, 0.026), cream = vec3(0.78, 0.63, 0.40), black = vec3(0.055, 0.035, 0.030); base = red;
  if (mod(row, 3.0) == 1.0) { float d = v - 0.22 - 0.42 * zig; base = mix(red, cream, smoothstep(-e, e, d + 0.10) - smoothstep(-e, e, d - 0.10)); } else if (mod(row, 3.0) == 2.0) { base = mix(red, black, smoothstep(-e, e, 0.24 - abs(v - 0.5))); base = mix(base, cream, 1.0 - smoothstep(0.10, 0.10 + fwidth(q.x) * 2.0, length(vec2((fract(q.x * 1.5) - 0.5) * 0.75, (v - 0.5) * 1.0)))); }
  float back = max(0.0, dot(-n, sunWay)); base *= 0.75 + 0.5 * n3(vec3(vUv * 22.0, 3.0));`, glow: 'c += base * sunTone * max(0.0, dot(-n, sunWay)) * 0.30 * sunlit(at - n * 0.08);' });
export function tent(at: Vector3Tuple, turn: number, wide = 5.2) {
  const all = new Group(), sag = (u: number) => 1 - (2 * u - 1) ** 2, sheet = grid((u, v) => { const k = v < 0.52 ? v / 0.52 : (v - 0.52) / 0.48, [z, y] = v < 0.52 ? [mix(-3.0, 0, k), 2.95 * Math.sin(k * 1.57) ** 0.85] : [mix(0, 2.55, k), 2.95 - 0.62 * k - 0.22 * Math.sin(k * Math.PI)]; return [(u - 0.5) * wide * (1 + 0.12 * (1 - v)), y - 0.30 * sag(u) * (0.35 + 0.65 * Math.sin(v * Math.PI)) + (v > 0.97 ? -0.12 * Math.abs(Math.sin(u * 28)) : 0), z]; }, 46, 40, () => '#ffffff');
  const h = wide / 2, frame = fuse([
    pole([-h - 0.05, -0.2, 0.05], [-h + 0.05, 3.35, 0], 0.085), pole([h + 0.05, -0.2, 0.05], [h - 0.05, 3.35, 0], 0.085), pole([-h - 0.35, 2.92, 0], [h + 0.35, 2.92, 0], 0.075, WOOD, 0.075), pole([-h, -0.2, 2.75], [-h + 0.1, 2.65, 2.52], 0.062), pole([h, -0.2, 2.75], [h - 0.1, 2.65, 2.52], 0.062),
    ...[-1, 1].flatMap(s => [rope([s * (h - 0.05), 2.5, 2.5], [s * (h + 1.3), 0, 3.7], 0.03), bit(new ConeGeometry(0.10, 0.62, 5), BONE, { at: [s * (h - 0.05), 3.62, 0], turn: [0, 0, s * -0.35] }, 0.4), bit(new ConeGeometry(0.08, 0.5, 5), BONE, { at: [s * (h + 0.14), 3.42, 0], turn: [0, 0, s * -1.0] }, 0.4), ...[0, 1, 2, 3].map(i => bit(new TorusGeometry(0.095, 0.020, 5, 12).rotateX(Math.PI / 2), ROPE, { at: [s * (h - 0.02), 2.80 + i * 0.045, 0.01] }))]),
    // 寝床・木箱・つるした干し草と、角灯
    bit(new BoxGeometry(2.0, 0.24, 0.95), '#6c4a2e', { at: [-0.9, 0.12, -0.9] }), bit(new SphereGeometry(0.5, 18, 10), '#c9a873', { at: [-0.9, 0.24, -0.9], size: [1.95, 0.36, 0.95] }), bit(new BoxGeometry(0.85, 0.5, 0.55, 2, 2, 2), (_, y) => new Color('#7c5330').multiplyScalar(0.7 + 0.5 * dice(Math.round(y * 8), 2)), { at: [1.35, 0.25, -0.8], turn: [0, 0.3, 0] }, 0.2), ...[-1, 1].map(s => bit(new BoxGeometry(0.06, 0.54, 0.58), '#4c4743', { at: [1.35 + s * 0.27, 0.25, -0.8 - s * 0.08], turn: [0, 0.3, 0] }, 0.5, 0.8)),
    ...[-1.7, -1.1, 0.2, 0.75].flatMap((x, i) => [bit(new CylinderGeometry(0.006, 0.006, 0.34, 4), ROPE, { at: [x, 2.66, 0.1] }), ...(i % 2 ? [bit(new ConeGeometry(0.10, 0.42, 7), i > 2 ? '#7d8a4a' : '#a8803f', { at: [x, 2.30, 0.1], turn: [Math.PI, 0, 0] })] : [0, 1, 2].map(k => bit(new SphereGeometry(0.075, 9, 7), k % 2 ? '#c9a873' : '#9a5a34', { at: [x, 2.46 - k * 0.14, 0.1], size: [1, 0.9, 1] })))]),
  ]);
  const cloth = solid(sheet, canvas()); all.add(cloth, solid(frame, stuff())); all.position.set(...at); all.rotation.y = turn; return all;
}

/** キャンプ：天幕と焚き火。火の上で、骨付き肉が回っている */
export function camp() {
  const [x, z, y] = STOPS.camp, all = new Group(), fireAt = new Vector3(x + 0.55, height(x + 0.55, z + 0.4), z + 0.4), low = (a: number, b: number) => height(x + a, z + b) - y, meat = roast(), blaze = flames(0.62, 1.15), handle = new Group();
  const [fx, fz] = [0.55, 0.4], stones = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283; return bit(rock(i + 5, 1, 0.7), '#7c7064', { at: [fx + Math.cos(a) * 0.52, low(fx, fz) + 0.04, fz + Math.sin(a) * 0.46], size: 0.12 + 0.05 * dice(i, 1), turn: [i, i * 2, 0] }); });
  const logs = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283 + 0.4; return pole([fx + Math.cos(a) * 0.40, low(fx, fz) + 0.05, fz + Math.sin(a) * 0.36], [fx - Math.cos(a) * 0.05, low(fx, fz) + 0.30, fz - Math.sin(a) * 0.05], 0.055, DARKWOOD, 0.045); });
  const forks = [-1, 1].flatMap(s => [pole([fx + s * 0.80, low(fx, fz) - 0.1, fz], [fx + s * 0.76, low(fx, fz) + 1.18, fz], 0.045, BONE, 0.036), pole([fx + s * 0.76, low(fx, fz) + 1.10, fz], [fx + s * 0.76, low(fx, fz) + 1.32, fz + 0.13], 0.030, BONE), pole([fx + s * 0.76, low(fx, fz) + 1.10, fz], [fx + s * 0.76, low(fx, fz) + 1.32, fz - 0.13], 0.030, BONE)]);
  const seat = [bit(new CylinderGeometry(0.33, 0.36, 0.34, 16), DARKWOOD, { at: [2.05, low(2.05, 0.5) + 0.16, 0.5] }), bit(new CylinderGeometry(0.325, 0.325, 0.02, 20), '#c79a62', { at: [2.05, low(2.05, 0.5) + 0.335, 0.5] })];
  all.add(tent([-1.15, low(-1.1, -3), -3.1], 0.20), solid(fuse([...stones, ...logs, ...forks, ...seat, ...barrel([-2.15, low(-2.1, 1.2) + 0.42, 1.2]), ...barrel([-2.95, low(-2.9, 0.6) + 0.40, 0.5], 0.95), ...barrel([-1.55, low(-1.5, 1.9) + 0.24, 2.0], 0.72, [0, 0.5, Math.PI / 2]), bit(new CylinderGeometry(0.022, 0.022, 1.9, 7), '#5c5049', { at: [fx, low(fx, fz) + 1.20, fz], turn: [0, 0, Math.PI / 2] }, 0.5, 0.7)]), stuff()));
  handle.position.set(fx, low(fx, fz) + 1.20, fz); handle.add(meat.all); all.add(handle, blaze.all); all.position.set(x, y, z);
  return { all, meat, handle, blaze, fireAt, /** 猟師のすわる切り株 */ seat: new Vector3(x + 2.05, y + low(2.05, 0.5) + 0.345, z + 0.5), /** 肉の場所 */ food: new Vector3(x + fx, y + low(fx, fz) + 1.20, z + fz), low };
}
