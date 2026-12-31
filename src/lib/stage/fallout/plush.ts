import { BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, type Mesh, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { hop } from '../reel';
import { bit, fuse, leaf, slab } from '../parts';
import { pelt, peltOn } from '../pelt';
import { stuff } from '../stuff';
import { KIND } from '../weave';
import type { Dresses } from './dress';

const [FUR, PALE, INKY, RED, GOLD, MINT, CREAM] = ['#c98a5a', '#f0dcb8', '#100e0d', '#b23a26', '#dc9a2c', '#4fa793', '#efe2c0'];
type Turn = [x: number, y: number, z: number];
/** 決めた格好：体の場所と傾き・頭の傾き・腕と脚の向き（左・右） */
interface Pose { at: Vector3Tuple; turn: Turn; head: Turn; arms: [Turn, Turn]; legs: [Turn, Turn] }
const SIT = 1.45, POSES: Pose[] = [
  { at: [0, 0.052, 0], turn: [0, 0.10, 0], head: [0.24, 0, 0], arms: [[-1.25, 0, 0.30], [-1.25, 0, -0.30]], legs: [[-SIT, 0.28, 0], [-SIT, -0.28, 0]] },
  { at: [0.02, 0.056, 0], turn: [-1.05, 0, 0.0], head: [0.62, 0, 0.10], arms: [[-2.75, 0, 0.75], [-0.3, 0, -0.9]], legs: [[-0.55, 0.15, 0], [-1.05, -0.5, 0]] },
  { at: [-0.05, 0.052, 0], turn: [0.16, 0.55, 0], head: [0.20, -0.1, 0], arms: [[-0.9, 0, 0.2], [-1.65, 0, -0.1]], legs: [[-SIT, 0.35, 0], [-SIT, -0.35, 0]] },
  { at: [0, 0.150, 0], turn: [0, -0.25, 0], head: [-0.12, 0, 0.16], arms: [[-2.85, 0, 0.55], [-2.85, 0, -0.55]], legs: [[0.02, 0.1, 0.10], [0.02, -0.1, -0.10]] },
];
/** 格好ごとの小道具：新聞・黒眼鏡と日傘・王冠の将棋・頭に載せた皿 */
const THINGS = [
  () => [bit(leaf((u, v) => [(u - 0.5) * 0.19, 0.115 + v * 0.115, 0.132 + 0.028 * Math.abs(u - 0.5) * 2] as Vector3Tuple, 12, 6, 0.004), '#e8dab4', {}, 0.1), bit(new BoxGeometry(0.15, 0.014, 0.003), INKY, { at: [0, 0.205, 0.141] }, 0.1), ...[0, 1, 2].map(i => bit(new BoxGeometry(0.15, 0.004, 0.003), '#6a5f54', { at: [0, 0.185 - i * 0.016, 0.142] }, 0.1))],
  () => [bit(new CylinderGeometry(0.004, 0.004, 0.30, 8), CREAM, { at: [0.115, 0.15, -0.02], turn: [0, 0, -0.16] }, 0.4), ...Array.from({ length: 8 }, (_, i) => bit(new SphereGeometry(0.135, 10, 8, i * Math.PI / 4, Math.PI / 4, 0, 1.05), i % 2 ? RED : CREAM, { at: [0.140, 0.185, -0.02], turn: [0, 0, -0.16] }, 0.15, KIND.canvas))],
  () => [bit(slab(0.13, 0.010, 0.13, 0.003), '#6b4326', { at: [0.115, 0.006, 0.135], turn: [0, 0.55, 0] }, 0.4), ...Array.from({ length: 7 }, (_, i) => bit(new CylinderGeometry(0.0095, 0.0110, 0.007, 14), i % 2 ? RED : '#e7d9b6', { at: [0.078 + (i * 37 % 5) * 0.018, 0.0150, 0.098 + (i * 53 % 5) * 0.018] }, 0.75, 0.2)), bit(new SphereGeometry(0.030, 16, 12), '#e9dfc6', { at: [0.215, 0.030, 0.205] }, 0.3), bit(new CapsuleGeometry(0.030, 0.045, 5, 14), '#3f7890', { at: [0.215, 0.040, 0.215], size: [1, 1, 0.9] }, 0.5), bit(new SphereGeometry(0.0255, 16, 12), '#e6bf93', { at: [0.215, 0.098, 0.215] }, 0.4), bit(new CylinderGeometry(0.0, 0.027, 0.062, 16), RED, { at: [0.215, 0.142, 0.215], turn: [0.1, 0, 0.12] }, 0.5)],
  () => [bit(new CylinderGeometry(0.095, 0.060, 0.012, 30), CREAM, { at: [0, 0.405, 0.0], turn: [0.05, 0, 0.09] }, 0.75), bit(new TorusGeometry(0.030, 0.009, 8, 20), GOLD, { at: [0.0, 0.425, 0.0], turn: [1.5, 0, 0] }, 0.6), bit(new SphereGeometry(0.022, 14, 10), '#b8301c', { at: [-0.036, 0.432, 0.014] }, 0.7)],
];
/** テレビの上の、小さなぬいぐるみの兔（0.3 m）。押されるたびに、跳ねて、次の格好になる。前は +z */
export function plush(make: Dresses, small: boolean) {
  const { wear } = make, kit = stuff({ wear, crumple: '0.3', fine: '2.2' }), hair = pelt({ wear, long: 0.0085, layers: small ? 4 : 7, lie: 1.1, thick: 0.40, streak: 2.2, sheen: '#ffdcb0', shaded: 0.5 }), all = new Group(), body = new Group(), head = new Group(), F = KIND.fur, put = (home: Group, ...parts: ReturnType<typeof bit>[]): Mesh => { const one = shadowed(fuse(parts), kit); home.add(one); return one; }, hairy = (one: Mesh) => { peltOn(one, hair); return one; };
  hairy(put(body, bit(new SphereGeometry(0.058, 22, 16), FUR, { at: [0, 0.040, 0], size: [1.04, 1.16, 0.92] }, 0.12, F))); put(body, bit(new SphereGeometry(0.040, 18, 12), PALE, { at: [0, 0.042, 0.024], size: [0.92, 1.12, 0.86] }, 0.12, KIND.wool), bit(new TorusGeometry(0.036, 0.009, 8, 24).rotateX(Math.PI / 2), RED, { at: [0, 0.098, 0] }, 0.12, KIND.wool), ...[-1, 1].map(s => bit(new SphereGeometry(0.014, 12, 8), RED, { at: [s * 0.018, 0.094, 0.040], size: [1.25, 0.8, 0.5] }, 0.12, KIND.wool)));
  head.position.set(0, 0.150, 0.004); hairy(put(head, bit(new SphereGeometry(0.060, 24, 18), FUR, { size: [1.08, 0.96, 0.98] }, 0.12, F), ...[-1, 1].map(s => bit(new CapsuleGeometry(0.0165, 0.070, 5, 12).translate(0, 0.048, 0), FUR, { at: [s * 0.026, 0.040, -0.004], turn: [0, 0, s * (s > 0 ? -0.18 : -0.75)], size: [1.1, 1, 0.55] }, 0.12, F))));
  put(head, bit(new SphereGeometry(0.026, 16, 12), PALE, { at: [0, -0.016, 0.046], size: [1.25, 0.85, 0.75] }, 0.12, KIND.wool), bit(new SphereGeometry(0.0062, 10, 8), '#4a2018', { at: [0, -0.007, 0.066] }, 0.6), ...[-1, 1].flatMap(s => [bit(new CylinderGeometry(0.0125, 0.0125, 0.006, 20).rotateX(Math.PI / 2), INKY, { at: [s * 0.026, 0.010, 0.0545], turn: [0, s * 0.40, 0] }, 0.88), ...[-1, 1].map(k => bit(new CapsuleGeometry(0.0014, 0.011, 3, 6), '#f4eede', { at: [s * 0.0275, 0.010, 0.0585], turn: [0, s * 0.40, k * 0.785] }, 0.3))]));
  const glasses = put(head, ...[-1, 1].map(s => bit(new CylinderGeometry(0.019, 0.019, 0.005, 22).rotateX(Math.PI / 2), INKY, { at: [s * 0.024, 0.010, 0.066], turn: [0, s * 0.30, 0] }, 0.92)), bit(new CapsuleGeometry(0.0025, 0.016, 3, 6).rotateZ(Math.PI / 2), MINT, { at: [0, 0.013, 0.071] }, 0.6));
  const limb = (x: number, y: number, r: number, long: number) => { const one = new Group(); one.position.set(x, y, 0); hairy(put(one, bit(new CapsuleGeometry(r, long, 6, 14).translate(0, -long / 2, 0), FUR, {}, 0.12, F))); put(one, bit(new SphereGeometry(r * 0.92, 12, 10), PALE, { at: [0, -long - r * 0.30, 0.002] }, 0.12, KIND.wool)); body.add(one); return one; }, arms = [-1, 1].map(s => limb(s * 0.050, 0.084, 0.0165, 0.052)), legs = [-1, 1].map(s => limb(s * 0.032, 0.006, 0.0205, 0.056)); body.add(head); all.add(body); const things = THINGS.map(one => { const it = put(all, ...one()); it.visible = false; return it; });
  return {
    all, many: POSES.length,
    /** which 番目の格好。t は、跳ねてからの時間（0〜1。跳ねていなければ 1）で、いちばん高い所で、次の格好に替わる */
    pose(which: number, t: number, time: number) {
      const k = (t < 0.46 ? which + POSES.length - 1 : which) % POSES.length, p = POSES[k], up = t < 1 ? hop(t, 0, 0.92) : 0; body.position.set(p.at[0], p.at[1] + up * 0.16, p.at[2]); body.rotation.set(...p.turn); body.rotation.y += up > 0.001 ? t * Math.PI * 2 : 0; body.scale.set(1 + 0.12 * Math.max(0, 0.12 - up) * (t < 1 ? 1 : 0), 1 + 0.10 * up, 1); head.rotation.set(p.head[0] + 0.02 * Math.sin(time * 1.7), p.head[1], p.head[2]); arms.forEach((one, i) => one.rotation.set(...p.arms[i])); legs.forEach((one, i) => one.rotation.set(...p.legs[i])); things.forEach((one, i) => (one.visible = i === k && up < 0.72)); glasses.visible = k === 1;
    },
    drop() { all.traverse(one => { if ('geometry' in one) (one as Mesh).geometry.dispose(); }); kit.dispose(); hair.dispose(); },
  };
}
export type Plush = ReturnType<typeof plush>;
