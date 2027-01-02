import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import { blob, paint, spin } from './shapes';
import { SHELL, toy } from './studio';

/** カプセルの半径 */
export const BEAD = 0.66;
/** カプセルの、上か下の半分。上は白く、下は色つき。合わせ目は、細い段になる */
export function halves() {
  const cut = (up: boolean) => { const shape = blob(BEAD, BEAD, BEAD, 2, 26), at = shape.attributes.position; for (let i = 0; i < at.count; i++) { const y = at.getY(i) * (up ? 1 : -1); if (y < 0.035) at.setXYZ(i, at.getX(i) * 0.94, up ? 0.035 : -0.035, at.getZ(i) * 0.94); } return shape as BufferGeometry; };
  return [paint(cut(true), SHELL), paint(cut(false), '#ffffff')] as const;
}
interface Bead { at: Vector3; by: Vector3; turn: Quaternion; kind: number }

/**
 * まるい入れ物の中で、ころがって積もるカプセル。入れ物は、半径 wide の球で、low より下は平らな底。
 * 玩具らしく、重なりを押し戻すだけの、軽い計算にする。静まったら、揺すられるまで計算しない
 */
export function tumble(many: number, wide: number, low: number, tints: readonly string[]) {
  const skin = toy(), meshes = halves().map(shape => { const one = new InstancedMesh(shape, skin, many); one.instanceMatrix.setUsage(DynamicDrawUsage); one.frustumCulled = false; one.castShadow = true; return one; });
  const all: Bead[] = Array.from({ length: many }, (_, i) => ({ at: new Vector3(spin(i) - 0.5, 0, spin(i + 0.4) - 0.5).multiplyScalar(wide).setY(low + BEAD + i * 0.24), by: new Vector3(), turn: new Quaternion().set(spin(i + 1) - 0.5, spin(i + 2) - 0.5, spin(i + 3) - 0.5, spin(i + 4) - 0.5).normalize(), kind: i % tints.length }));
  const [m, gap, q, one1, tint] = [new Matrix4(), new Vector3(), new Quaternion(), new Vector3(1, 1, 1), new Color()], reach = wide - BEAD;
  all.forEach((one, i) => { meshes[0].setColorAt(i, tint.set('#ffffff')); meshes[1].setColorAt(i, tint.set(tints[one.kind])); });
  let [still, seed] = [0, 1];
  const step = (dt: number) => {
    for (const one of all) { one.by.y -= 22 * dt; one.at.addScaledVector(one.by, dt); }
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < many; i++) for (let j = i + 1; j < many; j++) {
        const [a, b] = [all[i], all[j]], d = gap.copy(b.at).sub(a.at).length();
        if (d >= BEAD * 2 || d < 1e-5) continue;
        gap.divideScalar(d); const push = (BEAD * 2 - d) / 2, rush = gap.dot(a.by) - gap.dot(b.by);
        a.at.addScaledVector(gap, -push); b.at.addScaledVector(gap, push);
        if (rush > 0) { a.by.addScaledVector(gap, -rush * 0.56); b.by.addScaledVector(gap, rush * 0.56); }
      }
      for (const one of all) {
        if (one.at.y < low + BEAD) { one.at.y = low + BEAD; if (one.by.y < 0) one.by.y *= -0.26; one.by.x *= 0.96; one.by.z *= 0.96; }
        const d = one.at.length(); if (d > reach) { gap.copy(one.at).divideScalar(d); one.at.copy(gap).multiplyScalar(reach); const out = one.by.dot(gap); if (out > 0) one.by.addScaledVector(gap, -out * 1.26); }
      }
    }
    let fastest = 0;
    for (const one of all) { one.by.multiplyScalar(1 - dt * 1.5); const fast = one.by.length(); fastest = Math.max(fastest, fast); if (fast > 0.12) { gap.set(one.by.z, 0, -one.by.x).multiplyScalar(dt / BEAD / 2); one.turn.premultiply(q.set(gap.x, gap.y + one.by.y * dt * 0.1, gap.z, 1).normalize()); } }
    still = fastest < 0.5 ? still + dt : 0;
  };
  const write = () => { all.forEach((one, i) => { m.compose(one.at, one.turn, one1); for (const mesh of meshes) mesh.setMatrixAt(i, m); }); for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true; };
  // はじめから、積もった姿で見せる
  for (let i = 0; i < 220; i++) step(1 / 60);
  write();
  return {
    meshes,
    /** 中身を揺する。kind を渡すと、その色だけが跳ねる。whirl は、ぐるりと回す勢い */
    shake(power: number, kind = -1, whirl = 0) { still = 0; for (const one of all) if (kind < 0 || one.kind === kind) { const r = () => spin(seed++) - 0.5; one.by.x += r() * power * 0.7 - one.at.z * whirl; one.by.y += power * (0.7 + spin(seed++) * 0.6); one.by.z += r() * power * 0.7 + one.at.x * whirl; } },
    tick(dt: number) { if (still > 0.5) return; step(dt / 2); step(dt / 2); write(); },
  };
}
