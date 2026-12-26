import { type BufferGeometry, Group, Quaternion, Vector3 } from 'three';
import { clamp } from './maths';
import { solid } from './parts';

const DOWN = new Vector3(0, -1, 0);
/** 根もとから先まで 2 つに折れる、腕と脚 */
export function limb(a: number, b: number, upper: BufferGeometry, lower: BufferGeometry, end: BufferGeometry, look: Parameters<typeof solid>[1]) {
  const root = new Group(), fore = new Group(), tip = new Group(), [d, side, u, l] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], q = new Quaternion(); root.add(solid(upper, look), fore); fore.position.y = -a; fore.add(solid(lower, look), tip); tip.position.y = -b; tip.add(solid(end, look));
  return {
    root, tip,
    /** bend は、ひじ・ひざの出る向き。flat があれば、先（足）を、その向きにそろえる */
    reach(from: Vector3, to: Vector3, bend: Vector3, flat?: Quaternion) {
      root.position.copy(from); d.subVectors(to, from); const long = clamp(d.length(), Math.abs(a - b) + 0.01, a + b - 0.003); d.normalize(); const cos = (a * a + long * long - b * b) / (2 * a * long), sin = Math.sqrt(Math.max(0, 1 - cos * cos));
      side.copy(bend).addScaledVector(d, -bend.dot(d)).normalize(); u.copy(d).multiplyScalar(cos).addScaledVector(side, sin); l.copy(d).multiplyScalar(long).addScaledVector(u, -a).normalize();
      root.quaternion.setFromUnitVectors(DOWN, u); fore.quaternion.setFromUnitVectors(DOWN, l).premultiply(q.copy(root.quaternion).invert()); if (flat) tip.quaternion.copy(root.quaternion).multiply(fore.quaternion).invert().multiply(flat);
    },
  };
}
