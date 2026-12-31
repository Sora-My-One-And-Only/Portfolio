import { BoxGeometry, type BufferGeometry, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { LANES } from '../../arc/deck';
import { mix, noise, ramp } from '../maths';
import { band, bit, fuse, lathe, loft, slab, sole, strap } from '../parts';
import { tailor } from '../tailor';
import { BRASS, buckle, CLOTH, CREAM, DARK, FUR, HIDE, KNIT, METAL, ORANGE, PAINT, pouch, RUBBER, SKIN, snap, STEEL, SUIT, VEST, WEB } from './stock';

const TAU = Math.PI * 2;
/** 綿入れの、いちばん下の縫い目の高さと、縫い目の間（m）。塗り（looks）が、同じ所に糸を引く */
export const [HEM, STEP] = [0.014, 0.064];
type Rows = [number, number][];
/** 点と点の間を、なめらかにつなぐ */
const along = (rows: Rows, y: number) => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const [a, b] = [rows[i], rows[i + 1]]; return mix(a[1], b[1], ramp(a[0], b[0], y)); };
const WIDE: Rows = [[-0.030, 0.140], [-0.014, 0.172], [0.050, 0.181], [0.150, 0.186], [0.250, 0.190], [0.315, 0.187], [0.355, 0.166], [0.388, 0.134], [0.414, 0.100]], DEEP: Rows = [[-0.030, 0.130], [-0.014, 0.158], [0.050, 0.166], [0.150, 0.170], [0.250, 0.166], [0.315, 0.150], [0.355, 0.134], [0.388, 0.114], [0.414, 0.094]];
/** 綿入れ：横の縫い目の間が、綿でふくらむ。ところどころ、つぶれている */
const quilted = () => loft(74, 64, (t, a) => {
  const y = mix(-0.030, 0.414, t), k = (y - HEM) / STEP, puff = 0.0105 * Math.abs(Math.sin(k * Math.PI)) ** 0.5 * (0.70 + 0.6 * noise(Math.cos(a * TAU) * 2.6 + Math.floor(k) * 5.3, Math.sin(a * TAU) * 2.6)) * ramp(-0.02, 0.012, y) * (1 - ramp(0.36, 0.405, y));
  return [Math.cos(a * TAU) * (along(WIDE, y) + puff), y, -Math.sin(a * TAU) * (along(DEEP, y) + puff)];
});
/** 布の筒：そで・ズボン。rows は [高さ, 半径]（下から上へ）。斜めの寄りじわが入る */
const tube = (rows: Rows, seed: number, crease = 0.0034, n = 30) => { const [low, high] = [rows[0][0], rows[rows.length - 1][0]]; return loft(n, 30, (t, a) => { const y = mix(low, high, t), r = along(rows, y), fold = crease * (Math.sin(y * 92 + 1.9 * Math.sin(a * TAU + seed) + seed * 3) + 0.6 * Math.sin(y * 151 - 1.4 * Math.cos(a * TAU * 2 + seed))) * ramp(0.02, 0.05, r) * ramp(0.07, -0.01, y); return [Math.cos(a * TAU) * (r + fold), y, -Math.sin(a * TAU) * (r + fold)]; }); };
const patchRows = (rows: [number, number, number, number][], s: number) => rows.map(([a, b, c, d]) => [[a * s, b], [c * s, d]] as [[number, number], [number, number]]);

