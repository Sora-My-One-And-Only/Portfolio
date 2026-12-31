import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { band, bit, lathe, loft, slab, taper } from '../parts';
import { KIND } from '../weave';
import type { Kit } from './kit';

const [PAINT, CREAM, CHROME, RUBBER, DARK, LAMP] = ['#3fa69b', '#f1e6c8', '#dfe5e4', '#1c1b1c', '#14110f', '#f6e3a8'], STEEL = 0.92 + KIND.steel, LONG = 2.35;
/** 車体の輪郭：長さ x の所の、幅の半分・下の端・上の端 */
const wide = (x: number) => 0.93 * (1 - 0.15 * (Math.abs(x) / LONG) ** 4), low = (x: number) => 0.30 + 0.06 * ramp(1.4, 2.35, Math.abs(x)), high = (x: number) => x < -0.6 ? mix(0.80, 0.96, ramp(-2.35, -0.8, x)) : mix(0.96, 0.88, ramp(1.0, 2.35, x));
/** 角の丸い四角の輪。a は 0〜1 */
const ring = (a: number, n: number): [number, number] => { const t = a * Math.PI * 2, [c, s] = [Math.cos(t), Math.sin(t)]; return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)]; };
const hull = (from: number, to: number, w: (x: number) => number, y0: (x: number) => number, y1: (x: number) => number, n: number, end: number, rows = 46) => loft(rows, 40, (t, a) => { const x = mix(from, to, t), k = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** end)), [c, s] = ring(a, n), mid = (y0(x) + y1(x)) / 2; return [x, mid + (y1(x) - y0(x)) / 2 * s * mix(0.55, 1, k) * (k > 0 ? 1 : 0), -w(x) * c * k]; });
/** 尾びれ */
function fin() { const s = new Shape(); s.moveTo(0.35, 0.86); s.bezierCurveTo(1.1, 0.96, 1.7, 1.12, 2.62, 1.34); s.bezierCurveTo(2.56, 1.16, 2.44, 1.02, 2.30, 0.92); s.lineTo(2.18, 0.62); s.lineTo(0.35, 0.72); return new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -0.025); }

