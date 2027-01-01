import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crown, tuft } from './leaves';
import { blob, CANDY, CHROME, GLOSS, join, LEAF, paint, RUBBER, spin, STONE, tube, VINYL } from './shapes';
import { CABLE, JOINT, LED, SEAL, SHELL, SILVER } from './studio';

type Spot = [number, number, number];
const SUN = '#ffc400', BARK = '#6d5257', [A, B] = [new Color(), new Color()];
/** 2 つの色の間。k が 0 なら a、1 なら b */
const blend = (a: string, b: string, k: number) => A.set(a).lerp(B.set(b), Math.min(1, Math.max(0, k))).clone();

/** ねじれた幹の、1 本の筋の通り道。turn は、はじめの向き */
const strand = (turn: number, out: number): Spot[] => Array.from({ length: 7 }, (_, i) => { const t = i / 6, a = turn + t * 2.5, r = (0.085 - 0.04 * t + 0.07 * (1 - t) ** 5) * out; return [Math.cos(a) * r, -0.15 + 1.42 * t, Math.sin(a) * r]; });
/** まるい木。幹は、ねじれた太い縄で、すき間に青い灯りの線が通る。実は、まるい葉を重ねた玉 */
const tree = (deep: string, fresh: string) => () => join(
  ...[0, 1, 2, 3].map(i => paint(tube(strand(i * Math.PI / 2, 1), t => 0.078 - 0.03 * t, { seg: 14, round: 8 }), (_, y) => blend('#4a373f', BARK, y * 1.4 + 0.3), VINYL)),
  ...[0.5, 2.5].map(i => paint(tube(strand(i * Math.PI / 2, 1.5), () => 0.016, { seg: 14, round: 6 }), LED)),
  paint(tube([[0.02, 0.86, 0.02], [0.3, 1.0, 0.1], [0.52, 1.12, 0.17]], t => 0.045 - 0.012 * t, { seg: 8, round: 7 }), BARK, VINYL), paint(tube([[-0.02, 0.8, 0.02], [-0.28, 0.94, 0.06], [-0.48, 1.06, 0.1]], t => 0.038 - 0.01 * t, { seg: 8, round: 7 }), BARK, VINYL),
  crown(0.64, [0, 1.75, 0], 0.2, deep, fresh), crown(0.29, [0.55, 1.2, 0.18], 0.15, deep, fresh), crown(0.19, [-0.5, 1.12, 0.1], 0.12, deep, fresh));

/** 縦の畝。まわりを many 本の山に分け、谷を暗くする */
function ribbed(shape: BufferGeometry, many: number, depth: number, low: string, high: string) {
  const p = shape.attributes.position;
  const ridge = (x: number, z: number) => 0.5 + 0.5 * Math.cos(Math.atan2(z, x) * many);
  paint(shape, (x, y, z) => blend(low, high, ridge(x, z) * (0.62 + 0.38 * Math.min(1, Math.max(0, y)))), VINYL);
  for (let i = 0; i < p.count; i++) { const k = 1 - depth * (1 - ridge(p.getX(i), p.getZ(i))); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
  shape.computeVertexNormals();
  return shape;
}
const spikes = (x: number, y0: number, y1: number, r: number, rows: number, many: number) => Array.from({ length: rows * many }, (_, i) => { const a = i % many / many * Math.PI * 2, y = y0 + (y1 - y0) * (Math.floor(i / many) + 0.5) / rows; return paint(blob(0.022, 0.022, 0.022, 2, 6).translate(x + Math.cos(a) * r, y, Math.sin(a) * r), '#fff6e0', VINYL); });

/** 割れて、角の取れた石。平らな面がいくつもあり、上ほど明るい */
function rock([rx, ry, rz]: Spot, at: Spot, seed: number) {
  const raw = blob(rx, ry, rz, 2.6, 22);
  raw.deleteAttribute('normal');
  const shape = mergeVertices(raw, 1e-4), p = shape.attributes.position, v = new Vector3();
  const cuts = Array.from({ length: 11 }, (_, i) => ({ n: new Vector3(spin(seed + i) - 0.5, spin(seed + i + 20) - 0.3, spin(seed + i + 40) - 0.5).normalize(), d: 0.7 + spin(seed + i + 60) * 0.2 }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divide(SIZE.set(rx, ry, rz));
    for (const { n, d } of cuts) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over * 0.9); }
    v.multiply(SIZE); p.setXYZ(i, v.x, v.y, v.z);
  }
  shape.computeVertexNormals();
  return paint(shape, (_, y) => blend('#5f5c7c', '#b7b4cf', 0.5 + y / ry * 0.62), STONE).translate(...at);
}
const SIZE = new Vector3();