/** 胴まわり：綿入れ・腰まわりの布と、その上に付くもの（縫い付けた小物・革帯・無線機）。hook は、背負いひもを付けるか */
export function torso() {
  const shape = quilted(), front = tailor(shape), at = (x: number, y: number, out = 0.004): Vector3Tuple => [x, y, (front.deep(x, y) ?? -0.16) - out], sewn = (rows: [number, number, number, number][], s: number, tint: string, thick: number, kind = CLOTH, fine: [number, number] = [14, 9], lift = 0.001) => bit(front.patch(patchRows(rows, s), thick, fine, lift), tint, {}, 0.2, kind);
  const vest = fuse([bit(shape.clone(), VEST, {}, 0.12, CLOTH), bit(new SphereGeometry(0.160, 36, 24), SUIT, { at: [0, -0.030, 0.002], size: [1.03, 0.80, 0.93] }, 0.12, CLOTH)]);
  const teeth = Array.from({ length: 46 }, (_, i) => { const y = 0.386 - i * 0.0080; return bit(new BoxGeometry(0.0085, 0.0034, 0.0042), BRASS, { at: at(i % 2 ? 0.0026 : -0.0026, y, 0.0052) }, 0.7, METAL); });
  const kit = [
    // 前のファスナー
    sewn([[-0.0135, 0.398, 0.0135, 0.398], [-0.0135, 0.018, 0.0135, 0.018]], 1, '#2a2a1e', 0.004, CLOTH, [44, 4]), ...teeth, bit(slab(0.013, 0.018, 0.007, 0.003), BRASS, { at: at(0, 0.352, 0.010) }, 0.7, METAL), bit(slab(0.011, 0.036, 0.004, 0.0018), HIDE, { at: at(0, 0.328, 0.012), turn: [0.12, 0, 0.06] }, 0.3, SKIN),
    // 胸の物入れと、ふた
    ...[-1, 1].flatMap(s => [sewn([[0.050, 0.196, 0.140, 0.192], [0.051, 0.104, 0.141, 0.102]], s, '#00d000', 0.012), sewn([[0.046, 0.216, 0.145, 0.211], [0.046, 0.178, 0.146, 0.173]], s, '#00f000', 0.0155, CLOTH, [10, 9]), ...snap(at(s * 0.096, 0.182, 0.018), [0, s * -0.42, 0])]),
    // 4 本の線の、縫い付けた印
    ...LANES.map((lane, i) => sewn([[-0.128 + i * 0.0165, 0.262, -0.1165 + i * 0.0165, 0.262], [-0.138 + i * 0.0165, 0.232, -0.1265 + i * 0.0165, 0.232]], 1, lane, 0.004, CLOTH, [8, 4], 0.003)),
    // 腰の革帯・大きな金具・小物入れ
    bit(band(0.186, 0.040, 0.010, 56), HIDE, { at: [0, 0.002, 0], size: [1, 1, 0.915] }, 0.32, SKIN), ...[-0.0165, 0.0165].map(y => bit(new TorusGeometry(0.1965, 0.0022, 6, 60).rotateX(Math.PI / 2), WEB, { at: [0, 0.002 + y, 0], size: [1, 1, 0.915] }, 0.2, SKIN)), ...buckle([0, 0.002, -0.186], [0, 0, 0], 1.25, BRASS), ...[0.62, 2.45, 3.80, 5.66].map(a => bit(slab(0.018, 0.052, 0.008, 0.003), DARK, { at: [Math.sin(a) * 0.199, 0.002, Math.cos(a) * 0.182], turn: [0, a, 0] }, 0.3, SKIN)),
    ...pouch([-0.124, -0.024, -0.164], [0, 0.62, 0], [0.082, 0.082, 0.050], '#7a4526', HIDE, SKIN), ...pouch([0.124, -0.024, -0.164], [0, -0.62, 0], [0.082, 0.082, 0.050], '#7a4526', HIDE, SKIN), ...pouch([0.206, -0.020, -0.030], [0, -1.45, 0], [0.070, 0.100, 0.044], WEB, '#94703c', CLOTH),
  ];
  return { vest, kit, front, at, shape };
}
/** 背負いひも・胸の留め帯と、ひもに付けた、小さな無線機 */
export function harness({ at }: ReturnType<typeof torso>) {
  const out = (p: { x: number; y: number; z: number }, to: { set(x: number, y: number, z: number): unknown }) => to.set(p.x * 0.5, Math.max(0, p.y - 0.37) * 3.2, p.z), way = (s: number): Vector3Tuple[] => [[s * 0.120, 0.18, 0.182], [s * 0.121, 0.32, 0.160], [s * 0.121, 0.405, 0.090], [s * 0.121, 0.434, 0.004], [s * 0.121, 0.412, -0.076], at(s * 0.122, 0.340, 0.010), at(s * 0.126, 0.262, 0.012), at(s * 0.136, 0.170, 0.026), [s * 0.176, 0.092, -0.098], [s * 0.206, 0.070, 0.010]];
  const box = at(0.127, 0.292, 0.032);
  return [...[-1, 1].flatMap(s => [bit(strap(way(s), 0.036, 0.010, out, 44), HIDE, {}, 0.32, SKIN), bit(strap(way(s).slice(1, 8), 0.0225, 0.0125, out, 34), WEB, {}, 0.2, CLOTH), ...buckle(at(s * 0.128, 0.236, 0.026), [-0.10, s * -0.40, 0], 0.80)]),
    bit(strap([at(-0.122, 0.300, 0.014), at(-0.060, 0.300, 0.010), at(0, 0.300, 0.012), at(0.060, 0.300, 0.010), at(0.122, 0.300, 0.014)], 0.022, 0.006, out, 22), WEB, {}, 0.2, CLOTH), bit(slab(0.046, 0.032, 0.016, 0.006), RUBBER, { at: at(0, 0.300, 0.018) }, 0.42), bit(slab(0.022, 0.012, 0.018, 0.004), ORANGE, { at: at(0, 0.300, 0.019) }, 0.4),
    // 無線機：目盛りと、つまみと、のびたアンテナ
    bit(slab(0.050, 0.074, 0.028, 0.008), CREAM, { at: box, turn: [-0.10, -0.40, 0] }, 0.42, PAINT), bit(new CylinderGeometry(0.0135, 0.0135, 0.008, 20).rotateX(Math.PI / 2), INKY, { at: [box[0] + 0.0055, box[1] + 0.014, box[2] - 0.0145], turn: [-0.10, -0.40, 0] }, 0.85, 0.3), ...[0, 1, 2].map(i => bit(slab(0.030, 0.0030, 0.004, 0.001), RUBBER, { at: [box[0] + 0.0055, box[1] - 0.012 - i * 0.0070, box[2] - 0.0125], turn: [-0.10, -0.40, 0] }, 0.2)), bit(new CylinderGeometry(0.0022, 0.0032, 0.130, 8), STEEL, { at: [box[0] + 0.018, box[1] + 0.098, box[2] + 0.006], turn: [0.06, 0, -0.10] }, 0.7, METAL), bit(new SphereGeometry(0.0055, 10, 8), ORANGE, { at: [box[0] + 0.0245, box[1] + 0.164, box[2] + 0.010] }, 0.4)];
}
const INKY = '#241636';

