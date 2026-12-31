import { Color, SphereGeometry, type Vector3Tuple } from 'three';
import { dice, ramp } from '../maths';
import { KIND, type Wear } from '../weave';
import { height } from './land';
import { stuff } from './look';
import { bit, fuse, solid, taper } from './make';

/** むかし、ここで眠った大きな竜の、あばら骨。獣の群れが、その下を通っていく */
export function ribs(wear: Wear, x: number, z: number, turn: number, size = 1, many = 7) {
  const parts = Array.from({ length: many }, (_, i) => {
    const k = Math.sin((i + 0.8) / (many + 0.6) * Math.PI) ** 0.7, long = 6.6 * i - many * 3.0, tall = 11.5 * k * (0.9 + 0.18 * dice(i, 3, 61)), wide = 7.2 * k;
    return [-1, 1].flatMap(s => {
      if (i === 2 && s > 0) return [];
      const cut = i === 4 && s < 0 ? 0.62 : 1, points: Vector3Tuple[] = [[0, -1.2, wide * 0.92], [0.4, tall * 0.34, wide * 1.12], [0.9, tall * 0.78, wide * 0.80], [1.3, tall * 1.02, wide * 0.26]].map(([a, b, c]) => [long + a, b * cut, c * s]);
      return [bit(taper(points, t => (1.02 - 0.72 * t) * (0.62 + 0.38 * k) * (cut < 1 && t > 0.96 ? 0.6 : 1) * (1 + 0.05 * Math.sin(t * 23 + i * 2) + 0.03 * Math.sin(t * 61)), 44, 18, 0.62), (_x, y) => new Color('#7d6642').lerp(new Color('#efe0bd'), ramp(0, 4.5, y)), {}, 0.30, KIND.bone)];
    });
  }).flat();
  // 背骨
  const spine = Array.from({ length: many + 3 }, (_, i) => bit(new SphereGeometry(0.85 * (0.6 + 0.4 * Math.sin(i / (many + 2) * Math.PI)), 20, 14), '#a08a62', { at: [i * 5.4 - many * 3.0, -0.25, -9.0 + 0.6 * Math.sin(i * 1.7)], size: [1.35, 0.8, 1.1], turn: [0.2 * i, 0.4 * i, 0] }, 0.25, KIND.bone));
  const mesh = solid(fuse([...parts, ...spine]), stuff({ dirt: 0.26, wear, fine: 0.11 })); mesh.position.set(x, height(x, z), z); mesh.rotation.y = turn; mesh.scale.setScalar(size); mesh.layers.disable(1);
  return mesh;
}
