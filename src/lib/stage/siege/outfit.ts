import { type BufferGeometry, BufferGeometry as Shape, BufferAttribute, CapsuleGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { band, bit, lathe, slab, sole } from '../parts';
import { tailor } from '../tailor';
import { KIND } from '../weave';

/** 隊員の身につけるものの形。色は、標志に合わせた、青みの灰と黒 */
export const [SUIT, VEST, PAD, STRAP, STEEL, BONE, GOLD, SKIN, SOLE] = ['#2f475c', '#1a2631', '#3a4853', '#6d767d', '#b4bcc2', '#eceff0', '#f6b31a', '#161e26', '#0b0e12'];
const CLOTH = KIND.canvas, HIDE = KIND.leather, METAL = 0.9 + KIND.steel;
/** 帯を締める、四角い金具 */
const buckle = (at: Vector3Tuple, turn: Vector3Tuple, size = 1) => [bit(slab(0.044 * size, 0.034 * size, 0.012 * size), STEEL, { at, turn }, 0.62, METAL), bit(slab(0.028 * size, 0.018 * size, 0.0135 * size), SOLE, { at, turn }, 0.3)];

/** 蝶ねくたい：結び目へ向かって、ひだの寄った布 */
export function bow(long: number, high: number, deep: number, rows = 16, round = 30) {
  const spot: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) { const t = j / rows, open = Math.sin(Math.min(1, t * 1.06) * Math.PI * 0.5), y = high / 2 * (0.24 + 0.76 * open ** 1.3), z = deep / 2 * (0.62 + 0.75 * Math.sin(t * Math.PI * 0.86)) * (t > 0.94 ? Math.sqrt(Math.max(0.02, 1 - ((t - 0.94) / 0.062) ** 2)) : 1); for (let i = 0; i < round; i++) { const a = i / round * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)], fold = 1 + 0.26 * Math.cos(c * 7.5) * (1 - t) ** 1.2; spot.push(t * long + 0.010 * Math.abs(c) * t, Math.sign(c) * Math.abs(c) ** 0.72 * y, Math.sign(s) * Math.abs(s) ** 0.8 * z * fold); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const [a, b, c, d] = [j * round + i, j * round + (i + 1) % round, (j + 1) * round + i, (j + 1) * round + (i + 1) % round]; index.push(a, c, b, c, d, b); }
  const end = spot.length / 3; spot.push(long * 0.985, 0, 0); for (let i = 0; i < round; i++) index.push(rows * round + i, end, rows * round + (i + 1) % round);
  const one = new Shape(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}