/** うで：上うで（肩は丸く閉じる）・前うで・手袋。striped なら、上うでに 4 本の線を巻く */
export function armOf(s: number, striped: boolean) {
  const upper = [bit(tube([[-0.222, 0.050], [-0.212, 0.066], [-0.150, 0.071], [-0.080, 0.078], [-0.010, 0.085], [0.030, 0.078], [0.058, 0.056], [0.074, 0.028], [0.080, 0.0005]], s), SUIT, {}, 0.12, CLOTH), ...(striped ? LANES.map((lane, i) => bit(band(0.0790 - i * 0.0010, 0.0135, 0.0040, 34), lane, { at: [0, -0.070 - i * 0.0155, 0] }, 0.2, CLOTH)) : [])];
  const fore = [bit(tube([[-0.160, 0.040], [-0.156, 0.059], [-0.120, 0.063], [-0.060, 0.067], [-0.010, 0.070], [0.030, 0.060], [0.056, 0.034], [0.068, 0.0005]], s + 2), SUIT, {}, 0.12, CLOTH), bit(new SphereGeometry(0.052, 22, 16), HIDE, { at: [0, -0.006, -0.0345], size: [0.88, 1.08, 0.84] }, 0.30, SKIN), bit(lathe([[0.044, -0.196], [0.052, -0.198], [0.056, -0.186], [0.057, -0.166], [0.054, -0.152], [0.046, -0.150]], 32), DARK, {}, 0.1, KNIT)];
  const glove = [bit(new SphereGeometry(0.053, 24, 18), HIDE, { at: [0, -0.046, 0], size: [0.94, 1.12, 0.76] }, 0.32, SKIN), ...[-0.031, 0, 0.031].map((x, i) => bit(new CapsuleGeometry(0.0185, 0.030, 6, 14), HIDE, { at: [x, -0.094 + (i % 2 ? -0.005 : 0), -0.006], turn: [0.24, 0, x * 5] }, 0.32, SKIN)), bit(new CapsuleGeometry(0.0180, 0.026, 6, 14), HIDE, { at: [s * -0.036, -0.044, -0.036], turn: [0.75, 0, s * -0.55] }, 0.32, SKIN),
    bit(lathe([[0.046, -0.016], [0.0555, -0.012], [0.0600, 0.010], [0.0650, 0.036], [0.0620, 0.039], [0.050, 0.020]], 32), HIDE, {}, 0.30, SKIN), bit(new TorusGeometry(0.0640, 0.0032, 6, 34).rotateX(Math.PI / 2), WEB, { at: [0, 0.035, 0] }, 0.2, SKIN), bit(band(0.0560, 0.014, 0.004, 32), DARK, { at: [0, -0.003, 0] }, 0.3, SKIN), ...buckle([s * 0.012, -0.003, -0.0635], [0, s * -0.18, 0], 0.42)];
  return { upper: fuse(upper), fore: fuse(fore), hand: fuse(glove) };
}
/** あし：太もも（物入れ付き）・すね（ひざ当て付き）・編み上げの長靴 */
export function legOf(s: number) {
  const thigh = [bit(tube([[-0.206, 0.052], [-0.198, 0.076], [-0.150, 0.083], [-0.080, 0.088], [-0.020, 0.091], [0.022, 0.080], [0.050, 0.046], [0.062, 0.0005]], s + 4), SUIT, {}, 0.12, CLOTH), ...pouch([s * 0.092, -0.100, 0], [0, s * -Math.PI / 2, 0], [0.080, 0.086, 0.030], '#d00000', '#f00000', CLOTH)];
  const shin = [bit(tube([[-0.142, 0.050], [-0.136, 0.072], [-0.100, 0.079], [-0.040, 0.081], [0.012, 0.079], [0.042, 0.050], [0.056, 0.0005]], s + 6), SUIT, {}, 0.12, CLOTH), bit(new SphereGeometry(0.064, 26, 18), DARK, { at: [0, -0.006, -0.044], size: [0.96, 1.04, 0.70] }, 0.30, SKIN), bit(new SphereGeometry(0.048, 22, 14), ORANGE, { at: [0, -0.004, -0.066], size: [0.94, 1.04, 0.60] }, 0.40, PAINT), ...[-0.034, 0.024].map(y => bit(band(0.0800, 0.012, 0.004, 32), DARK, { at: [0, y, 0.002] }, 0.3, SKIN))];
  const laces = [0, 1, 2, 3].flatMap(i => { const y = 0.040 - i * 0.017, z = -0.0665 - i * i * 0.0052; return [bit(new CapsuleGeometry(0.0034, 0.032, 4, 8).rotateZ(Math.PI / 2), CREAM, { at: [0, y, z], turn: [0, 0, i % 2 ? 0.16 : -0.16] }, 0.1, CLOTH), ...[-1, 1].map(k => bit(new SphereGeometry(0.0050, 10, 8), BRASS, { at: [k * 0.0215, y, z + 0.004] }, 0.7, METAL))]; });
  const boot = [bit(lathe([[0.054, -0.020], [0.0655, -0.012], [0.0675, 0.020], [0.0700, 0.050], [0.0670, 0.056], [0.056, 0.052]], 34), HIDE, {}, 0.32, SKIN), bit(new TorusGeometry(0.0640, 0.0150, 10, 34).rotateX(Math.PI / 2), CREAM, { at: [0, 0.062, 0] }, 0.1, KNIT), bit(new SphereGeometry(0.074, 30, 20), HIDE, { at: [0, -0.016, -0.034], size: [0.92, 0.70, 1.36] }, 0.32, SKIN), bit(new SphereGeometry(0.061, 26, 18), DARK, { at: [0, -0.023, -0.092], size: [1.06, 0.70, 0.92] }, 0.38, SKIN), bit(new TorusGeometry(0.0560, 0.0030, 6, 28, Math.PI).rotateX(-0.35), WEB, { at: [0, -0.018, -0.066], size: [1.08, 0.94, 1] }, 0.2, SKIN), bit(slab(0.040, 0.075, 0.012, 0.005), '#75421f', { at: [0, 0.018, -0.066], turn: [-0.30, 0, 0] }, 0.3, SKIN), ...laces,
    bit(sole(0.226, 0.138, 0.022), RUBBER, { at: [0, -0.034, -0.034] }, 0.18), bit(sole(0.230, 0.142, 0.007), '#d9c49a', { at: [0, -0.034, -0.034] }, 0.2, SKIN)];
  return { thigh: fuse(thigh), shin: fuse(shin), boot: fuse(boot) };
}
/** えり巻きの代わりの、もこもこの襟（毛は、材料の側で生やす） */
export const ruff = (tint = CREAM): BufferGeometry => fuse([bit(new TorusGeometry(0.118, 0.041, 14, 44).rotateX(Math.PI / 2), tint, { at: [0, 0.408, -0.002], size: [1.10, 0.94, 1] }, 0.12, FUR)]);
/** 4 色の毛糸の襟巻き。端は、胸の前に垂らして、ふさを付ける */
export function scarf({ at }: ReturnType<typeof torso>) {
  const stripes = (a: number) => { const k = ((a / TAU * 4) % 1 + 1) % 1 * 6; return k < 4 ? LANES[Math.floor(k)] : CREAM; }, ring = (r: number, tube_: number, place: { at: Vector3Tuple; turn: Vector3Tuple }) => Array.from({ length: 24 }, (_, i) => bit(new TorusGeometry(r, tube_ * (1 + 0.05 * (i % 2)), 12, 4, TAU / 24 * 1.02).rotateX(Math.PI / 2).rotateY(i / 24 * TAU), stripes(i / 24 * TAU), place, 0.1, KNIT));
  const down = Array.from({ length: 9 }, (_, i) => { const y = 0.350 - i * 0.026; return { y, tint: i % 5 < 4 ? LANES[i % 5] : CREAM }; });
  return fuse([...ring(0.128, 0.038, { at: [0, 0.420, -0.004], turn: [0.10, 0, 0.05] }), ...ring(0.142, 0.034, { at: [0, 0.378, -0.012], turn: [-0.05, 0, -0.07] }), ...down.map(({ y, tint }) => bit(slab(0.074, 0.0285, 0.020, 0.007), tint, { at: at(-0.070, y, 0.020), turn: [-0.05, 0.24, 0.05] }, 0.1, KNIT)), ...[-0.028, -0.014, 0, 0.014, 0.028].map(x => bit(new CapsuleGeometry(0.0052, 0.022, 4, 8), CREAM, { at: at(-0.076 + x, 0.110, 0.020), turn: [-0.05, 0, x * 3] }, 0.1, KNIT))]);
}
