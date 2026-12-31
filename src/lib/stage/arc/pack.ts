import { CylinderGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { LANES } from '../../arc/deck';
import { mix } from '../maths';
import { band, bit, fuse, lathe, leaf, slab, strap, taper } from '../parts';
import { BRASS, buckle, CLOTH, CREAM, DARK, HIDE, METAL, ORANGE, PAINT, pouch, RUBBER, RUST, SKIN, snap, STEEL, TEAL, WEB, WOOL } from './stock';

const HALF = Math.PI / 2;
/** 大きな背負い袋：帆布の袋・革の底・ふた・巻いた毛布・水筒・地図の筒と、4 色の小旗の付いた竿。原点は腰、うしろは +z */
export function pack() {
  const back = (p: { x: number; y: number; z: number }, to: { set(x: number, y: number, z: number): unknown }) => to.set(0, Math.max(0, p.y - 0.40) * 3, Math.max(0.02, p.z - 0.30)), roll: Vector3Tuple = [0, 0.520, 0.262];
  const swirl = (s: number) => taper(Array.from({ length: 30 }, (_, i): Vector3Tuple => { const a = i * 0.62, r = 0.010 + 0.0021 * i; return [s * 0.2420, roll[1] + Math.sin(a) * r, roll[2] + Math.cos(a) * r]; }), () => 0.0048, 110, 7);
  const flag = (i: number) => bit(leaf((u, v) => { const x = i * 0.050 + u * 0.050, sway = 0.016 * Math.sin((x + 0.02) * 34) * (0.3 + x * 5); return [x, -v * 0.112 - x * 0.10, sway]; }, 6, 8, 0.0032), LANES[i], { at: [-0.176, 1.060, 0.300] }, 0.12, CLOTH);
  return fuse([
    bit(slab(0.350, 0.440, 0.175, 0.060), RUST, { at: [0, 0.205, 0.275] }, 0.14, CLOTH), bit(slab(0.360, 0.120, 0.186, 0.050), HIDE, { at: [0, 0.040, 0.276] }, 0.30, SKIN), bit(slab(0.372, 0.085, 0.215, 0.038), '#9c3c1a', { at: [0, 0.425, 0.276] }, 0.14, CLOTH),
    ...pouch([0, 0.180, 0.392], [0, Math.PI, 0], [0.220, 0.190, 0.070], '#a8431d', '#94391a', CLOTH), ...[-0.092, 0.092].flatMap(x => [bit(strap([[x, 0.462, 0.200], [x, 0.472, 0.290], [x, 0.440, 0.385], [x, 0.360, 0.378], [x, 0.250, 0.372], [x, 0.080, 0.372]], 0.026, 0.007, back, 34), HIDE, {}, 0.32, SKIN), ...buckle([x, 0.345, 0.386], [0, Math.PI, 0], 0.72)]),
    // 横の袋：右に水筒、左に地図の筒
    bit(slab(0.056, 0.160, 0.120, 0.024), '#a8431d', { at: [0.196, 0.100, 0.280] }, 0.14, CLOTH), bit(slab(0.056, 0.160, 0.120, 0.024), '#a8431d', { at: [-0.196, 0.100, 0.280] }, 0.14, CLOTH), bit(lathe([[0.001, -0.10], [0.044, -0.10], [0.050, -0.090], [0.050, 0.075], [0.040, 0.098], [0.022, 0.106], [0.022, 0.120], [0.001, 0.120]], 32), TEAL, { at: [0.206, 0.210, 0.280] }, 0.42, PAINT), bit(lathe([[0.001, 0.118], [0.026, 0.118], [0.026, 0.142], [0.022, 0.148], [0.001, 0.148]], 24), STEEL, { at: [0.206, 0.210, 0.280] }, 0.66, METAL), bit(band(0.051, 0.018, 0.004, 32), DARK, { at: [0.206, 0.235, 0.280] }, 0.3, SKIN),
    ...[[CREAM, 0.250, 0.285], [ORANGE, 0.300, 0.250]].map(([tint, y, z], i) => bit(new CylinderGeometry(0.0230, 0.0230, 0.300, 22), tint as string, { at: [-0.205 + i * 0.004, y as number, z as number], turn: [i * -0.10, 0, 0.05] }, 0.2, CLOTH)), ...[0, 1].flatMap(i => [-1, 1].map(k => bit(lathe([[0.001, 0], [0.0255, 0], [0.0255, 0.018], [0.001, 0.022]], 22), RUBBER, { at: [-0.205 + i * 0.004 - k * 0.0075, [0.250, 0.300][i] + k * 0.150, [0.285, 0.250][i] - k * i * 0.015], turn: [k > 0 ? 0 : Math.PI, 0, 0] }, 0.3))),
    // 巻いた毛布と、2 本の革帯
    bit(new CylinderGeometry(0.0740, 0.0740, 0.470, 40, 12).rotateZ(HALF), TEAL, { at: roll }, 0.1, WOOL), ...[-1, 1].flatMap(s => [bit(new TorusGeometry(0.0665, 0.0090, 10, 40).rotateY(HALF), TEAL, { at: [s * 0.234, roll[1], roll[2]] }, 0.1, WOOL), bit(swirl(s), '#205a60', {}, 0.1, WOOL)]), ...LANES.map((lane, i) => bit(band(0.0745, 0.0105, 0.0022, 40).rotateZ(HALF), lane, { at: [-0.022 + i * 0.0145, roll[1], roll[2]] }, 0.1, WOOL)), ...[-0.135, 0.135].flatMap(x => [bit(band(0.0765, 0.026, 0.006, 40).rotateZ(HALF), HIDE, { at: [x, roll[1], roll[2]] }, 0.32, SKIN), ...buckle([x, roll[1] + 0.030, roll[2] - 0.0785], [0.36, 0, HALF], 0.62)]),
    // ぶら下げた、鉄の湯のみ
    bit(lathe([[0.001, -0.030], [0.030, -0.030], [0.034, -0.025], [0.036, 0.030], [0.039, 0.033], [0.035, 0.034], [0.031, -0.022]], 28), CREAM, { at: [0.232, 0.400, 0.200], turn: [0.3, 0, 0.45] }, 0.5, PAINT), bit(new TorusGeometry(0.020, 0.0045, 8, 22), CREAM, { at: [0.250, 0.432, 0.212], turn: [0.3, 1.2, 0.45] }, 0.5, PAINT), bit(new TorusGeometry(0.016, 0.0034, 8, 20), BRASS, { at: [0.238, 0.458, 0.214], turn: [0, 0.6, 0] }, 0.7, METAL),
    // 旗竿
    bit(taper([[-0.176, 0.080, 0.335], [-0.177, 0.500, 0.318], [-0.176, 0.840, 0.306], [-0.176, 1.080, 0.300]], t => mix(0.0075, 0.0048, t), 40, 10), STEEL, {}, 0.62, METAL), bit(new SphereGeometry(0.0125, 14, 10), BRASS, { at: [-0.176, 1.088, 0.300] }, 0.72, METAL), ...[0.160, 0.390].map(y => bit(band(0.0095, 0.024, 0.005, 20), DARK, { at: [-0.1765, y, 0.326] }, 0.3, SKIN)), ...LANES.map((_, i) => flag(i)), ...snap([0, 0.425, 0.386], [0, Math.PI, 0], 0.010), bit(slab(0.100, 0.028, 0.012, 0.005), WEB, { at: [0, 0.480, 0.200] }, 0.2, CLOTH),
  ]);
}
