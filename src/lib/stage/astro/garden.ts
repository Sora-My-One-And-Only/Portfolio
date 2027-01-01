import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { KINDS } from './kinds';
import type { Bare } from './lawn';
import { plant } from './planet';
import { spin } from './shapes';
import { toy } from './studio';

/** 種類・章・横・手前・大きさ・向き */
type Thing = [kind: string, k: number, lon: number, lat: number, size: number, yaw?: number];
const THINGS: Thing[] = [
  ['tree', 0, -0.57, 0.1, 0.9], ['tree', 0, -0.66, 0.3, 0.62, 1], ['tree', 0, 0.58, 0.08, 0.8, 2], ['tree', 0, 0.66, 0.34, 0.95, 1], ['lemon', 0, 0.5, 0.0, 0.6], ['lemon', 0, -0.47, 0.0, 0.56],
  ['loop', 0, 0.36, 0.72, 0.66, 0.3], ['coil', 0, -0.44, 0.7, 0.62, -0.4], ['stone', 0, -0.2, 0.74, 0.66], ['stone', 0, 0.52, 0.6, 0.76, 1], ['stud', 0, 0.1, 0.72, 0.66], ['stud', 0, -0.36, 0.6, 0.56],
  ...[[-0.52, 0.62], [-0.24, 0.6], [0.36, 0.62], [0.4, 0.8], [-0.6, 0.5], [0.05, 0.6], [0.6, 0.56]].map(([lon, lat], i): Thing => ['daisy', 0, lon, lat, 0.62 + spin(i) * 0.25, spin(i + 5) - 0.5]),
  ['cactus', 1, 0.62, 0.12, 1.7], ['cactus', 1, -0.74, 0.24, 1.25, 0.6], ['stone', 1, 0.36, 0.42, 1.5], ['stone', 1, -0.42, 0.5, 1.2, 2], ['stud', 1, 0.7, 0.44, 1.6], ['coil', 1, -0.16, 0.56, 1.7, 0.2],
  ['coral', 3, -1.02, 0.2, 1.35], ['coral', 3, 0.72, 0.24, 1.9, 0.6], ['coral', 3, 0.66, 0.5, 1.1, 2.4], ['lemon', 3, 0.98, 0.0, 1.2], ['stud', 3, -0.66, 0.6, 1.5],
  ['lamp', 4, -0.5, -0.1, 1.5], ['lamp', 4, 0.5, -0.1, 1.5], ['lamp', 4, -1, -0.1, 1.5], ['lamp', 4, 1, -0.1, 1.5],
  ['gem', 5, -0.62, 0.16, 2.2], ['gem', 5, 0.66, 0.3, 1.8, 1], ['gem', 5, -0.4, 0.52, 1.3, 2], ['tree', 5, 0.42, 0.04, 1.7], ['stone', 5, 0.2, 0.62, 1.3], ['stud', 5, -0.1, 0.5, 1.6],
  ['tree', 6, -0.8, 0.1, 1.3], ['lemon', 6, -0.64, 0.24, 0.95, 1], ['tree', 6, 0.82, 0.12, 1.5, 2], ['lemon', 6, 0.6, 0.04, 1], ['loop', 6, 0.66, 0.5, 1, -0.3], ['lamp', 6, -0.4, 0.02, 1.2], ['lamp', 6, 0.38, 0.02, 1.2],
];

/** 物の足もと（物の座標の、横・奥・半径）。芝は、ここをよけて生える */
const FEET: Record<string, [x: number, z: number, r: number][]> = { tree: [[0, 0, 0.19]], lemon: [[0, 0, 0.19]], loop: [[-1.05, 0, 0.26], [1.02, 0.05, 0.26]], coil: [[-0.88, 0, 0.22], [0.86, -0.08, 0.22]], stone: [[0, 0, 0.5], [0.46, 0.16, 0.26]], stud: [[0, 0, 0.34]] };
export const feet = (k: number): Bare[] => THINGS.filter(one => one[1] === k).flatMap(([kind, , lon, lat, size, yaw = 0]) => (FEET[kind] ?? []).map(([x, z, r]) => {
  const [spot, base] = [new Vector3(), new Quaternion()]; plant(k, lon, lat, base, spot);
  return { at: new Vector3(x * size, 0, z * size).applyQuaternion(base.multiply(new Quaternion().setFromAxisAngle(UP, yaw))).add(spot), r: r * size };
}));

