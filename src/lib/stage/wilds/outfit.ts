import { type BufferGeometry, CapsuleGeometry, Color, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { mix, ramp } from '../maths';
import { tailor } from '../tailor';
import { KIND } from '../weave';
import { band, bit, lathe, leaf, slab, sole, taper } from './make';

/** 猟師の身につけるものの色。獣の骨と、なめした革と、真鍮 */
export const [BONE, FANG, HIDE, DARK, STRAP, BRASS] = ['#d9c7a0', '#efe3c6', '#7c4a29', '#3b2416', '#94602f', '#c39545'];
export const [SKIN, CLOTH, HORN, METAL] = [KIND.leather, KIND.canvas, KIND.bone, 0.9 + KIND.steel];
type Row = [[number, number], [number, number]];
/** 帯を締める、角の丸い金具 */
const buckle = (at: Vector3Tuple, turn: Vector3Tuple, size = 1) => [bit(slab(0.050 * size, 0.040 * size, 0.012 * size), BRASS, { at, turn }, 0.60, METAL), bit(slab(0.032 * size, 0.022 * size, 0.0135 * size), DARK, { at, turn }, 0.25, SKIN), bit(slab(0.006 * size, 0.034 * size, 0.0165 * size), BRASS, { at, turn }, 0.60, METAL)];
/** 牙・とげ。根もとが太く、少し反る。点は、根もと・途中・先 */
export const fang = (from: Vector3Tuple, over: Vector3Tuple, to: Vector3Tuple, r: number, tint = FANG) => bit(taper([from, over, to], t => r * (1 - t) ** 0.75 + 0.0012, 12, 10, 0.82), tint, {}, 0.52, HORN);

/** 革の胴着。前を革ひもで締める。縫い目は、材料の側で描く */
export const jerkin = () => bit(lathe([[0.168, 0.092], [0.188, 0.075], [0.2030, 0.078], [0.2065, 0.092], [0.2050, 0.130], [0.2000, 0.175], [0.1870, 0.225], [0.1690, 0.280], [0.1510, 0.322], [0.1370, 0.348], [0.122, 0.356]], 52).scale(1, 1, 0.94), HIDE, {}, 0.26, SKIN);
/** 胴着の縫い目：前の合わせ・脇・裾。SEAM の seam と sew を使う */
export const STITCH = `if (kind == 1) { float a = abs(atan(vSpot.x, -vSpot.z)); vec2 k = vSpot.z < 0.0 ? seam(vSpot.x * 0.8, vSpot.y) : vec2(0.0); k = max(k, seam(abs(vSpot.x * 0.30 + vSpot.z * 0.95) * 0.9, vSpot.y) * step(0.8, a)); k = max(k, seam(vSpot.y - 0.106, a * 0.2)); sew(base, gloss, k, vec3(0.62, 0.44, 0.25)); base *= 0.80 + 0.45 * smoothstep(0.10, 0.34, vSpot.y); }`;

/** 腰から下げる、4 枚の布。裾の模様は、材料の側で描く。真ん中が長く、ゆるく波打つ */
export const apron = (tint: string) => [0, 1, 2, 3].map(i => { const mid = i * Math.PI / 2, half = i % 2 ? 0.52 : 0.60; return bit(leaf((u, v) => { const a = mid + (0.5 - u) * 2 * half * mix(1, 0.86, v), r = 0.203 + 0.052 * v ** 0.8 + 0.006 * Math.sin(u * 11 + i) * v; return [Math.sin(a) * r, 0.122 - (0.135 + 0.030 * Math.sin(u * Math.PI)) * v, Math.cos(a) * r * 0.95]; }, 14, 12, 0.009), tint, {}, 0.10, CLOTH); });
/** 前掛けの裾：生成りの帯と、ぎざぎざ */
export const HEM = `{ float a = atan(vSpot.x, -vSpot.z), zig = abs(fract(a * 3.5) * 2.0 - 1.0), e = fwidth(vSpot.y) + 0.0008, y = vSpot.y - 0.004 + 0.016 * sin(a * 2.0 + 1.5708) * sin(a * 2.0 + 1.5708); vec3 cream = vec3(0.76, 0.62, 0.40); base = mix(base, cream, smoothstep(e, -e, y - 0.018 - 0.022 * zig)); base = mix(base, vec3(0.10, 0.045, 0.030), smoothstep(e, -e, abs(y - 0.008) - 0.0035)); base = mix(base, cream, smoothstep(e, -e, abs(y - 0.058) - 0.0026)); }`;

/** 胴まわりの革と金具：腰の帯・斜めの帯・革ひも・小袋・薬びん・骨の肩当て。vest は、胴着の形 */
export function rig(vest: BufferGeometry) {
  const [front, rear] = [tailor(vest), tailor(vest, true)], strap = (tool: typeof front, s: number) => bit(tool.patch([[0.100, 0.338], [0.060, 0.300], [0.012, 0.258], [-0.040, 0.215], [-0.090, 0.176], [-0.128, 0.148]].map(([x, y]) => [[s * x - 0.013, y - s * 0.010], [s * x + 0.013, y + s * 0.010]] as Row), 0.009, [22, 5], 0.002), STRAP, {}, 0.26, SKIN), on = (x: number, y: number, out = 0.004): Vector3Tuple => [x, y, (front.deep(x, y) ?? -0.19) - out];
  const cross = [0.140, 0.180, 0.220, 0.260].flatMap(y => [-1, 1].map(s => bit(taper([on(s * -0.021, y, 0.002), on(0, y + 0.018, s > 0 ? 0.012 : 0.007), on(s * 0.021, y + 0.036, 0.002)], () => 0.0042, 12, 7), DARK, {}, 0.3, SKIN))), eyelets = [0.140, 0.180, 0.220, 0.260, 0.296].flatMap(y => [-1, 1].map(s => bit(new TorusGeometry(0.0062, 0.0026, 6, 14), BRASS, { at: on(s * 0.024, y, 0.001), turn: [-0.15, s * -0.12, 0] }, 0.6, METAL)));
  const plate = (k: number) => bit(new SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, 1.36).scale(0.104 - k * 0.012, 0.062, 0.100 - k * 0.010), (_x, y) => new Color('#a88d5f').lerp(new Color(BONE), ramp(0.010, 0.045, y)), { at: [0.132 + k * 0.026, 0.336 - k * 0.030, 0], turn: [0, 0, -0.46 - k * 0.20] }, 0.42, HORN);
  return [
    ...cross, ...eyelets, strap(front, 1), strap(rear, 1), ...buckle(on(-0.052, 0.206, 0.014), [-0.22, 0.20, 0.72], 0.82),
    bit(band(0.2035, 0.046, 0.011, 56), DARK, { at: [0, 0.128, 0], size: [1, 1, 0.945] }, 0.32, SKIN), ...buckle([0, 0.128, -0.207], [0, 0, 0], 1.45), ...[1.9, 2.35, 3.93, 4.38, 5.4, 6.1, 0.6].map(a => bit(new SphereGeometry(0.0062, 10, 8), BRASS, { at: [Math.sin(a) * 0.2145, 0.128, Math.cos(a) * 0.2030] }, 0.65, METAL)),
    // 小袋と、薬びん
    bit(slab(0.090, 0.086, 0.056, 0.022), HIDE, { at: [-0.196, 0.092, 0.082], turn: [0.05, 1.18, 0.06] }, 0.26, SKIN), bit(slab(0.097, 0.044, 0.064, 0.020), '#8a552c', { at: [-0.201, 0.117, 0.084], turn: [0.05, 1.18, 0.06] }, 0.30, SKIN), bit(new CapsuleGeometry(0.0055, 0.018, 4, 8), FANG, { at: [-0.233, 0.092, 0.097], turn: [0, 1.18, 1.57] }, 0.5, HORN),
    bit(lathe([[0.001, -0.052], [0.024, -0.052], [0.030, -0.044], [0.031, 0.012], [0.024, 0.030], [0.0115, 0.038], [0.0115, 0.052], [0.0135, 0.055], [0.0135, 0.060], [0.001, 0.060]], 22), '#2f7a45', { at: [0.203, 0.082, 0.088], turn: [0.10, 0, -0.10] }, 0.97), bit(lathe([[0.001, 0.052], [0.0125, 0.055], [0.0115, 0.078], [0.001, 0.081]], 14), '#b98f58', { at: [0.203, 0.082, 0.088], turn: [0.10, 0, -0.10] }, 0.1), ...[-0.018, 0.020].map(y => bit(band(0.0315, 0.009, 0.003, 22), STRAP, { at: [0.203 - y * 0.1, 0.082 + y, 0.088 + y * 0.1], turn: [0.10, 0, -0.10] }, 0.26, SKIN)),
    // 肩当て：骨の板を、うろこのように重ねる
    plate(2), plate(1), plate(0), bit(new TorusGeometry(0.098, 0.0075, 8, 36).rotateX(Math.PI / 2), HIDE, { at: [0.140, 0.352, 0], turn: [0, 0, -0.46], size: [1, 1, 0.965] }, 0.28, SKIN), fang([0.150, 0.385, -0.030], [0.176, 0.428, -0.036], [0.215, 0.452, -0.040], 0.018), fang([0.150, 0.387, 0.030], [0.176, 0.430, 0.036], [0.215, 0.456, 0.044], 0.018), fang([0.190, 0.352, 0], [0.226, 0.374, 0], [0.262, 0.378, 0], 0.016),
  ];
}

