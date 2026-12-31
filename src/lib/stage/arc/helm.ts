import { CylinderGeometry, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { LANES } from '../../arc/deck';
import { band, bit, fuse, lathe, loft, slab, strap, taper } from '../parts';
import { BRASS, buckle, CREAM, DARK, HIDE, INK, METAL, ORANGE, PAINT, RUBBER, SKIN, STEEL } from './stock';

const TAU = Math.PI * 2;
/** ヘルメットの半径。真ん中が、頭の真ん中（前は -z） */
const R = 0.290;
const on = (az: number, el: number, r = R): Vector3Tuple => [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r];
/** 角の丸い窓の形：a（0〜1）の向きの、縁の場所（横の角度・縦の角度） */
const pane = (a: number, k: number): [number, number] => { const [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)], r = k / (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (1 / 3.4); return [c * r * 1.02, s * r * 0.40 - 0.035]; };
const outward = (p: Vector3, to: Vector3) => { to.copy(p); };

/** 拾いに行くうさぎのヘルメット：4 色の線が走る、塗った鉄の殻と、暗いガラスの窓。目は、窓に浮かぶ、ばってんの 2 つ */
export function helmet() {
  const shell = lathe([[0.150, -0.236], [0.166, -0.246], [0.172, -0.234], ...Array.from({ length: 40 }, (_, i) => { const el = -0.93 + (Math.PI / 2 + 0.93) * i / 39; return [Math.max(0.0005, Math.cos(el) * R), Math.sin(el) * R] as [number, number]; })], 64);
  const glass = loft(16, 64, (t, a) => { const k = 1 - t * 0.999, [az, el] = pane(-a, k); return on(az, el, R + 0.004 + 0.014 * (1 - k ** 3)); }), rim = (k: number, r: number, out: number) => loft(64, 12, (t, a) => { const p = new Vector3(...on(...pane(-t, k), R)), n = p.clone().normalize(), side = new Vector3(...on(...pane(-t, k + 0.05), R)).sub(p).normalize(), [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)]; return p.addScaledVector(n, out + s * r).addScaledVector(side, c * r).toArray() as Vector3Tuple; });
  const lane = (i: number) => { const x = (i - 1.5) * 0.031, r = Math.sqrt((R + 0.0006) ** 2 - x * x); return strap(Array.from({ length: 12 }, (_, k): Vector3Tuple => { const el = 0.42 + 2.35 * k / 11; return [x, Math.sin(el) * r, -Math.cos(el) * r]; }), 0.0275, 0.0042, outward, 40); };
  const cup = (s: number) => { const at = (far: number): Vector3Tuple => [s * far, -0.015, 0.012], turn: Vector3Tuple = [0, 0, -s * Math.PI / 2]; return [bit(lathe([[0.001, -0.010], [0.086, -0.010], [0.090, -0.002], [0.088, 0.016], [0.074, 0.024], [0.070, 0.020], [0.001, 0.020]], 40), ORANGE, { at: at(0.281), turn }, 0.42, PAINT), bit(new TorusGeometry(0.0880, 0.0085, 10, 44).rotateX(Math.PI / 2), RUBBER, { at: at(0.273), turn }, 0.25), bit(lathe([[0.001, 0.0], [0.046, 0.0], [0.046, 0.014], [0.040, 0.021], [0.001, 0.023]], 32), CREAM, { at: at(0.300), turn }, 0.42, PAINT), ...[0, 1, 2, 3, 4, 5].map(i => bit(new SphereGeometry(0.0068, 10, 8), STEEL, { at: [s * 0.3035, -0.015 + Math.sin(i / 6 * TAU) * 0.060, 0.012 + Math.cos(i / 6 * TAU) * 0.060] }, 0.66, METAL)), ...[-0.012, 0, 0.012].map(y => bit(slab(0.004, 0.0055, 0.046, 0.0015), RUBBER, { at: [s * 0.3235, -0.015 + y, 0.012] }, 0.2))]; };
  const bolts = [0.115, 0.250, 0.385, 0.615, 0.750, 0.885].map(a => { const [az, el] = pane(a, 1.155), p = on(az, el, R + 0.003); return bit(new CylinderGeometry(0.0082, 0.0090, 0.007, 6).rotateX(Math.PI / 2), STEEL, { at: p, turn: [el, -az, 0] }, 0.62, METAL); });
  // 耳を通す穴の、ゴムの縁
  const holes = [-1, 1].map(s => bit(new TorusGeometry(0.048, 0.0125, 10, 30).rotateX(Math.PI / 2), RUBBER, { at: [s * 0.130, 0.262, 0.017], turn: [0.16, 0, s * -0.44], size: [1.02, 1, 0.66] }, 0.25));
  // あご：空気の通る口と、左から回りこむ管
  const jaw = [bit(slab(0.150, 0.056, 0.060, 0.020), ORANGE, { at: [0, -0.190, -0.200], turn: [-0.72, 0, 0] }, 0.42, PAINT), ...[-0.045, -0.015, 0.015, 0.045].map(x => bit(slab(0.015, 0.030, 0.012, 0.005), INK, { at: [x, -0.2060, -0.2270], turn: [-0.72, 0, 0] }, 0.3)), ...[-1, 1].map(s => bit(new SphereGeometry(0.0058, 10, 8), STEEL, { at: [s * 0.0665, -0.2050, -0.2255] }, 0.66, METAL)), bit(taper([[0.075, -0.205, -0.190], [0.150, -0.232, -0.140], [0.225, -0.170, -0.060], [0.292, -0.078, 0.004]], t => 0.0155 + 0.0024 * Math.sin(t * 150), 120, 12), RUBBER, {}, 0.3)];
  const eyes = [-1, 1].map(s => ({ at: on(s * 0.315, -0.030, R + 0.0195), turn: [-0.030, -s * 0.315, 0] as Vector3Tuple }));
  return {
    // 暗い窓に浮かぶ、クリーム色の目
    lit: fuse(eyes.map(({ at, turn }) => bit(new CylinderGeometry(0.0500, 0.0500, 0.0030, 40).rotateX(Math.PI / 2), '#fff0d2', { at, turn }))),
    kit: fuse([bit(shell, CREAM, {}, 0.44, PAINT), bit(glass, '#1d1033', {}, 0.965, 0.42), bit(rim(1.075, 0.0125, 0.002), RUBBER, {}, 0.28), bit(rim(1.215, 0.0050, 0.001), STEEL, {}, 0.6, METAL), bit(new TorusGeometry(0.1660, 0.0150, 10, 48).rotateX(Math.PI / 2), RUBBER, { at: [0, -0.240, 0] }, 0.25), ...LANES.map((tint, i) => bit(lane(i), tint, {}, 0.40, PAINT)), ...cup(1), ...cup(-1), ...bolts, ...holes, ...jaw,
      ...eyes.flatMap(({ at, turn }) => [-1, 1].map(k => bit(slab(0.0125, 0.0600, 0.0050, 0.0022), INK, { at: [at[0] * 1.012, at[1], at[2] * 1.012], turn: [turn[0], turn[1], k * 0.785] }, 0.3))), bit(new CylinderGeometry(0.0030, 0.0040, 0.200, 8), STEEL, { at: [-0.305, 0.085, 0.052], turn: [0.24, 0, 0.10] }, 0.7, METAL), bit(new SphereGeometry(0.0095, 12, 10), ORANGE, { at: [-0.3150, 0.184, 0.076] }, 0.4)]),
  };
}