/** 防弾の胴着と、背のう・無線機・腰の帯・蝶ねくたい。trunk は、胴の粘土の形 */
export function kitOf(trunk: BufferGeometry): BufferGeometry[] {
  const vest = lathe([[0.150, 0.012], [0.166, 0.020], [0.176, 0.050], [0.177, 0.105], [0.172, 0.160], [0.160, 0.212], [0.140, 0.246], [0.118, 0.262], [0.108, 0.258]], 40).scale(1, 1, 0.94), front = tailor(vest), rear = tailor(vest, true), body = tailor(trunk), hind = tailor(trunk, true), cloth = (one: BufferGeometry, tint: string, place = {}) => bit(one, tint, place, 0.12, CLOTH), box = (x: number, w: number, top: number, low: number): [[number, number], [number, number]][] => [[[x - w / 2, top], [x + w / 2, top]], [[x - w / 2, low], [x + w / 2, low]]];
  const rows = [0.198, 0.172, 0.052], pouch = (x: number) => [cloth(front.patch(box(x, 0.080, 0.146, 0.058), 0.036, [12, 9]), PAD), cloth(front.patch(box(x, 0.086, 0.156, 0.112), 0.010, [7, 9], 0.036), VEST), cloth(front.patch(box(x, 0.020, 0.122, 0.092), 0.005, [5, 5], 0.046), STRAP)];
  return [
    ...rows.map(y => cloth(front.patch(box(0, 0.262, y + 0.009, y - 0.009), 0.0045, [4, 34]), PAD)), ...rows.slice(0, 2).map(y => cloth(rear.patch(box(0, 0.262, y + 0.009, y - 0.009), 0.0045, [4, 30]), PAD)), ...[-0.090, 0, 0.090].flatMap(pouch),
    // 腰の帯と、留め金・肩の帯（前から、肩ごしに、うしろへ）
    cloth(band(0.160, 0.040, 0.010), SOLE, { at: [0, 0.006, 0], size: [1, 1, 0.94] }), ...buckle([0, 0.006, -0.163], [0, 0, 0], 1.25), ...[-1, 1].flatMap(s => { const x = (a: number, b: number): [number, number] => (s < 0 ? [-b, -a] : [a, b]), strap = (tool: typeof body, ys: number[]) => cloth(tool.patch(ys.map(y => { const [l, r] = x(0.074, 0.114); return [[l, y], [r, y]] as [[number, number], [number, number]]; }), 0.012, [14, 6], 0.004), STRAP); return [strap(body, [0.286, 0.268, 0.245, 0.215]), strap(hind, [0.286, 0.262, 0.225])]; }), ...[-1, 1].flatMap(s => buckle([s * 0.094, 0.216, -0.146], [-0.40, s * -0.30, 0], 0.95)),
    // 背のう：ふた・締め帯・脇の袋。肩に、無線機と、うさぎのしるし
    cloth(slab(0.196, 0.178, 0.092, 0.030), PAD, { at: [0, 0.130, 0.190] }), cloth(slab(0.206, 0.066, 0.106, 0.028), VEST, { at: [0, 0.212, 0.190] }), ...[-0.052, 0.052].flatMap(x => [cloth(slab(0.020, 0.150, 0.008, 0.003), STRAP, { at: [x, 0.134, 0.239] }), ...buckle([x, 0.150, 0.246], [0, 0, 0], 0.7)]), ...[-1, 1].map(s => cloth(slab(0.040, 0.092, 0.066, 0.016), VEST, { at: [s * 0.110, 0.100, 0.186] })),
    bit(slab(0.050, 0.086, 0.034, 0.008), SOLE, { at: [0.142, 0.150, -0.112], turn: [-0.1, -0.78, 0] }, 0.35), bit(new CylinderGeometry(0.0055, 0.0042, 0.22, 8), SOLE, { at: [0.156, 0.296, -0.104], turn: [0, 0, -0.10] }, 0.35), bit(slab(0.030, 0.010, 0.008), '#d9661f', { at: [0.152, 0.179, -0.122], turn: [-0.1, -0.78, 0] }, 0.3), cloth(front.patch(box(-0.130, 0.040, 0.190, 0.160), 0.006, [6, 6], 0.003), '#d9661f'),
    ...[-1, 1].map(s => cloth(bow(0.112, 0.116, 0.040), BONE, { at: [s * 0.012, 0.214, -0.200], turn: [0.10, s > 0 ? 0.16 : Math.PI - 0.16, 0] })), cloth(slab(0.036, 0.048, 0.042, 0.013), '#d3d9dc', { at: [0, 0.214, -0.204], turn: [0.10, 0, 0] }),
    cloth(vest, VEST),
  ];
}

