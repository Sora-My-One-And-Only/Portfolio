import { Color, CylinderGeometry, Euler, Group, Quaternion, RingGeometry, type ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { clamp, dice, fbm, mix, ramp } from '../maths';
import type { Dress } from '../skins';
import { KIND } from '../weave';
import { GRAIN } from './clad';
import { stuff } from './look';
import { band, bit, fuse, lathe, loft, solid, taper } from './make';

/** 道具の色：木・こげ茶の木・骨・綱・鉄 */
export const [WOOD, DARKWOOD, BONE, ROPE, IRON] = ['#9a6b3e', '#6a452a', '#dccaa0', '#c0a270', '#6a635c'];
const METAL = 0.9 + KIND.steel, Y = new Vector3(0, 1, 0), far = (a: Vector3Tuple, b: Vector3Tuple) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
/** +y を向いた形を、a から b の向きへ起こす角度 */
export const lean = (a: Vector3Tuple, b: Vector3Tuple): Vector3Tuple => { const one = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(Y, new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())); return [one.x, one.y, one.z]; };

/** 綱：2 本をよって、2 点の間に、たるませて張る */
export function rope(a: Vector3Tuple, b: Vector3Tuple, sag: number, r = 0.018, tint = ROPE) {
  const long = far(a, b), many = Math.max(8, Math.round(long / 0.024)), way = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), p = new Vector3().crossVectors(way, Math.abs(way.y) > 0.9 ? new Vector3(1, 0, 0) : Y).normalize(), q = new Vector3().crossVectors(way, p);
  return [0, Math.PI].map(turn => bit(taper(Array.from({ length: many + 1 }, (_, i) => { const t = i / many, k = t * long / (r * 7.5) * Math.PI * 2 + turn, [c, s] = [Math.cos(k) * r * 0.52, Math.sin(k) * r * 0.52]; return [mix(a[0], b[0], t) + p.x * c + q.x * s, mix(a[1], b[1], t) + p.y * c + q.y * s - sag * 4 * t * (1 - t), mix(a[2], b[2], t) + p.z * c + q.z * s] as Vector3Tuple; }), () => r * 0.62, many * 2, 6), tint, {}, 0.08, KIND.canvas));
}
/** 綱を、柱に巻き付ける */
export const lash = (at: Vector3Tuple, r: number, many: number, thick = 0.016, turn: Vector3Tuple = [0, 0, 0]) => Array.from({ length: many }, (_, i) => bit(new TorusGeometry(r, thick, 7, 26).rotateX(Math.PI / 2 + 0.05 * (i % 2 ? 1 : -1)).translate(0, (i - (many - 1) / 2) * thick * 1.85, 0), i % 2 ? ROPE : '#ac8d5e', { at, turn }, 0.08, KIND.canvas));
/** 丸太の柱。わずかに曲がり、節で太る。木目は、いちばん長い軸に沿わせる */
export function pole(a: Vector3Tuple, b: Vector3Tuple, r: number, tint = WOOD, r2 = r * 0.72, skin?: number) {
  const seed = dice(Math.round(a[0] * 31 + a[2] * 17), Math.round(b[1] * 23 + b[0] * 7)), d = [0, 1, 2].map(i => Math.abs(b[i] - a[i])), grain = skin ?? (d[1] >= d[0] && d[1] >= d[2] ? GRAIN.up : d[0] >= d[2] ? GRAIN.across : GRAIN.deep), bend = (t: number, k: number) => r * 0.45 * Math.sin(t * Math.PI) * Math.sin(seed * 40 + k), at = (t: number): Vector3Tuple => [mix(a[0], b[0], t) + bend(t, 0), mix(a[1], b[1], t), mix(a[2], b[2], t) + bend(t, 2)];
  return bit(taper([0, 0.25, 0.5, 0.75, 1].map(at), t => mix(r, r2, t) * (1 + 0.045 * Math.sin(t * 15 + seed * 30) + 0.030 * Math.sin(t * 37 + seed * 50)), 26, 14), new Color(tint).multiplyScalar(0.86 + 0.28 * seed).getStyle(), {}, 0.10 + 0.05 * seed, grain);
}
/** 丸太の切り口。年輪が見える */
export const cut = (at: Vector3Tuple, turn: Vector3Tuple, r: number, tint = '#d0a366') => bit(new RingGeometry(0.001, r, 30, 16).rotateX(-Math.PI / 2), (x, _y, z) => { const d = Math.hypot(x * 1.03 + 0.05 * r, z) / r; return new Color(tint).multiplyScalar(0.74 + 0.20 * Math.sin(d * 34 + 1.2 * Math.sin(Math.atan2(z, x) * 3)) + 0.16 * (1 - d)); }, { at, turn }, 0.12);
/** 皮の付いた丸太。両端は、切り口 */
export const log = (a: Vector3Tuple, b: Vector3Tuple, r: number, tint = '#a08468', r2 = r * 0.9) => { const turn = lean(a, b), other = lean(b, a); return [pole(a, b, r, tint, r2, GRAIN.bark), cut(b, turn, r2 * 0.98), cut(a, other, r * 0.98)]; };
/** 切り株の腰かけ。at は、座る面の真ん中 */
export const stump = ([x, y, z]: Vector3Tuple, r: number, high: number) => [bit(loft(10, 30, (t, a) => { const k = r * (1 + 0.16 * (1 - t) ** 3 * (1 + 0.6 * Math.sin(a * Math.PI * 10)) + 0.035 * Math.sin(a * Math.PI * 14 + t * 3)) * (t > 0.95 ? 0.97 : 1); return [x + Math.cos(a * Math.PI * 2) * k, y - high + high * t, z - Math.sin(a * Math.PI * 2) * k]; }), '#9a7c60', {}, 0.10 + 0.04 * dice(Math.round(x * 9), 2), GRAIN.bark), cut([x, y + 0.001, z], [0, x * 3, 0], r * 0.985)];
/** 割れた石。球を、いくつもの平らな面で切り落とす */
export const stone = (seed: number, place: { at: Vector3Tuple; size: number | Vector3Tuple; turn: Vector3Tuple }, tint = '#8f8577') => { const cuts = Array.from({ length: 11 }, (_, i) => new Vector3(dice(seed, i, 1) - 0.5, dice(seed, i, 2) - 0.5, dice(seed, i, 3) - 0.5).normalize()), v = new Vector3(); return bit(loft(18, 26, (t, a) => { const s = Math.sin(t * Math.PI); v.set(Math.cos(a * Math.PI * 2) * s, -Math.cos(t * Math.PI), -Math.sin(a * Math.PI * 2) * s); let k = 1; cuts.forEach((n, i) => { const h = (0.66 + 0.22 * dice(seed, i, 4)) / Math.max(0.01, v.dot(n)); k = Math.min(k, h > k + 0.12 ? k : mix(k, h, ramp(0.12, -0.12, h - k))); }); return [v.x * k, v.y * k * 0.78, v.z * k]; }), tint, place, 0.14 + 0.05 * dice(seed, 9), GRAIN.stone); };