/** 羽根 1 本。軸の左右へ、うすく広がる */
const plume = (long: number, wide: number, tones: [string, string, string], place: { at: Vector3Tuple; turn: Vector3Tuple }) => { const bend = (v: number) => 0.10 * long * v * v; return [
  bit(leaf((u, v) => { const w = wide * Math.sin(Math.min(1, v * 1.04) * Math.PI * 0.94 + 0.10) ** 0.55 * (1 - 0.35 * v), x = (u - 0.5) * 2; return [x * w * (1 + 0.10 * Math.sin(v * 34) * Math.abs(x)), v * long - 0.18 * w * Math.abs(x), bend(v) - Math.abs(x) * w * 0.22]; }, 8, 26, 0.0028), (_x, y) => new Color(y > long * 0.78 ? tones[2] : Math.sin(y / long * 26) > 0.35 ? tones[1] : tones[0]), place, 0.16),
  bit(taper([[0, -0.030, 0], [0, long * 0.5, bend(0.5) + 0.002], [0, long * 0.96, bend(0.96) + 0.002]], t => 0.0042 * (1 - 0.75 * t), 12, 7), '#e9dcc0', place, 0.4),
]; };
/** 頭：額の帯・牙の飾り・羽根・前歯 */
export const crown = () => {
  const lean: Vector3Tuple = [0.20, 0, 0], side: Vector3Tuple = [0.205, 0.140, 0.060];
  return [
    bit(band(0.2300, 0.036, 0.009, 60), HIDE, { at: [0, 0.098, 0.012], turn: lean, size: [1.02, 1, 1] }, 0.28, SKIN), ...[-1, 1].map(k => bit(new TorusGeometry(0.2375, 0.0040, 6, 60).rotateX(Math.PI / 2), STRAP, { at: [0, 0.098 + k * 0.0155, 0.012 + k * 0.003], turn: lean, size: [1.02, 1, 1] }, 0.24, SKIN)),
    fang([0, 0.126, -0.222], [0, 0.176, -0.246], [0, 0.222, -0.238], 0.023), ...[-1, 1].flatMap(s => [fang([s * 0.040, 0.126, -0.217], [s * 0.050, 0.162, -0.234], [s * 0.060, 0.190, -0.228], 0.015), bit(new SphereGeometry(0.0095, 14, 10), '#2f8f8a', { at: [s * 0.021, 0.138, -0.231] }, 0.85), bit(new SphereGeometry(0.0095, 14, 10), '#b3331c', { at: [s * 0.066, 0.131, -0.218] }, 0.7)]),
    ...plume(0.30, 0.030, ['#c9833a', '#7a4520', '#2a2622'], { at: side, turn: [0.62, 0.2, -0.50] }), ...plume(0.25, 0.026, ['#5f8a9c', '#33566a', '#1f2c3a'], { at: [side[0] + 0.006, side[1] - 0.010, side[2] + 0.034], turn: [0.95, 0.2, -0.52] }), ...plume(0.21, 0.024, ['#e6d6b4', '#a98a5c', '#4a3524'], { at: [side[0] + 0.004, side[1] - 0.022, side[2] + 0.066], turn: [1.28, 0.2, -0.50] }), ...[0, 0.034, 0.066].map((z, i) => bit(new SphereGeometry(0.013, 12, 10), i % 2 ? '#b3331c' : BRASS, { at: [side[0] + 0.006, side[1] - 0.004 - i * 0.010, side[2] + z] }, 0.6, i % 2 ? 0 : METAL)),
    ...[-1, 1].map(s => bit(slab(0.0165, 0.032, 0.012, 0.005), '#fffaf0', { at: [s * 0.0088, -0.108, -0.250], turn: [0.25, 0, 0] }, 0.5)),
  ];
};

