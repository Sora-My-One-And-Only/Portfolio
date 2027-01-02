import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { plant } from './planet';
import { blob, join, LEAF, paint, spin, tube, VINYL } from './shapes';
import { toy } from './studio';

const [A, B] = [new Color(), new Color()];
/** 2 つの色の間。k が 0 なら a、1 なら b */
const blend = (a: string, b: string, k: number) => A.set(a).lerp(B.set(b), Math.min(1, Math.max(0, k))).clone();
const petal = (i: number) => paint(blob(0.072, 0.155, 0.03, 2.2, 12).translate(0, 0.18, 0).rotateX(-0.14), (_, y) => blend('#dfe9ff', '#ffffff', (y - 0.06) / 0.14), LEAF).rotateZ(i / 8 * Math.PI * 2).translate(0, 0.6, 0.06 + (i % 2) * 0.012);
/** 白い花びらが 8 枚の花 */
const daisy = () => join(paint(tube([[0, -0.05, 0], [0.02, 0.3, 0], [0, 0.57, 0.04]], () => 0.026, { seg: 7, round: 7 }), '#2c9a2a', LEAF), ...Array.from({ length: 8 }, (_, i) => petal(i)),
  paint(blob(0.1, 0.1, 0.06, 2, 14).translate(0, 0.6, 0.085), '#ffc400', VINYL), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.026 * Math.sqrt(i); return paint(blob(0.02, 0.02, 0.016, 2, 6).translate(Math.cos(a) * r, 0.6 + Math.sin(a) * r, 0.142 - r * 0.16), '#ff9d0a', VINYL); }));

/** 章と、舞台の上の場所（右へ・手前へ）・背丈。表紙の字の手前に置くものは、字にかからないように、低くする */
const SPOTS: [k: number, x: number, z: number, size: number][] = [
  [0, -8.2, 0.4, 1.7], [0, -5.2, -4.4, 1.6], [0, 2.7, -4.6, 1.6], [0, 8.0, -1.6, 1.7], [0, -3.0, 0.6, 1.7], [0, -4.9, 7.6, 0.95], [0, 1.6, 8.7, 0.95], [0, 5.6, 7.1, 0.85],
  [5, -7.4, 3.3, 1.7], [5, -3.9, 6.6, 1.6], [5, 1.3, 7.2, 1.7], [5, 5.1, 6.2, 1.6], [5, 7.9, 1.8, 1.7], [5, -1.6, -5.2, 1.6], [5, 2.2, -6.4, 1.6],
];

interface Flower { k: number; slot: number; size: number; spot: Vector3; base: Quaternion; pop: number; up: number; lean: Vector3; swing: Vector3 }
const [Y, NONE] = [new Vector3(0, 1, 0), new Matrix4().makeScale(0, 0, 0)];

/** 芝の星球の花。その章になると飛び出し、触れると、しなって、つぶれて、戻る */
export function garden() {
  const mesh = new InstancedMesh(daisy(), toy(), SPOTS.length), q = new Quaternion();
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const all: Flower[] = SPOTS.map(([k, x, z, size], slot) => { const [spot, base] = [new Vector3(), new Quaternion()]; plant(x, z, base, spot); return { k, slot, size, spot, base: base.multiply(q.setFromAxisAngle(Y, spin(slot + 5) - 0.5)), pop: 0, up: 0, lean: new Vector3(), swing: new Vector3() }; });
  const [m, tilt, s, local] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3()];
  return {
    all: mesh,
    /** at を中心に、力を加える（つぶれて、はじける） */
    knock(at: Vector3, reach = 3.4, power = 7) { for (const one of all) { const d = one.spot.distanceTo(at); if (d < reach) one.up -= power * (1 - d / reach); } },
    /** push は、マウスのある所と、その速さ */
    tick(dt: number, seen: (k: number) => boolean, push: { at: Vector3; by: Vector3 }, calm: boolean) {
      for (const one of all) {
        const goal = +seen(one.k);
        if (calm) one.pop = goal;
        else if (!goal) { one.pop *= Math.exp(-dt * 20); one.up = 0; }
        else { one.up += ((goal - one.pop) * 170 - one.up * 12) * dt; one.pop = Math.max(0, one.pop + one.up * dt); }
        if (one.pop < 0.02) { mesh.setMatrixAt(one.slot, NONE); continue; }
        if (!calm) {
          // マウスの通ったほうへ、しなる
          local.copy(push.by).applyQuaternion(tilt.copy(one.base).invert());
          const near = Math.exp(-one.spot.distanceToSquared(push.at) * 0.5);
          one.swing.x += (local.z * near * 12 - one.lean.x * 90 - one.swing.x * 5) * dt;
          one.swing.z += (-local.x * near * 12 - one.lean.z * 90 - one.swing.z * 5) * dt;
          one.lean.addScaledVector(one.swing, dt).clampLength(0, 0.9);
        }
        q.copy(one.base).multiply(tilt.setFromAxisAngle(s.set(1, 0, 0), one.lean.x)).multiply(tilt.setFromAxisAngle(s.set(0, 0, 1), one.lean.z));
        const wide = one.size * Math.min(1.3, 0.35 + 0.65 * one.pop + (1 - one.pop) * 0.3);
        mesh.setMatrixAt(one.slot, m.compose(one.spot, q, s.set(wide, one.size * one.pop, wide)));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
