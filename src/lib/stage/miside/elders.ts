import { BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { bit } from '../parts';
import { KIND } from '../weave';
import { discard, shaded } from './carts';
import type { Looks } from './looks';
import { C } from './tones';

/** 戸棚の中に押しこまれている、前の版の彼女たち：四角い画素の子・角ばった多角形の子・編みぐるみの子。原点は、戸棚の床の真ん中で、手前が +z */
export function elders(looks: Looks) {
  const all = new Group(), one = (x: number, z: number, turn: Vector3Tuple) => { const g = new Group(); g.position.set(x, 0, z); g.rotation.set(...turn); all.add(g); return g; }, INK = '#241428';
  // 四角い画素の子
  const u = 0.0155, a = one(-0.30, 0.02, [0, 0.20, 0.03]), px = (x: number, y: number, z: number, w: number, h: number, d: number, hex: string) => bit(new BoxGeometry(w * u, h * u, d * u), hex, { at: [x * u, y * u, z * u] }, 0.2);
  shaded(a, looks.candy, px(0, 5, 0, 10, 8, 8, '#efe6e2'), px(-3, 10.2, 0, 2, 3, 2, '#efe6e2'), px(3, 10.2, 0, 2, 3, 2, '#efe6e2'), px(-3, 10, 1.1, 1, 2, 0.4, '#e98aa0'), px(3, 10, 1.1, 1, 2, 0.4, '#e98aa0'), px(-2.5, 5.6, 4.1, 2, 2, 0.5, INK), px(2.5, 5.6, 4.1, 2, 2, 0.5, INK), px(-2.5, 6.1, 4.4, 1, 1, 0.3, '#ffffff'), px(2.5, 6.1, 4.4, 1, 1, 0.3, '#ffffff'), px(0, 3.5, 4.1, 1, 1, 0.5, '#e0607e'), px(0, 0.5, 0, 9, 1.2, 7, C.coral), px(-4, 3.6, 4.05, 1, 1, 0.3, '#f3aebc'), px(4, 3.6, 4.05, 1, 1, 0.3, '#f3aebc'));
  // 角ばった多角形の子
  const b = one(0.03, -0.03, [0.05, -0.12, -0.10]); shaded(b, looks.candy, bit(new IcosahedronGeometry(0.086, 1), '#f3eaf4', { at: [0, 0.098, 0], size: [1.06, 0.94, 0.98] }, 0.2), ...[-1, 1].map(s => bit(new ConeGeometry(0.026, 0.110, 4), '#e4d3ea', { at: [s * 0.040, 0.178, -0.006], turn: [-0.5, 0.6, s * -0.62] }, 0.2)), ...[-1, 1].map(s => bit(new CylinderGeometry(0.018, 0.018, 0.010, 6).rotateX(Math.PI / 2), INK, { at: [s * 0.034, 0.106, 0.081], turn: [-0.05, s * 0.32, 0] }, 0.5)), bit(new ConeGeometry(0.010, 0.012, 3), '#d9567a', { at: [0, 0.076, 0.088], turn: [1.5, 0, 0] }, 0.4), bit(new CylinderGeometry(0.050, 0.064, 0.030, 6), C.denim, { at: [0, 0.014, 0] }, 0.2));
  // 編みぐるみの子
  const c = one(0.34, 0.03, [0, -0.30, 0.08]); shaded(c, looks.cloth, bit(new SphereGeometry(0.084, 26, 18), '#f7ead9', { at: [0, 0.088, 0], size: [1.08, 0.94, 1] }, 0.12, KIND.knit), ...[-1, 1].map(s => bit(new CapsuleGeometry(0.020, 0.070, 6, 14), '#f7ead9', { at: [s * 0.046, 0.176, -0.004], turn: [0.25, 0, s * -0.36], size: [1, 1, 0.62] }, 0.12, KIND.knit)), bit(new TorusGeometry(0.062, 0.017, 8, 30).rotateX(Math.PI / 2), C.honey, { at: [0, 0.014, 0] }, 0.12, KIND.knit)); shaded(c, looks.candy, ...[-1, 1].map(s => bit(new SphereGeometry(0.0145, 16, 12), INK, { at: [s * 0.036, 0.096, 0.078], size: [1, 1, 0.55] }, 0.85)), bit(new SphereGeometry(0.0085, 10, 8), '#d9567a', { at: [0, 0.074, 0.084], size: [1.3, 0.8, 0.8] }, 0.5));
  const kids = [a, b, c]; return { all, /** 外をのぞく。k は、戸の開き具合 */ peek(k: number, time: number) { kids.forEach((g, i) => { g.position.y = 0.010 + 0.012 * k * Math.abs(Math.sin(time * 3.4 + i * 1.3)); g.rotation.x = 0.04 * Math.sin(time * 2.2 + i * 2); }); }, drop() { discard(all); } };
}