/** 五十年代の、尾びれの付いた車。前は -x、原点は地面。二百年後は、塗りがはげ、窓が抜け、空気が抜けている */
export function car(kit: Kit) {
  const all = kit.both(), hood = kit.both(), old = 0.62;
  all.add('enamel', bit(hull(-LONG, LONG, wide, low, high, 4.2, 18), PAINT, {}, 0.78, old), bit(hull(-2.12, 2.14, x => wide(x) + 0.006, () => 0.42, () => 0.71, 14, 30), CREAM, {}, 0.78, old), ...[-1, 1].map(s => bit(fin(), PAINT, { at: [0, 0, s * 0.83], turn: [s * 0.10, 0, 0] }, 0.78, old)));
  // 屋根と柱。窓は、広告の中にだけ、はまっている
  const roofW = (x: number) => 0.70 - 0.05 * ((x - 0.25) / 0.8) ** 2, post = (a: Vector3Tuple, b: Vector3Tuple, r: number) => bit(taper([a, [(a[0] + b[0]) / 2 + (b[0] > a[0] ? -0.02 : 0.02), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 * 1.03], b], () => r, 8, 8, 0.6), CHROME, {}, 0.8, STEEL);
  all.add('enamel', bit(hull(-0.52, 1.08, roofW, () => 1.40, () => 1.485, 5, 10, 26), CREAM, {}, 0.78, old * 0.9));
  all.add('shine', ...[-1, 1].flatMap(s => [post([-0.92, 0.95, s * 0.80], [-0.44, 1.42, s * 0.63], 0.030), post([0.42, 0.95, s * 0.82], [0.40, 1.42, s * 0.66], 0.022), post([1.42, 0.93, s * 0.76], [1.00, 1.42, s * 0.61], 0.034)]));
  all.ad.push(bit(loft(18, 36, (t, a) => { const y = mix(0.94, 1.41, t), [c, s] = ring(a, 4.5), l = mix(1.17, 0.74, t), w = mix(0.80, 0.63, t); return [mix(0.25, 0.28, t) + l * c, y, -w * s]; }), '#c4e4e6', {}, 0.6));
  // 座席の背と、ハンドル。窓が抜けた今は、外から見える
  all.add('plain', bit(slab(0.16, 0.56, 1.30, 0.07), '#8a3a2c', { at: [0.18, 1.02, 0], turn: [0, 0, -0.16] }, 0.4, KIND.leather), bit(slab(0.16, 0.50, 1.30, 0.07), '#8a3a2c', { at: [1.02, 1.00, 0], turn: [0, 0, -0.16] }, 0.4, KIND.leather), bit(new TorusGeometry(0.17, 0.014, 8, 28), '#e8dcc0', { at: [-0.42, 1.06, 0.34], turn: [0, Math.PI / 2, 0.5] }, 0.6), bit(new BoxGeometry(1.9, 0.04, 1.5), DARK, { at: [0.25, 0.935, 0] }, 0.1));
  // 前：口・縦の格子・太いめっきの緩衝器・丸い灯り
  const tube = (points: Vector3Tuple[], r: number, flat = 1) => bit(taper(points, () => r, 34, 12, flat), CHROME, {}, 0.86, STEEL);
  all.add('shine', tube([[-1.75, 0.40, -0.97], [-2.24, 0.40, -0.90], [-2.50, 0.40, -0.46], [-2.56, 0.40, 0], [-2.50, 0.40, 0.46], [-2.24, 0.40, 0.90], [-1.75, 0.40, 0.97]], 0.074, 1.25), tube([[1.85, 0.42, -0.95], [2.28, 0.42, -0.88], [2.48, 0.42, -0.4], [2.50, 0.42, 0], [2.48, 0.42, 0.4], [2.28, 0.42, 0.88], [1.85, 0.42, 0.95]], 0.066, 1.25), bit(new TorusGeometry(0.40, 0.032, 10, 44), CHROME, { at: [-2.27, 0.61, 0], turn: [0, Math.PI / 2, 0], size: [1.22, 0.36, 1] }, 0.86, STEEL),
    ...Array.from({ length: 13 }, (_, i) => bit(new CylinderGeometry(0.012, 0.012, 0.25 * Math.sqrt(1 - ((i - 6) / 7.4) ** 2), 8), CHROME, { at: [-2.27, 0.61, (i - 6) * 0.068] }, 0.8, STEEL)), ...[-1, 1].flatMap(s => [bit(new SphereGeometry(0.082, 18, 12), CHROME, { at: [-2.56, 0.44, s * 0.36], size: [1.35, 1, 1] }, 0.88, STEEL), bit(new TorusGeometry(0.115, 0.026, 10, 30), CHROME, { at: [-2.20, 0.765, s * 0.665], turn: [0, Math.PI / 2 + s * 0.12, 0] }, 0.88, STEEL),
      bit(taper([[-2.05, 0.73, s * 0.915], [-1.2, 0.755, s * 0.945], [0, 0.70, s * 0.950], [1.2, 0.665, s * 0.940], [2.1, 0.70, s * 0.885]], () => 0.017, 40, 8, 1.5), CHROME, {}, 0.86, STEEL), bit(new TorusGeometry(0.085, 0.017, 8, 24), CHROME, { at: [2.47, 1.04, s * 0.83], turn: [0, Math.PI / 2, 0] }, 0.86, STEEL)]));
  all.add('plain', bit(new CylinderGeometry(0.36, 0.36, 0.03, 34).rotateZ(Math.PI / 2), DARK, { at: [-2.25, 0.61, 0], size: [1, 0.36, 1.22] }, 0.1), ...[-1, 1].flatMap(s => [bit(new SphereGeometry(0.108, 20, 12), LAMP, { at: [-2.19, 0.765, s * 0.665], size: [0.45, 1, 1] }, 0.75), bit(new ConeGeometry(0.080, 0.26, 20).rotateZ(-Math.PI / 2), '#cf3b27', { at: [2.58, 1.04, s * 0.83] }, 0.72)]));
  // 車輪。いまは空気が抜けて、下がつぶれている
  for (const x of [-1.42, 1.40]) for (const s of [-1, 1]) {
    const at = (z: number): Vector3Tuple => [x, 0.355, s * z], turn: Vector3Tuple = [0, s > 0 ? 0 : Math.PI, 0];
    all.add('plain', bit(new CylinderGeometry(0.445, 0.445, 0.05, 40, 1, false, 0, Math.PI).rotateY(0).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2 * 0), DARK, { at: [x, 0.40, s * 0.915] }, 0.05), bit(new TorusGeometry(0.258, 0.098, 14, 40), RUBBER, { at: at(0.86), turn }, 0.22, KIND.leather), bit(new TorusGeometry(0.236, 0.034, 10, 40), CREAM, { at: at(0.936), turn, size: [1, 1, 0.35] }, 0.2));
    all.add('shine', bit(lathe([[0, 0.010], [0.05, 0.075], [0.075, 0.045], [0.15, 0.052], [0.19, 0.020], [0.205, 0]].map(([r, y]) => [r, y] as [number, number]).reverse(), 30).rotateX(Math.PI / 2), CHROME, { at: at(0.925), turn }, 0.88, STEEL));
  }
  // ボンネット。奥の端を軸に、開く。下は、暗い機関室と、小さな炉
  hood.add('enamel', bit(loft(26, 30, (t, a) => { const x = mix(0, -1.34, t), k = Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 14)), [c, s] = ring(a, 5); return [x, 0.012 + 0.030 * s * k - 0.150 * ramp(-0.2, -1.34, x) + 0.030 * (1 - c * c), 0.66 * c * k]; }), PAINT, {}, 0.78, old)); hood.add('shine', bit(taper([[-0.1, 0.075, 0], [-0.6, 0.075, 0], [-1.30, -0.055, 0]], t => 0.020 + 0.016 * Math.sin(t * Math.PI), 20, 10), CHROME, {}, 0.88, STEEL), bit(new ConeGeometry(0.036, 0.24, 14).rotateZ(Math.PI / 2), CHROME, { at: [-1.38, -0.02, 0] }, 0.88, STEEL));
  all.add('plain', bit(slab(1.24, 0.03, 1.22, 0.012), DARK, { at: [-1.44, 0.945, 0], turn: [0, 0, 0.10] }, 0.05)); all.add('shine', bit(new SphereGeometry(0.15, 22, 14), '#c8b48a', { at: [-1.30, 0.93, 0], size: [1, 0.42, 1] }, 0.6, STEEL), bit(band(0.17, 0.05), CHROME, { at: [-1.30, 0.945, 0] }, 0.8, STEEL));
  const out = all.done(), lid = hood.done(); [[out.ad, lid.ad], [out.now, lid.now]].forEach(([home, one]) => { one.position.set(-0.78, 0.985, 0); home.add(one); });
  return { ...out, /** 0〜1 で、ボンネットが開く（ほんとうの景色だけ） */ open(k: number) { lid.now.rotation.z = -clamp(k) * 0.86; }, /** 煙の出る所 */ mouth: [-1.3, 1.0, 0] as Vector3Tuple };
}
export type Car = ReturnType<typeof car>;
