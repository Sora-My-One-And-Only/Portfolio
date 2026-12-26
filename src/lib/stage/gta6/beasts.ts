import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DynamicDrawUsage, Group, SphereGeometry, Vector3 } from 'three';
import { clay, type Lump } from '../clay';
import { part, weld } from '../forge';
import { mix } from '../maths';
import { shades } from './crew';
import { PLUM, solid, tone } from './paint';

type Rest = () => Promise<void>;
/** 曲がり方を毎コマ変えられる、太さの変わるホース（首） */
function hose(rings: number, sides: number, radius: (s: number) => number, color: (s: number) => string) {
  const shape = new BufferGeometry(), many = (rings + 1) * (sides + 1), at = new BufferAttribute(new Float32Array(many * 3), 3).setUsage(DynamicDrawUsage), n = new BufferAttribute(new Float32Array(many * 3), 3).setUsage(DynamicDrawUsage), ink = new Float32Array(many * 3), index: number[] = [], c = new Color(), curve = new CatmullRomCurve3(), [p, t, side, up] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= sides; i++) { c.set(color(j / rings)); ink.set([c.r, c.g, c.b], (j * (sides + 1) + i) * 3); if (j < rings && i < sides) { const a = j * (sides + 1) + i, b = a + sides + 1; index.push(a, a + 1, b, a + 1, b + 1, b); } }
  shape.setAttribute('position', at); shape.setAttribute('normal', n); shape.setAttribute('soft', n); shape.setAttribute('color', new BufferAttribute(ink, 3)); shape.setIndex(index);
  return { shape, set(points: Vector3[]) {
    curve.points = points; for (let j = 0; j <= rings; j++) { const s = j / rings, r = radius(s); curve.getPoint(s, p); curve.getTangent(s, t); side.set(1, 0, 0).addScaledVector(t, -t.x).normalize(); up.crossVectors(t, side); for (let i = 0; i <= sides; i++) { const a = i / sides * Math.PI * 2, [x, y] = [Math.cos(a), Math.sin(a)], k = j * (sides + 1) + i; n.setXYZ(k, side.x * x + up.x * y, side.y * x + up.y * y, side.z * x + up.z * y); at.setXYZ(k, p.x + n.getX(k) * r, p.y + n.getY(k) * r, p.z + n.getZ(k) * r); } }
    at.needsUpdate = n.needsUpdate = true; shape.boundingSphere = null; return t;
  } };
}

/** フラミンゴ 1 羽。前は +z、原点は水面 */
export async function flock(rest: Rest) {
  const pink = '#ff7fa6', body = await clay([{ a: [0, 0, 0], r: 0.33, size: [0.80, 0.86, 1.22], color: pink }, { a: [0, 0.07, -0.40], r: 0.17, size: [0.7, 0.55, 1.5], color: '#ff5c92', k: 0.12 }, { a: [0, 0.10, 0.34], r: 0.15, color: pink, k: 0.14 }, { a: [0.235, 0.03, -0.08], r: 0.25, size: [0.30, 0.74, 1.34], turn: [0.16, 0, 0], color: '#ff5c92', k: 0.03, twin: true }, { a: [0.225, -0.05, -0.36], r: 0.13, size: [0.32, 0.45, 1.5], turn: [0.30, 0, 0], color: '#7a2350', k: 0.03, twin: true }], 0.030, rest);
  const skull = weld([part(new SphereGeometry(0.112, 18, 14), pink, { size: [0.88, 0.96, 1.18] }), ...[-1, 1].map(s => part(new SphereGeometry(0.021, 10, 8), PLUM, { at: [s * 0.090, 0.022, 0.050] }))]), beak = await clay([{ a: [0, -0.012, 0.085], b: [0, -0.050, 0.225], r: 0.062, r2: 0.050, color: '#ffe9d8' }, { a: [0, -0.056, 0.232], b: [0, -0.150, 0.265], r: 0.050, r2: 0.022, color: PLUM, k: 0.02 }], 0.016, rest);
  const leg = weld([part(new CylinderGeometry(0.018, 0.020, 1.10, 8), '#ff5c92', { at: [0, -0.55, 0] }), part(new SphereGeometry(0.036, 10, 8), '#e0447c', { at: [0, -0.50, 0] })]), matte = tone('MATTE');
  const wet = tone('MATTE', { wade: true });
  return (mirrored = false) => {
    const root = new Group(), top = new Group(), neck = hose(22, 10, s => mix(0.098, 0.052, s), () => pink), pose = { y: 0.94, s: 0 }, points = Array.from({ length: 5 }, () => new Vector3()), tip = new Vector3(), legs = [-1, 1].map(s => { const one = solid(leg, wet, !mirrored); one.position.set(s * 0.10, 0.96, -0.04); root.add(one); return one; }), trunk = solid(body, matte, !mirrored), hoseMesh = solid(neck.shape, matte, !mirrored); trunk.position.y = 1.05; top.add(solid(skull, matte, !mirrored), solid(beak, matte, !mirrored)); hoseMesh.frustumCulled = false; root.add(trunk, hoseMesh, top);
    return { root, legs, trunk, /** stretch：0 はゆったりした S、1 は、びっくりして伸びきった首。turn・nod は、頭の向き */ bend(stretch: number, turn: number, nod: number, sway: number) {
      const up = mix(0.62, 1.06, stretch), loop = mix(0.26, 0.03, stretch); points[0].set(0, 1.13, 0.30); points[1].set(sway * 0.2, 1.10 + up * 0.22, 0.44 + loop * 0.62); points[2].set(sway * 0.5, 1.13 + up * 0.56, 0.36 - loop * 0.12); points[3].set(sway * 0.8, 1.13 + up * 0.86, 0.24 - loop * 0.40 + stretch * 0.08); points[4].set(sway, 1.13 + up, 0.36 - loop * 0.05); neck.set(points); tip.copy(points[4]); top.position.copy(tip).add(d.set(0, 0.035, 0.045)); top.rotation.set(nod, turn, 0); pose.s = stretch;
    } };
  };
}
const d = new Vector3();