/** とがった結晶。6 つの平らな面が、別々に光る。根もとは深い青で、先は自分で光る */
function crystal(r: number, high: number, lean: number, [x, y, z]: Spot, seed: number) {
  const ring = (level: number, k: number) => Array.from({ length: 6 }, (_, i) => { const a = (i + spin(seed) * 0.6) / 6 * Math.PI * 2; return new Vector3(Math.cos(a) * r * k, level, Math.sin(a) * r * k); });
  const [foot, neck, tip] = [ring(-0.2, 0.7), ring(high * (0.58 + spin(seed + 1) * 0.1), 1), new Vector3((spin(seed + 2) - 0.5) * r * 0.6, high, (spin(seed + 3) - 0.5) * r * 0.6)];
  const at = foot.flatMap((a, i) => { const j = (i + 1) % 6; return [a, neck[i], foot[j], foot[j], neck[i], neck[j], neck[i], tip, neck[j]]; }), shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at.flatMap(p => p.toArray())), 3));
  shape.setIndex(at.map((_, i) => i));
  paint(shape, (_, level) => blend('#062a9c', '#2ce0ff', level / high * 1.05), [0, 0.07, 1]).rotateZ(lean).translate(x, y, z).computeVertexNormals();
  return shape;
}

const petal = (i: number) => paint(blob(0.072, 0.155, 0.03, 2.2, 12).translate(0, 0.18, 0).rotateX(-0.14), (_, y) => blend('#ffd9ea', '#ffffff', (y - 0.06) / 0.14), LEAF).rotateZ(i / 8 * Math.PI * 2).translate(0, 0.6, 0.06 + (i % 2) * 0.012);
/** 蛇腹の管と、両端の台 */
const hose = (line: Spot[], r: number, ribs: number, feet: [number, number][]) => join(paint(tube(line, () => r, { seg: 56, round: 14, ribs }), CABLE, VINYL),
  ...feet.flatMap(([x, z]) => [paint(blob(r * 2, r, r * 2, 3.4, 18).translate(x, 0.02, z), SHELL), paint(blob(r * 1.3, r * 0.34, r * 1.3, 3, 16).translate(x, 0.02 + r, z), SEAL, RUBBER)]));

