import { CylinderGeometry, Group, Mesh, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { bit, fuse, lathe } from '../parts';
import { KIND } from '../weave';
import type { Looks } from './looks';

/** 荷物をつり上げる風船。黄みがかった布の球に、縫い目と、ひもを留める輪。真ん中の下（ひもの集まる所）が原点 */
export function balloon(looks: Looks, ends: Vector3Tuple[], r = 0.72) {
  const all = new Group(), body = new Group(), SKIN = '#d9c48e', rows: [number, number][] = [[0.012, -1.42], [0.05, -1.40], [0.09, -1.34]]; for (let i = 0; i <= 26; i++) { const a = -1.18 + i / 26 * (1.18 + Math.PI / 2), pull = Math.max(0, -Math.sin(a)) ** 3 * 0.30; rows.push([Math.cos(a) * (1 - pull * 0.35), Math.sin(a) - pull]); } rows.push([0, 1]);
  const skin = lathe(rows, 48), at = skin.getAttribute('position'); for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), a = Math.atan2(z, x), k = 1 + 0.018 * (Math.abs(Math.cos(a * 6)) - 0.6); at.setXYZ(i, x * k, at.getY(i), z * k); } skin.computeVertexNormals();
  body.add(shadowed(fuse([bit(skin, SKIN, {}, 0.26, KIND.canvas), ...Array.from({ length: 12 }, (_, i) => bit(new TorusGeometry(1.004, 0.0055, 5, 60, Math.PI), '#a48d58', { turn: [0, i / 12 * Math.PI * 2, Math.PI / 2] }, 0.2, KIND.canvas)).slice(0, 6), bit(new TorusGeometry(0.075, 0.018, 10, 24), '#3a3a34', { at: [0, -1.40, 0], turn: [Math.PI / 2, 0, 0] }, 0.5, 0.9 + KIND.steel)]), looks.cloth)); all.add(body);
  const rope = bit(new CylinderGeometry(0.0085, 0.0085, 1, 7).rotateX(Math.PI / 2), '#cfc3a4', {}, 0.12, KIND.canvas), lines = ends.map(() => { const one = new Mesh(rope, looks.kit); one.frustumCulled = false; one.castShadow = true; all.add(one); return one; }), to = new Vector3(), from = new Vector3();
  return {
    all,
    /** full：ふくらみ（0〜1）、top：荷物の真ん中から見た、ひもの集まる所、knots：ひもを留める所（荷物の座標） */
    set(full: number, top: Vector3Tuple, sway = 0, wob = 0) {
      const k = Math.max(0.001, full) * r, tall = 1 + wob * 0.14; body.position.set(top[0] + sway * k, top[1] + 1.40 * k * tall, top[2]); body.scale.set(k * (1 - wob * 0.07), k * tall, k * (1 - wob * 0.07)); body.rotation.z = -sway * 0.5; all.visible = full > 0.004; from.set(...top);
      lines.forEach((one, i) => { to.set(...ends[i]); one.position.addVectors(from, to).multiplyScalar(0.5); one.scale.set(1, 1, from.distanceTo(to)); one.lookAt(all.localToWorld(to.clone())); });
    },
  };
}