interface Item { kind: string; k: number; slot: number; size: number; spot: Vector3; base: Quaternion; pop: number; up: number; lean: Vector3; swing: Vector3; stiff: number }

/** 地面から生えているもの。手前へ回ってくると飛び出し、向こうへ回ると引っこむ。触れると、揺れて、つぶれて、戻る */
export function garden() {
  const all = new Group(), skin = toy(), items: Item[] = [], sets = new Map<string, InstancedMesh>();
  for (const kind of new Set(THINGS.map(one => one[0]))) {
    const mine = THINGS.filter(one => one[0] === kind), mesh = new InstancedMesh(KINDS[kind](), skin, mine.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    all.add(mesh);
    sets.set(kind, mesh);
    mine.forEach(([, k, lon, lat, size, yaw = 0], slot) => {
      const [spot, base] = [new Vector3(), new Quaternion()];
      plant(k, lon, lat, base, spot);
      base.multiply(new Quaternion().setFromAxisAngle(UP, yaw));
      items.push({ kind, k, slot, size, spot, base, pop: 0, up: 0, lean: new Vector3(), swing: new Vector3(), stiff: kind === 'daisy' ? 90 : 60 });
    });
  }
  const [m, q, tilt, s, world, local] = [new Matrix4(), new Quaternion(), new Quaternion(), new Vector3(), new Vector3(), new Vector3()];
  return {
    all,
    /** at を中心に、力を加える（つぶれて、はじける） */
    knock(at: Vector3, reach = 2.4, power = 7) { for (const one of items) { const d = one.spot.distanceTo(at); if (d < reach) one.up -= power * (1 - d / reach); } },
    /** seen は、その章のものを出しておくか。push は、マウスのある所と、その速さ。roll は、星球の回る勢い */
    tick(dt: number, turn: Quaternion, seen: (k: number) => boolean, push: { at: Vector3; by: Vector3 }, roll: Vector3, calm: boolean) {
      for (const one of items) {
        world.copy(one.spot).applyQuaternion(turn);
        const goal = seen(one.k) && world.z > (one.pop > 0.5 ? -2.4 : -0.9) ? 1 : 0;
        if (calm) one.pop = goal;
        else {
          one.up += ((goal - one.pop) * 190 - one.up * 13) * dt;
          one.pop = Math.max(0, one.pop + one.up * dt);
          if (!goal && one.pop < 0.03) { one.pop = 0; one.up = 0; }
        }
        const mesh = sets.get(one.kind)!;
        if (one.pop < 0.01) { mesh.setMatrixAt(one.slot, NONE); continue; }
        if (!calm) {
          // マウスの通ったほうへ、しなる。星球が回ると、遅れて倒れる
          local.copy(push.by).applyQuaternion(tilt.copy(one.base).invert());
          const near = Math.exp(-one.spot.distanceToSquared(push.at) * 1.3);
          world.copy(roll).applyQuaternion(tilt);
          one.swing.x += ((local.z * near * 26 + world.x * 1.6) - one.lean.x * one.stiff - one.swing.x * 5) * dt;
          one.swing.z += ((-local.x * near * 26 + world.z * 1.6) - one.lean.z * one.stiff - one.swing.z * 5) * dt;
          one.lean.addScaledVector(one.swing, dt).clampLength(0, 0.9);
        }
        q.copy(one.base).multiply(tilt.setFromAxisAngle(s.set(1, 0, 0), one.lean.x)).multiply(tilt.setFromAxisAngle(s.set(0, 0, 1), one.lean.z));
        const wide = one.size * Math.min(1.3, 0.35 + 0.65 * Math.max(0, one.pop) + (1 - one.pop) * 0.3);
        mesh.setMatrixAt(one.slot, m.compose(one.spot, q, s.set(wide, one.size * one.pop, wide)));
      }
      for (const mesh of sets.values()) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
const UP = new Vector3(0, 1, 0), NONE = new Matrix4().makeScale(0, 0, 0);
