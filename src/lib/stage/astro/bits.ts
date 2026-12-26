import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { blob, spin } from './shapes';
import { plastic } from './studio';

const MANY = 130, TINTS = ['#ffffff', '#ff6a1a', '#ffcf1f', '#1f45ff', '#19b4ff', '#ff3f78', '#1fd17a'];
interface Bit { at: Vector3; by: Vector3; up: Vector3; turn: Quaternion; twist: Vector3; age: number; life: number; size: number }

/** カプセルや地面から飛び出す、小さな部品。星球の上に落ちて、はずんで、消える */
export function bits(floor: number) {
  const mesh = new InstancedMesh(blob(0.12, 0.12, 0.07, 3.4, 12), plastic('#ffffff'), MANY), all: Bit[] = [];
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  const [m, q, s, tint] = [new Matrix4(), new Quaternion(), new Vector3(), new Color()];
  for (let i = 0; i < MANY; i++) { all.push({ at: new Vector3(), by: new Vector3(), up: new Vector3(), turn: new Quaternion(), twist: new Vector3(), age: 9, life: 0, size: 0 }); mesh.setMatrixAt(i, m.makeScale(0, 0, 0)); mesh.setColorAt(i, tint.set(TINTS[i % TINTS.length])); }
  let next = 0, seed = 1;
  return {
    mesh,
    spray(at: Vector3, up: Vector3, many = 22, power = 6, size = 1) {
      for (let i = 0; i < many; i++) {
        const one = all[next = (next + 1) % MANY], r = () => spin(seed++) - 0.5;
        one.at.copy(at); one.up.copy(up);
        one.by.set(r(), r(), r()).multiplyScalar(power * 1.1).addScaledVector(up, power * (0.55 + spin(seed++) * 0.6));
        one.twist.set(r(), r(), r()).multiplyScalar(22);
        one.age = 0; one.life = 1 + spin(seed++) * 0.7; one.size = size * (0.6 + spin(seed++) * 0.9);
      }
    },
    tick(dt: number) {
      all.forEach((one, i) => {
        if (one.age > one.life) return;
        one.age += dt;
        one.by.addScaledVector(one.up, -13 * dt);
        one.at.addScaledVector(one.by, dt);
        const deep = one.at.length() - floor - 0.08;
        if (deep < 0) { s.copy(one.at).normalize(); const into = one.by.dot(s); one.at.addScaledVector(s, -deep); if (into < 0) one.by.addScaledVector(s, -into * 1.5).multiplyScalar(0.72); }
        one.turn.multiply(q.set(one.twist.x * dt / 2, one.twist.y * dt / 2, one.twist.z * dt / 2, 1)).normalize();
        const size = one.age > one.life ? 0 : one.size * Math.min(1, (one.life - one.age) * 4);
        mesh.setMatrixAt(i, m.compose(one.at, one.turn, s.setScalar(size)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