/** 防毒の面：めがね・吸い口の缶・口もとの金具・頭の帯。lens は、光る黄色いばってん */
export function maskOf(): { parts: BufferGeometry[]; lens: BufferGeometry[] } {
  const goggle = (s: number) => { const turn: Vector3Tuple = [0, s * -0.42, 0], out = (r: number): Vector3Tuple => [s * (0.108 + 0.41 * r), 0.040, -0.214 - 0.91 * r], ring = (rows: [number, number][]) => lathe(rows, 40).rotateX(-Math.PI / 2); return [
    bit(ring([[0.078, -0.030], [0.106, -0.030], [0.104, -0.010], [0.096, 0.012], [0.092, 0.022], [0.078, 0.022]]), SKIN, { at: out(0), turn }, 0.42, HIDE), bit(ring([[0.070, 0.016], [0.092, 0.016], [0.0945, 0.022], [0.0945, 0.036], [0.091, 0.041], [0.078, 0.041], [0.073, 0.034], [0.070, 0.030]]), STEEL, { at: out(0), turn }, 0.66, METAL), bit(new SphereGeometry(0.076, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.16, 1).rotateX(-Math.PI / 2), '#070b10', { at: out(0.026), turn }, 0.98),
    ...[0.6, 2.2, 3.75, 5.3].map(a => bit(new CylinderGeometry(0.0052, 0.0052, 0.008, 10).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.0845, Math.sin(a) * 0.0845, 0), STEEL, { at: out(0.041), turn }, 0.72, METAL))]; };
  const lens = [-1, 1].flatMap(s => [-1, 1].map(k => bit(slab(0.112, 0.021, 0.010, 0.0045), GOLD, { at: [s * (0.108 + 0.41 * 0.040), 0.040, -0.214 - 0.91 * 0.040], turn: [0, s * -0.42, k * 0.785] }, 0.3))), at: Vector3Tuple = [0.150, -0.135, -0.205], turn: Vector3Tuple = [Math.PI / 2 + 0.42, 0, -0.62];
  const ribs = [-0.022, -0.008, 0.006, 0.020].flatMap(y => [[0.0675, y - 0.004], [0.0675, y + 0.003], [0.0625, y + 0.005], [0.0625, y + 0.008]] as [number, number][]), can = lathe([[0, -0.050], [0.050, -0.050], [0.0625, -0.044], [0.0655, -0.036], [0.0625, -0.030], ...ribs, [0.0625, 0.036], [0.044, 0.050], [0.040, 0.072], [0, 0.072]], 36);
  return { lens, parts: [...goggle(-1), ...goggle(1), bit(can, SKIN, { at, turn }, 0.40), bit(new TorusGeometry(0.050, 0.0085, 10, 36).rotateX(Math.PI / 2).translate(0, -0.051, 0), STEEL, { at, turn }, 0.66, METAL), ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 1.047; return bit(new CylinderGeometry(0.0082, 0.0082, 0.004, 12).translate(i ? Math.cos(a) * 0.026 : 0, -0.0506, i ? Math.sin(a) * 0.026 : 0), '#020304', { at, turn }, 0.1); }),
    // 口もと：革の当て・前歯・鼻の金具
    bit(slab(0.118, 0.092, 0.040, 0.018), VEST, { at: [0, -0.128, -0.262], turn: [0.22, 0, 0] }, 0.40, HIDE), bit(slab(0.094, 0.070, 0.026, 0.008), STRAP, { at: [0, -0.128, -0.274], turn: [0.22, 0, 0] }, 0.5, 0.6 + KIND.steel), ...[-1, 1].flatMap(s => [0.0165, -0.0165].map(y => bit(slab(0.036, 0.029, 0.016, 0.006), BONE, { at: [s * 0.0195, -0.128 + y, -0.287 + y * 0.2], turn: [0.22, 0, 0] }, 0.6))), bit(slab(0.050, 0.030, 0.030, 0.011), SKIN, { at: [0, -0.058, -0.276], turn: [0.18, 0, 0] }, 0.6, HIDE),
    // 頭の帯：横に 1 本、頭ごしに 1 本
    bit(band(0.256, 0.032, 0.008, 60), STRAP, { at: [0, 0.048, 0.006], size: [1.02, 1, 0.965] }, 0.14, CLOTH), bit(band(0.243, 0.034, 0.008, 46, Math.PI * 0.55, Math.PI * 0.95).rotateZ(Math.PI / 2), STRAP, { at: [0, 0.004, 0.004] }, 0.14, CLOTH), ...[-1, 1].flatMap(s => buckle([s * 0.236, 0.048, -0.122], [0, s * -1.10, 0], 1.05))] };
}