/** 樽：1 枚ずつの側板と、鋲を打った鉄の輪。横に寝かせた樽は、木目の向きも変える */
export function barrel(at: Vector3Tuple, size = 1, turn: Vector3Tuple = [0, 0, 0], tint = '#9a6a3c') {
  const [many, tall] = [15, 0.43], out = (y: number) => 0.30 * (1 + 0.24 * (1 - (y / tall) ** 2)), place = { at, turn, size }, grain = Math.abs(turn[2]) > 0.8 ? GRAIN.across : GRAIN.up, ys = [-0.42, -0.30, -0.15, 0, 0.15, 0.30, 0.42], around = Math.PI * 2 / many;
  const stave = (i: number): [number, number][] => { const push = 0.004 * (dice(i, 3) - 0.5); return [[out(tall) - 0.034, -0.36], [out(tall) - 0.032, -tall], [out(tall) - 0.005 + push, -tall], ...ys.map(y => [out(y) + push, y] as [number, number]), [out(tall) - 0.005 + push, tall], [out(tall) - 0.032, tall], [out(tall) - 0.034, 0.36]]; };
  return [
    ...Array.from({ length: many }, (_, i) => bit(lathe(stave(i), 3, i * around + 0.010, around - 0.020), new Color(tint).multiplyScalar(0.74 + 0.50 * dice(i, 7)).getStyle(), place, 0.14 + 0.006 * i, grain)), bit(lathe([[0.001, -0.392], [0.27, -0.392], [out(0) - 0.014, 0], [0.27, 0.392], [0.001, 0.392]], 24), '#1c120b', place, 0.05),
    ...[-0.17, -0.057, 0.057, 0.17].map((x, i) => { const w = 0.108, long = Math.sqrt(Math.max(0, 0.272 ** 2 - (Math.abs(x) - 0.02) ** 2)) * 2; return bit(new CylinderGeometry(0.5, 0.5, 1, 4).rotateY(Math.PI / 4).scale(w * 1.414, 0.012, long * 1.414).translate(x, 0.397, 0), new Color(tint).multiplyScalar(0.70 + 0.4 * dice(i, 5)).getStyle(), place, 0.15 + 0.007 * i, grain === GRAIN.up ? GRAIN.deep : GRAIN.up); }),
    ...[-0.345, -0.165, 0.165, 0.345].flatMap((y, i) => [bit(band(out(y) + 0.002, 0.046, 0.007, 40).translate(0, y, 0), '#6d655d', place, 0.50, METAL), bit(new SphereGeometry(0.009, 8, 6).translate(Math.sin(i * 1.3) * (out(y) + 0.009), y, Math.cos(i * 1.3) * (out(y) + 0.009)), '#8d857c', place, 0.6, METAL)]),
  ];
}
/** 木のジョッキ。泡がこぼれている */
export const mug = ([x, y, z]: Vector3Tuple, turn: number) => { const place = { at: [x, y, z] as Vector3Tuple, turn: [0, turn, 0] as Vector3Tuple }; return [
  ...Array.from({ length: 10 }, (_, i) => bit(lathe([[0.050, 0], [0.0575, 0.002], [0.0605, 0.075], [0.0625, 0.150], [0.0535, 0.150]], 2, i * 0.6283 + 0.02, 0.6283 - 0.04), new Color('#a06f40').multiplyScalar(0.76 + 0.44 * dice(i, 4)).getStyle(), place, 0.14 + 0.008 * i, GRAIN.up)), bit(lathe([[0.001, 0.004], [0.054, 0.004], [0.056, 0.130], [0.001, 0.130]], 20), '#2a190e', place, 0.1),
  ...[0.024, 0.122].map(k => bit(band(0.0600, 0.013, 0.0035, 28).translate(0, k, 0), '#8a7f72', place, 0.55, METAL)), bit(taper([[0.058, 0.128, 0], [0.098, 0.122, 0], [0.108, 0.075, 0], [0.092, 0.034, 0], [0.056, 0.030, 0]], () => 0.0092, 20, 9), '#7a4f2c', place, 0.16, GRAIN.up),
  ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 0.012 * i ** 0.62; return bit(new SphereGeometry(0.026 - 0.0008 * i, 12, 9), '#fff4da', { at: [x + Math.cos(a) * r, y + 0.158 - 0.0007 * i, z + Math.sin(a) * r] }, 0.25); }), bit(new SphereGeometry(0.018, 10, 8), '#fff4da', { at: [x - 0.060, y + 0.142, z + 0.012], size: [0.7, 1.5, 0.9] }, 0.25),
]; };