/** 額に上げた、風よけの眼鏡：革の当てもの・真鍮の枠・橙のガラスと、頭を回る革帯。頭の真ん中が原点 */
export function goggles() {
  const lens = (s: number) => { const at: Vector3Tuple = [s * 0.082, 0.150, -0.186], turn: Vector3Tuple = [0.60, -s * 0.30, 0], ring = (rows: [number, number][]) => lathe(rows, 40).rotateX(-Math.PI / 2); return [
    bit(ring([[0.050, -0.018], [0.070, -0.016], [0.076, -0.004], [0.068, 0.008], [0.052, 0.008]]), HIDE, { at, turn }, 0.30, SKIN), bit(ring([[0.050, 0.004], [0.068, 0.004], [0.071, 0.014], [0.068, 0.028], [0.060, 0.034], [0.053, 0.032], [0.051, 0.020]]), BRASS, { at, turn }, 0.70, METAL), ...Array.from({ length: 18 }, (_, i) => bit(slab(0.0050, 0.0040, 0.020, 0.0014).translate(0, 0.0712, -0.016).rotateZ(i / 18 * TAU), BRASS, { at, turn }, 0.70, METAL)),
    bit(ring([[0.052, 0.020], [0.046, 0.028], [0.030, 0.0345], [0.014, 0.0370], [0.0005, 0.0375]]), '#ff8a12', { at, turn }, 0.955, 0.30), bit(ring([[0.0535, 0.0265], [0.0525, 0.0320], [0.0500, 0.0322], [0.0495, 0.0260]]), '#8a5a18', { at, turn }, 0.6, METAL)]; };
  const tilt: Vector3Tuple = [0.30, 0, 0], centre: Vector3Tuple = [0, 0.092, 0.018];
  return [...lens(-1), ...lens(1), bit(taper([[-0.026, 0.176, -0.222], [0, 0.182, -0.228], [0.026, 0.176, -0.222]], () => 0.0088, 12, 10), BRASS, {}, 0.66, METAL), bit(band(0.2430, 0.032, 0.0080, 64), DARK, { at: centre, turn: tilt, size: [1.015, 1, 0.965] }, 0.30, SKIN), ...[-0.0115, 0.0115].map(y => bit(new TorusGeometry(0.2515, 0.0020, 6, 64).rotateX(Math.PI / 2), '#b98a55', { at: [centre[0], centre[1] + y, centre[2] + y * 0.3], turn: tilt, size: [1.015, 0.965, 1] }, 0.2, SKIN)), ...[-1, 1].flatMap(s => buckle([s * 0.205, 0.128, -0.118], [0, s * -1.05, s * 0.10], 0.72, BRASS))];
}
/** 片耳の受話器と、口もとの小さなマイク */
export function headset() {
  const arch = strap(Array.from({ length: 15 }, (_, i): Vector3Tuple => { const a = Math.PI * (i / 14); return [Math.cos(a) * 0.262, -0.01 + Math.sin(a) * 0.256, -0.052]; }), 0.022, 0.006, (p, to) => to.set(p.x, p.y, 0), 48);
  return [bit(arch, STEEL, {}, 0.62, METAL), bit(taper([[-0.115, 0.222, -0.052], [0, 0.252, -0.052], [0.115, 0.222, -0.052]], () => 0.0145, 22, 12, 0.8), HIDE, {}, 0.3, SKIN), ...[-1, 1].flatMap(s => [bit(new TorusGeometry(0.048, 0.0200, 12, 32).rotateY(Math.PI / 2), DARK, { at: [s * 0.246, -0.020, -0.046] }, 0.28, SKIN), bit(lathe([[0.001, 0], [0.058, 0], [0.061, 0.010], [0.056, 0.026], [0.040, 0.034], [0.001, 0.036]], 34), ORANGE, { at: [s * 0.254, -0.020, -0.046], turn: [0, 0, -s * Math.PI / 2] }, 0.42, PAINT), bit(lathe([[0.001, 0], [0.024, 0], [0.024, 0.008], [0.001, 0.010]], 24), CREAM, { at: [s * 0.289, -0.020, -0.046], turn: [0, 0, -s * Math.PI / 2] }, 0.42, PAINT)]),
    bit(taper([[0.262, -0.060, -0.080], [0.246, -0.112, -0.170], [0.165, -0.128, -0.250], [0.082, -0.112, -0.288]], () => 0.0042, 26, 8), STEEL, {}, 0.6, METAL), bit(new SphereGeometry(0.0180, 16, 12), RUBBER, { at: [0.070, -0.110, -0.292], size: [1.3, 1, 1] }, 0.1)];
}