/** プールに浮かんだワニ。前は +z、原点は水面 */
export async function gator(rest: Rest) {
  const [skin, dark, pale] = ['#4d9a4a', '#2f7146', '#dfe39a'], ridges: Lump[] = Array.from({ length: 11 }, (_, i) => { const z = 0.42 - i * 0.215, x = Math.max(0.035, 0.115 - Math.max(0, i - 4) * 0.014); return { a: [x + (i > 6 ? Math.sin((i - 6) * 0.75) * 0.05 : 0), 0.205 - Math.max(0, i - 4) * 0.022, z], r: 0.052 - i * 0.0018, size: [0.8, 1.15, 1.25], color: dark, k: 0.02, twin: true } as Lump; });
  const body = await clay([{ a: [0, 0, 0.36], b: [0, 0, -0.52], r: 0.275, r2: 0.265, size: [1, 1, 1], color: skin }, { a: [0.13, -0.03, 0.05], r: 0.27, size: [0.95, 0.72, 1.5], color: skin, k: 0.1, twin: true }, { a: [0, -0.02, -0.50], b: [0.05, -0.02, -1.15], r: 0.25, r2: 0.165, color: skin, k: 0.1 }, { a: [0.05, -0.02, -1.15], b: [-0.08, -0.02, -1.75], r: 0.165, r2: 0.10, color: skin, k: 0.08 }, { a: [-0.08, -0.02, -1.75], b: [0.16, -0.02, -2.30], r: 0.10, r2: 0.03, color: skin, k: 0.06 },
    { a: [0.32, -0.06, 0.32], b: [0.60, -0.08, 0.55], r: 0.095, r2: 0.075, color: skin, k: 0.06, twin: true }, { a: [0.60, -0.08, 0.55], b: [0.66, -0.08, 0.72], r: 0.075, r2: 0.05, color: skin, k: 0.04, twin: true }, { a: [0.30, -0.06, -0.42], b: [0.62, -0.08, -0.52], r: 0.105, r2: 0.08, color: skin, k: 0.06, twin: true }, { a: [0, 0.03, 0.52], r: 0.255, size: [1, 0.80, 1.05], color: skin, k: 0.08 }, ...ridges], 0.044, rest); await rest();
  const jaw = await clay([{ a: [0, 0, 0.42], box: [0.125, 0.012, 0.44], r: 0.065, color: skin }, { a: [0, 0.01, 0.88], r: 0.165, size: [1.12, 0.52, 0.72], color: skin, k: 0.06 }, { a: [0, 0.03, 0.02], r: 0.215, size: [1, 0.55, 0.9], color: skin, k: 0.1 }, { a: [0.075, 0.085, 0.93], r: 0.045, color: dark, k: 0.03, twin: true }, { a: [0.130, 0.120, 0.05], r: 0.092, color: skin, k: 0.05, twin: true }], 0.034, rest);
  // 下あご：ふだんは上あごに付いて動き、かみつくときだけ開く
  const under = await clay([{ a: [0, -0.095, 0.36], box: [0.120, 0.016, 0.46], r: 0.052, color: pale }, { a: [0, -0.10, 0.80], r: 0.135, size: [1.05, 0.42, 0.70], color: pale, k: 0.05 }], 0.036, rest);
  const teeth = weld([-1, 1].flatMap(s => Array.from({ length: 7 }, (_, i) => part(new ConeGeometry(0.022, 0.075, 6), '#fff6e2', { at: [s * (0.165 + (i > 4 ? 0.012 : 0)), -0.055, 0.24 + i * 0.105], turn: [Math.PI, 0, 0] })))), eyes = weld([-1, 1].flatMap(s => [part(new SphereGeometry(0.060, 14, 10), '#ffd35c', { at: [s * 0.150, 0.160, 0.105] }), part(new SphereGeometry(0.030, 10, 8), PLUM, { at: [s * 0.158, 0.176, 0.150], size: [0.55, 1.2, 1] })]));
  const root = new Group(), head = new Group(), chin = new Group(), matte = tone('MATTE'), cool = await shades(rest, false); head.position.set(0, 0.055, 0.50); head.add(solid(jaw, matte), solid(teeth, matte, false), solid(eyes, matte, false), cool, chin); chin.add(solid(under, matte)); cool.scale.setScalar(0.98); cool.position.set(0, 0.190, -0.200); root.add(solid(body, tone('MATTE')), head);
  return { root, head, chin, cool };
}