/** うで：[毛の部分, 革と骨, 毛皮の口]。手が、下の端に付く */
export const armOf = (s: number, ruff: string) => [
  [bit(lathe([[0.030, -0.156], [0.040, -0.146], [0.0440, -0.090], [0.0455, -0.030], [0.0415, 0.012], [0.026, 0.034], [0.001, 0.042]], 22), '#ffffff', {}, 0.1, KIND.fur)],
  [bit(lathe([[0.040, -0.226], [0.0490, -0.224], [0.0515, -0.208], [0.0545, -0.150], [0.0555, -0.120], [0.051, -0.114], [0.042, -0.116]], 28), HIDE, {}, 0.28, SKIN), ...[-0.142, -0.200].flatMap(y => [bit(band(0.0525 - (y + 0.142) * -0.05, 0.014, 0.004, 28), DARK, { at: [0, y, 0] }, 0.3, SKIN), ...buckle([s * -0.018, y, -0.056], [0, s * 0.30, 0], 0.42)]), bit(new SphereGeometry(0.042, 22, 16).scale(0.36, 1.30, 0.78), (_x, y) => new Color('#b99d6c').lerp(new Color(BONE), ramp(-0.05, 0.01, y)), { at: [s * 0.0515, -0.170, 0] }, 0.42, HORN), ...[-0.022, 0, 0.022].map(y => bit(new SphereGeometry(0.0045, 8, 6), BRASS, { at: [s * 0.066, -0.170 + y, 0] }, 0.6, METAL)),
    bit(new SphereGeometry(0.055, 24, 18), '#56331d', { at: [0, -0.250, 0], size: [0.98, 1.10, 0.90] }, 0.26, SKIN), bit(new CapsuleGeometry(0.0190, 0.026, 6, 12), '#56331d', { at: [s * -0.034, -0.240, -0.034], turn: [0.55, 0, s * 0.35] }, 0.26, SKIN), ...[-0.024, 0, 0.024].map(z => bit(new CapsuleGeometry(0.0070, 0.020, 4, 8), HIDE, { at: [s * 0.050, -0.262, z], turn: [0, 0, s * 0.12] }, 0.28, SKIN))],
  [bit(new TorusGeometry(0.047, 0.014, 10, 26).rotateX(Math.PI / 2), ruff, { at: [0, -0.112, 0] }, 0.42, KIND.fur)],
] as const;
/** あし：[毛の部分, 長靴, 毛皮の口] */
export const legOf = (s: number, ruff: string) => [
  [bit(lathe([[0.040, -0.182], [0.054, -0.172], [0.062, -0.110], [0.066, -0.045], [0.060, 0.008], [0.036, 0.038], [0.001, 0.046]], 24), '#ffffff', {}, 0.1, KIND.fur)],
  [bit(lathe([[0.048, -0.300], [0.060, -0.292], [0.0635, -0.262], [0.0655, -0.205], [0.0690, -0.162], [0.066, -0.153], [0.055, -0.155]], 30), '#643c21', {}, 0.26, SKIN), bit(new SphereGeometry(0.070, 26, 18), '#54321d', { at: [0, -0.284, -0.030], size: [0.92, 0.74, 1.36] }, 0.28, SKIN), bit(new SphereGeometry(0.058, 24, 16, 0, Math.PI * 2, 0, 2.0), HIDE, { at: [0, -0.292, -0.082], size: [1.08, 0.72, 0.92] }, 0.34, SKIN), bit(sole(0.222, 0.138, 0.020), '#2a1a10', { at: [0, -0.317, -0.030] }, 0.2, SKIN),
    ...[-0.196, -0.246].flatMap(y => [bit(band(0.0660 + (y + 0.196) * 0.06, 0.017, 0.005, 30), y < -0.2 ? DARK : STRAP, { at: [0, y, 0] }, 0.3, SKIN), ...buckle([s * 0.050, y, -0.050], [0, s * -0.80, 0], 0.50)]), fang([s * 0.058, -0.212, 0.018], [s * 0.074, -0.226, 0.020], [s * 0.082, -0.246, 0.022], 0.0085)],
  [bit(new TorusGeometry(0.063, 0.016, 10, 28).rotateX(Math.PI / 2), ruff, { at: [0, -0.150, 0] }, 0.48, KIND.fur)],
] as const;
/** 首まわりの毛皮。照りの値を、毛の長さに使う */
export const collar = (ruff: string) => [bit(new TorusGeometry(0.130, 0.030, 12, 44).rotateX(Math.PI / 2), (_x, y) => new Color(ruff).multiplyScalar(0.86 + 4 * (y + 0.02)), { at: [0, 0.368, 0], size: [1.04, 1, 0.98] }, 1.0, KIND.fur)];
