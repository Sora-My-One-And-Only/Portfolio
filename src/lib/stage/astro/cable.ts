import { BufferAttribute, BufferGeometry, Group, Mesh, Quaternion, Vector3 } from 'three';
import { blob, CANDY, CHROME, join, paint, RUBBER, VINYL } from './shapes';
import { CABLE, JOINT, SEAL, SHELL, SILVER, toy } from './studio';

/** RIBS は、蛇腹の山の数。引っぱって伸びると、山の間も広がる */
const [LONG, ROUND, WIDE, RIBS] = [54, 14, 0.24, 46];

/** 星球から伸びて、画面の部品までつながる、橙の蛇腹のケーブル。引っぱると張り、放すと、たるんで揺れる */
export function cable() {
  const all = new Group(), shape = new BufferGeometry(), at = new Float32Array((LONG + 1) * ROUND * 3), out = new Float32Array(at.length), index: number[] = [];
  for (let i = 0; i < LONG; i++) for (let k = 0; k < ROUND; k++) { const [a, b, c, d] = [i * ROUND + k, i * ROUND + (k + 1) % ROUND, (i + 1) * ROUND + k, (i + 1) * ROUND + (k + 1) % ROUND]; index.push(a, c, b, b, c, d); }
  shape.setAttribute('position', new BufferAttribute(at, 3)); shape.setAttribute('normal', new BufferAttribute(out, 3)); shape.setIndex(index);
  shape.setAttribute('rib', new BufferAttribute(new Float32Array((LONG + 1) * ROUND).map((_, i) => Math.floor(i / ROUND) / LONG * RIBS), 1));
  const skin = toy(), line = new Mesh(paint(shape, CABLE, VINYL), skin);
  const jack = new Mesh(join(paint(blob(0.62, 0.5, 0.5, 3.4, 30), SHELL), paint(blob(0.13, 0.54, 0.54, 3.4, 26).translate(0.42, 0, 0), JOINT, CANDY), paint(blob(0.03, 0.515, 0.515, 3.4, 26).translate(0.24, 0, 0), SEAL, RUBBER), paint(blob(0.3, 0.3, 0.3, 2.6, 18).translate(-0.66, 0, 0), SEAL, RUBBER), ...[-1, 1].map(z => paint(blob(0.34, 0.09, 0.09, 3, 14).translate(0.82, z * 0.2, 0), SILVER, CHROME))), skin);
  const root = new Mesh(join(paint(blob(0.52, 0.2, 0.52, 3.4, 26), SHELL), paint(blob(0.4, 0.25, 0.4, 3, 24), SILVER, CHROME), paint(blob(0.34, 0.31, 0.34, 3, 20), SEAL, RUBBER)), skin);
  for (const one of [line, jack, root]) { one.castShadow = one.receiveShadow = true; one.frustumCulled = false; }
  all.add(line, jack, root);
  const [p0, p1, p2, p3, end, by, sag, drop] = Array.from({ length: 8 }, () => new Vector3());
  const [p, way, across, side, turn, aim] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Quaternion(), new Vector3()];
  let grown = 0;
  return {
    all, end,
    /** from は星球の上の根もと、up はその地面の向き。to は先の場所、face は先の向き */
    tick(dt: number, from: Vector3, up: Vector3, to: Vector3 | null, face: Vector3, calm: boolean) {
      grown += (+!!to - grown) * Math.min(1, dt * 5);
      if (calm) grown = +!!to;
      all.visible = grown > 0.02;
      if (!all.visible) return;
      if (to) end.lerpVectors(from, to, Math.min(1, grown * 1.02));
      const far = end.distanceTo(from);
      // たるみは、少し遅れてついてくる
      drop.set(0, -Math.max(0, 5.5 - far * 0.42), 0).addScaledVector(sag, -1).multiplyScalar(70 * dt);
      by.add(drop).multiplyScalar(Math.max(0, 1 - 5 * dt));
      if (calm) sag.set(0, -Math.max(0, 5.5 - far * 0.42), 0); else sag.addScaledVector(by, dt);
      p0.copy(from); p3.copy(end).addScaledVector(face, -0.8);
      p1.copy(from).addScaledVector(up, 1.2 + far * 0.32).addScaledVector(sag, 0.5);
      p2.copy(p3).addScaledVector(face, -1.4 - far * 0.28).addScaledVector(sag, 0.8);
      for (let i = 0; i <= LONG; i++) {
        const t = i / LONG, u = 1 - t;
        p.set(0, 0, 0).addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t);
        way.set(0, 0, 0).addScaledVector(p0, -u * u).addScaledVector(p1, u * u - 2 * u * t).addScaledVector(p2, 2 * u * t - t * t).addScaledVector(p3, t * t).normalize();
        across.crossVectors(way, FRONT).normalize(); side.crossVectors(across, way);
        for (let k = 0; k < ROUND; k++) {
          const a = k / ROUND * Math.PI * 2, [x, y] = [Math.cos(a), Math.sin(a)], n = (i * ROUND + k) * 3;
          for (const [j, axis] of (['x', 'y', 'z'] as const).entries()) { out[n + j] = across[axis] * x + side[axis] * y; at[n + j] = p[axis] + out[n + j] * WIDE; }
        }
      }
      shape.attributes.position.needsUpdate = shape.attributes.normal.needsUpdate = true;
      jack.position.copy(end); jack.quaternion.copy(turn.setFromUnitVectors(aim.set(1, 0, 0), face)); jack.scale.setScalar(Math.min(1, grown * 1.1));
      root.position.copy(from); root.quaternion.copy(turn.setFromUnitVectors(aim.set(0, 1, 0), up)); root.scale.setScalar(Math.min(1, grown * 1.2));
    },
  };
}
const FRONT = new Vector3(0, 0, 1);