/** 地面に生えている物・置いてある物の形 */
export const KINDS: Record<string, () => BufferGeometry> = {
  tree: tree('#7d0f2c', '#ff4058'), lemon: tree('#a85600', '#ffcf2e'),
  tuft: () => tuft([[-0.1, 0.44, 0.5, 0.5], [-0.02, 0.62, 0.22, -0.3], [0.06, 0.52, -0.3, 0.2], [0.13, 0.4, 0.6, -0.9], [0.02, 0.36, 0.7, 1.5]], '#0c6a1e', '#63cf2b'),
  daisy: () => join(paint(tube([[0, -0.05, 0], [0.02, 0.3, 0], [0, 0.57, 0.04]], () => 0.026, { seg: 7, round: 7 }), '#2c9a2a', LEAF), ...Array.from({ length: 8 }, (_, i) => petal(i)),
    paint(blob(0.1, 0.1, 0.06, 2, 14).translate(0, 0.6, 0.085), SUN, VINYL), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.026 * Math.sqrt(i); return paint(blob(0.02, 0.02, 0.016, 2, 6).translate(Math.cos(a) * r, 0.6 + Math.sin(a) * r, 0.142 - r * 0.16), '#ff9d0a', VINYL); })),
  cactus: () => join(ribbed(blob(0.32, 0.8, 0.32, 2.6, 48).translate(0, 0.72, 0), 9, 0.13, '#0b6a4a', '#35cf86'), ...[[[0.2, 0.6, 0], [0.52, 0.62, 0], [0.55, 1.05, 0]], [[-0.2, 0.85, 0], [-0.48, 0.86, 0], [-0.5, 1.2, 0]]].map((line, i) => paint(tube(line as Spot[], () => 0.13 - i * 0.02, { seg: 14, round: 12 }), (_, y) => blend('#118557', '#35cf86', (y - 0.5) * 1.6), VINYL)),
    ...spikes(0, 0.22, 1.3, 0.318, 5, 9), ...[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map(a => paint(blob(0.05, 0.085, 0.03, 2, 8).translate(0, 0.07, 0).rotateX(0.75).rotateY(a).translate(0, 1.5, 0), (_, y) => blend('#ff3f78', '#ffb3c9', (y - 1.52) * 11), LEAF))),
  // 珊瑚：枝分かれした、まるい管。根もとは濃く、先ほど明るい。まわりに、小さな粒
  coral: () => join(...([[[0, -0.2, 0], [0.04, 0.5, 0], [-0.02, 1.16, 0]], [[0.02, 0.28, 0], [0.4, 0.5, 0.06], [0.46, 0.98, 0.08]], [[0, 0.42, 0], [-0.34, 0.62, -0.04], [-0.42, 0.94, -0.02]]] as Spot[][]).flatMap((line, i) => {
    const thick = [0.2, 0.15, 0.13][i], tip = line[2];
    return [paint(tube(line, t => thick * (1 - t * 0.12), { seg: 16, round: 14 }), (_, y) => blend('#c01451', '#ff7f9f', y * 0.95), VINYL), paint(blob(thick * 1.16, thick * 1.02, thick * 1.16, 2.3, 16).translate(...tip), '#ffe3ea', VINYL)];
  }), ...Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, y = 0.06 + i % 15 * 0.062; return paint(blob(0.028, 0.028, 0.028, 2, 7).translate(Math.cos(a) * 0.19 + 0.03, y, Math.sin(a) * 0.19), '#ffb9cb', VINYL); })),
  gem: () => join(crystal(0.24, 1.22, 0.04, [0, 0, 0], 3), crystal(0.15, 0.78, -0.5, [0.16, 0, 0.05], 11), crystal(0.13, 0.62, 0.55, [-0.14, 0, 0.08], 23), crystal(0.09, 0.4, -0.95, [0.24, 0, 0.16], 31), crystal(0.08, 0.34, 0.2, [-0.02, 0, 0.26], 47)),
  stone: () => join(rock([0.5, 0.4, 0.44], [0, 0.12, 0], 3), rock([0.27, 0.22, 0.25], [0.46, 0.05, 0.16], 17)),
  stud: () => join(paint(blob(0.32, 0.1, 0.32, 4, 24).translate(0, 0.03, 0), SHELL), paint(blob(0.225, 0.03, 0.225, 3.2, 22).translate(0, 0.118, 0), SILVER, CHROME), paint(blob(0.18, 0.1, 0.18, 3.6, 20).translate(0, 0.1, 0), JOINT, CANDY)),
  lamp: () => join(paint(tube([[0, -0.1, 0], [0, 0.6, 0], [0, 1.1, 0]], () => 0.05, { seg: 6, round: 10 }), SHELL), paint(blob(0.12, 0.05, 0.12, 3, 14).translate(0, 0.02, 0), SEAL, RUBBER), paint(blob(0.2, 0.24, 0.2, 2.4, 20).translate(0, 1.3, 0), LED, GLOSS), paint(blob(0.17, 0.05, 0.17, 3, 16).translate(0, 1.07, 0), SILVER, CHROME)),
  loop: () => hose([[-1.1, -0.35, 0], [-0.86, 0.5, 0], [0, 0.98, 0.1], [0.78, 0.5, 0.1], [1.05, -0.35, 0]], 0.125, 22, [[-1.05, 0], [1.02, 0.05]]),
  coil: () => hose([[-0.96, -0.3, 0], [-0.78, 0.34, 0.04], [-0.42, 0.58, 0], [-0.06, 0.32, 0.12], [0.3, 0.24, 0.1], [0.66, 0.38, 0], [0.94, -0.3, -0.06]], 0.105, 21, [[-0.88, 0], [0.86, -0.08]]),
};