/** 骨付き肉。焼き色は、doneness（0 生・1 こんがり・2 黒こげ）で変わる */
export function roast(meat: Dress, goods: ShaderMaterial) {
  const own = { doneness: { value: 0.6 } }, skin = { meatArt: { value: meat.art }, meatNor: { value: meat.nor }, meatOrm: { value: meat.orm } };
  // 真ん中がふくらみ、両端で、骨のまわりへ、めくれるように縮む
  const shape = loft(48, 40, (t, a) => { const u = t * 2 - 1, [c, s] = [Math.cos(a * Math.PI * 2), Math.sin(a * Math.PI * 2)], full = Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.55, r = mix(0.040, 0.205, full) * (1 + 0.10 * (fbm(c * 0.9 + 4 + t * 2.2, s * 0.9 + 7, 3, 5) - 0.5) + 0.028 * Math.sin(t * 15 + s * 2) * full - 0.10 * (u - 0.1) * full) + 0.020 * Math.exp(-(((Math.abs(u) - 0.955) / 0.035) ** 2)); return [u * 0.300 + 0.012 * s * full, c * r, s * r * 0.94]; });
  const flesh = solid(bit(shape, '#ffffff', {}, 0.5), stuff({ dirt: 0.06, uniforms: { ...own, ...skin }, head: 'uniform float doneness; uniform sampler2D meatArt, meatNor, meatOrm;', paint: `
    vec3 rest = normalize(vRest), w3 = pow(abs(rest), vec3(5.0)), q = vSpot * 2.6 + 0.2; w3 /= w3.x + w3.y + w3.z; vec3 a = tri(meatArt, q, w3) * ${(meat.gain).toFixed(3)}; float l = dot(a, vec3(0.30, 0.55, 0.15)) / 0.20, fat = smoothstep(0.95, 1.5, l), end = smoothstep(0.20, 0.30, abs(vSpot.x)); n = normalize(n + bumped(meatNor, q, rest, w3, 1.0) - rest);
    vec3 raw = mix(vec3(0.44, 0.075, 0.075), vec3(0.78, 0.52, 0.42), 0.12 + 0.75 * fat) * (0.7 + 0.35 * l), gold = mix(mix(vec3(0.105, 0.036, 0.012), vec3(0.43, 0.205, 0.070), smoothstep(0.35, 1.35, l)), a * 0.62, 0.22) * mix(vec3(1.0), vec3(0.50, 0.42, 0.38), end * 0.85), coal = vec3(0.020, 0.016, 0.015) * (0.5 + 0.7 * l) + vec3(0.10, 0.030, 0.008) * smoothstep(1.3, 1.9, l);
    base = mix(mix(raw, gold, smoothstep(0.1, 0.85, doneness)), coal, smoothstep(1.15, 1.9, doneness + 0.18 * (l - 1.0))); gloss = mix(clamp(1.05 - tri(meatOrm, q, w3).g, 0.2, 0.85), 0.16, smoothstep(1.2, 1.9, doneness));` }));
  const knob = (s: number) => [bit(taper([[s * 0.24, 0, 0], [s * 0.36, 0.004, 0], [s * 0.47, 0, 0], [s * 0.53, 0, 0]], t => 0.036 + 0.012 * ramp(0.7, 1, t) + 0.006 * ramp(0.3, 0, t), 16, 16), BONE, {}, 0.40, KIND.bone), ...[-1, 1].map(k => bit(new SphereGeometry(0.052, 20, 14), '#e8d9b6', { at: [s * 0.545, k * 0.034, 0.004 * k], size: [0.95, 1, 1.02] }, 0.42, KIND.bone))];
  const bones = solid(fuse([-1, 1].flatMap(knob)), goods), all = new Group(); all.add(flesh, bones); return { all, own };
}
/** 赤く光る炭 */
export const ember = (at: Vector3Tuple, size: number, seed: number) => stone(seed, { at, size: [size, size * 0.7, size], turn: [seed, seed * 2, 0] }, clamp(dice(seed, 1)) > 0.5 ? '#3a2a22' : '#241a16');