/** うで（上・前うで・手袋）と、あし（もも・すね・長靴） */
export const armOf = (s: number, upper: number, fore: number) => [
  [bit(lathe([[0.040, -upper - 0.020], [0.051, -upper], [0.055, -upper * 0.72], [0.0545, -upper * 0.30], [0.056, 0.0], [0.048, 0.030], [0.028, 0.050], [0.001, 0.055]], 24), SUIT, {}, 0.12, CLOTH), bit(band(0.0545, 0.040, 0.005, 28), VEST, { at: [0, -0.062, 0] }, 0.12, CLOTH), bit(slab(0.012, 0.038, 0.040, 0.005), '#d9661f', { at: [s * 0.058, -0.062, 0] }, 0.12, CLOTH)],
  [bit(new SphereGeometry(0.0515, 20, 16), SUIT, {}, 0.12, CLOTH), bit(lathe([[0.036, -fore + 0.010], [0.0455, -fore + 0.014], [0.0475, -fore * 0.60], [0.0505, -0.030], [0.050, 0.010]], 24), SUIT, {}, 0.12, CLOTH), bit(new SphereGeometry(0.047, 22, 16).scale(1, 1.18, 0.62), PAD, { at: [0, -0.004, -0.032] }, 0.46), bit(new SphereGeometry(0.030, 18, 14).scale(1, 1.25, 0.60), SOLE, { at: [0, -0.004, -0.050] }, 0.52), bit(band(0.0505, 0.018, 0.004, 26), SOLE, { at: [0, -0.034, 0] }, 0.12, CLOTH), bit(lathe([[0.046, -fore + 0.006], [0.0535, -fore + 0.010], [0.0550, -fore + 0.040], [0.0535, -fore + 0.058], [0.046, -fore + 0.060]], 26), SKIN, {}, 0.36, HIDE), bit(band(0.0545, 0.016, 0.004, 26), STRAP, { at: [0, -fore + 0.034, 0] }, 0.12, CLOTH)],
  [bit(new SphereGeometry(0.057, 22, 16), SKIN, { at: [0, -0.018, 0], size: [1, 1.14, 0.92] }, 0.36, HIDE), bit(new CapsuleGeometry(0.0205, 0.024, 6, 12), SKIN, { at: [s * -0.036, -0.008, -0.036], turn: [0.55, 0, s * 0.35] }, 0.36, HIDE), bit(slab(0.024, 0.036, 0.066, 0.010), PAD, { at: [s * 0.046, -0.018, 0.0], turn: [0, 0, s * 0.10] }, 0.46), ...[-0.022, 0, 0.022].map(z => bit(new CapsuleGeometry(0.0075, 0.016, 4, 8), SOLE, { at: [s * 0.058, -0.018, z] }, 0.5))],
] as const;
export const legOf = (s: number, thigh: number, shin: number) => [
  [bit(lathe([[0.050, -thigh - 0.020], [0.064, -thigh], [0.069, -thigh * 0.70], [0.071, -0.040], [0.066, 0.010], [0.050, 0.040], [0.026, 0.058], [0.001, 0.063]], 26), SUIT, {}, 0.12, CLOTH), bit(slab(0.028, 0.086, 0.076, 0.012), SUIT, { at: [s * 0.070, -0.098, 0.004] }, 0.12, CLOTH), bit(slab(0.032, 0.030, 0.082, 0.010), VEST, { at: [s * 0.072, -0.062, 0.004] }, 0.12, CLOTH), bit(slab(0.006, 0.012, 0.020), STEEL, { at: [s * 0.089, -0.072, 0.004] }, 0.6, METAL)],
  [bit(new SphereGeometry(0.0635, 22, 16), SUIT, {}, 0.12, CLOTH), bit(lathe([[0.050, -shin + 0.050], [0.060, -shin + 0.056], [0.0625, -shin * 0.55], [0.062, 0.010]], 26), SUIT, {}, 0.12, CLOTH), bit(new SphereGeometry(0.058, 24, 18).scale(1, 1.16, 0.62), PAD, { at: [0, -0.006, -0.040] }, 0.48), bit(new SphereGeometry(0.038, 20, 16).scale(1, 1.22, 0.60), SOLE, { at: [0, -0.006, -0.062] }, 0.54), ...[-0.040, 0.030].map(y => bit(band(0.0625, 0.014, 0.004, 28), SOLE, { at: [0, y, 0] }, 0.12, CLOTH)), bit(lathe([[0.040, -shin - 0.018], [0.0545, -shin - 0.010], [0.0555, -shin + 0.040], [0.0640, -shin + 0.066], [0.0660, -shin + 0.080], [0.0610, -shin + 0.086], [0.052, -shin + 0.080]], 28), SKIN, {}, 0.40, HIDE)],
  [bit(new CapsuleGeometry(0.0565, 0.078, 8, 20).rotateX(Math.PI / 2), SKIN, { at: [0, -0.001, -0.036], size: [1, 0.86, 1] }, 0.42, HIDE), bit(new SphereGeometry(0.0545, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), PAD, { at: [0, -0.012, -0.080], size: [1.03, 0.80, 0.98] }, 0.44, HIDE), ...[0, 1, 2, 3].map(i => bit(new CapsuleGeometry(0.0036, 0.044, 4, 8).rotateZ(Math.PI / 2 + (i % 2 ? 0.16 : -0.16)), STRAP, { at: [0, 0.041 + (3 - i) * 0.010, -0.066 + (3 - i) * 0.015] }, 0.2)), bit(sole(0.196, 0.104, 0.024), SOLE, { at: [0, -0.030, -0.040] }, 0.2)],
] as const;
