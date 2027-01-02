import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { cap, laid } from './ground';
import { rise } from './planet';
import { blob, join, paint, RUBBER, spin } from './shapes';
import { toy } from './studio';

/** 雲の輪：並べる半径・数・大きさ・地面に沈める深さ（大きさに対して）。外の輪ほど大きく、縁からはみ出す */
const RINGS = [[8.75, 21, 1.6, 0.3], [6.5, 11, 1.15, 0.45]] as const;
interface Puff { x: number; z: number; y: number; size: number; yaw: number; sink: number; by: number }

/** 雲の地面：なめらかな白い雲の面のまわりに、まるい雲が、もこもこと並ぶ。bare は、あけておく所。触れると、へこんで、ふくらんで戻る */
export function clouds(bare: readonly { x: number; z: number; r: number }[]) {
  const [low, high, mixed] = [new Color('#8fd8f2'), new Color('#ffffff'), new Color()];
  // 1 つのかたまりは、大きな玉 1 つと、まわりの小さな玉 5 つ。下ほど、空の色を含む
  const shade = (_: number, y: number) => mixed.copy(low).lerp(high, Math.min(1, Math.max(0, y * 0.8 + 0.66))).clone();
  const shape = join(paint(blob(1, 0.96, 1, 2, 26), shade, RUBBER), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257 + spin(i) * 0.5, r = 0.5 + spin(i + 9) * 0.16; return paint(blob(r, r, r, 2, 17).translate(Math.cos(a) * 0.78, -0.22 + spin(i + 4) * 0.36, Math.sin(a) * 0.78), shade, RUBBER); }));
  const all: Puff[] = RINGS.flatMap(([r, many, big, deep], j) => Array.from({ length: many }, (_, i) => {
    const n = i + j * 40, a = (i + j * 0.5) / many * Math.PI * 2 + (spin(n + 3) - 0.5) * 0.2, far = r + (spin(n) - 0.5) * 0.7, [x, z] = [Math.cos(a) * far, Math.sin(a) * far], near = Math.min(9, ...bare.map(one => Math.hypot(x - one.x, z - one.z) - one.r));
    const size = big * (0.8 + spin(n + 7) * 0.42) * Math.min(1, Math.max(0.3, near * 0.55));
    return { x, z, y: rise(x, z) - size * deep + 0.1, size, yaw: spin(n + 1) * 6, sink: 0, by: 0 };
  }));
  const mesh = new InstancedMesh(shape, toy(), all.length), [m, q, s, at] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3()], Y = new Vector3(0, 1, 0);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const swell = (x: number, z: number) => 0.16 * Math.sin(x * 0.8 + 1.2 * Math.sin(z * 0.5)) * Math.sin(z * 0.7 + 0.6) + 0.1;
  const under = laid(cap((_x, _z, up) => mixed.set('#d6f0fb').lerp(high, Math.min(1, Math.max(0, up * 4))), RUBBER, swell, 40, 96));
  return {
    mesh, under,
    knock(to: Vector3, reach = 4.2) { for (const one of all) { const d = Math.hypot(one.x - to.x, one.z - to.z); if (d < reach) one.by -= 5.5 * (1 - d / reach); } },
    tick(dt: number, clock: number, push: { at: Vector3; by: Vector3 }, calm: boolean) {
      all.forEach((one, i) => {
        if (!calm) {
          const near = push.at.y < 90 ? Math.exp(-((one.x - push.at.x) ** 2 + (one.z - push.at.z) ** 2) * 0.2) : 0;
          one.by += ((-0.26 * near - one.sink) * 120 - one.by * 8) * dt; one.sink += one.by * dt;
        }
        const breath = calm ? 0 : 0.03 * Math.sin(clock * 1.1 + i * 1.7), high = one.size * (1 + one.sink + breath), wide = one.size * (1 - one.sink * 0.4 + breath * 0.5);
        mesh.setMatrixAt(i, m.compose(at.set(one.x, one.y, one.z), q.setFromAxisAngle(Y, one.yaw), s.set(wide, high, wide)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
