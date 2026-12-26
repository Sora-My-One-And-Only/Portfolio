import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three';
import { lit } from './bots';
import { plant } from './planet';
import { blob, join, paint, spin, tube } from './shapes';
import { CABLE, JOINT, LED, plastic, SHELL } from './studio';

const RED = '#ff2338', SUN = '#ffc400', LEAF = '#2f9e1d', PINK = '#ff5c86';
/** まるい木。幹は白い棒で、実は大きなつやのある玉 */
const tree = (tint: string) => () => join(
  paint(tube([[0, -0.15, 0], [0.06, 0.5, 0], [0, 1.25, 0]], t => 0.15 - 0.07 * t, { seg: 14, round: 12 }), SHELL), paint(blob(0.2, 0.07, 0.2, 3, 16).translate(0, 0.03, 0), JOINT),
  paint(blob(0.66, 0.62, 0.66, 2.3, 30).translate(0, 1.75, 0), tint), paint(blob(0.3, 0.28, 0.3, 2.3, 20).translate(0.55, 1.2, 0.18), tint), paint(blob(0.2, 0.19, 0.2, 2.3, 16).translate(-0.5, 1.12, 0.1), tint));
const KINDS: Record<string, () => BufferGeometry> = {
  tree: tree(RED), lemon: tree(SUN),
  tuft: () => join(...[[-0.09, 0.42, 0.34], [0.02, 0.56, 0.0], [0.11, 0.38, -0.36]].map(([x, h, lean]) => paint(tube([[x, -0.05, 0], [x - lean * 0.1, h * 0.55, 0], [x - lean * 0.42, h, 0.03]], t => 0.062 * (1 - t * 0.72), { seg: 7, round: 7 }), LEAF))),
  daisy: () => join(paint(tube([[0, -0.05, 0], [0.02, 0.3, 0], [0, 0.55, 0.04]], () => 0.035, { seg: 7, round: 7 }), LEAF), ...Array.from({ length: 7 }, (_, i) => paint(blob(0.075, 0.15, 0.045, 2, 10).translate(0, 0.17, 0).rotateZ(i / 7 * Math.PI * 2).translate(0, 0.6, 0.06), '#ffffff')), paint(blob(0.1, 0.1, 0.07, 2, 12).translate(0, 0.6, 0.09), SUN)),
  cactus: () => join(paint(blob(0.3, 0.8, 0.3, 2.6, 24).translate(0, 0.72, 0), '#22b573'), paint(tube([[0.2, 0.6, 0], [0.52, 0.62, 0], [0.55, 1.05, 0]], () => 0.13, { seg: 12, round: 10 }), '#22b573'), paint(tube([[-0.2, 0.85, 0], [-0.48, 0.86, 0], [-0.5, 1.2, 0]], () => 0.11, { seg: 12, round: 10 }), '#22b573'), paint(blob(0.14, 0.1, 0.14, 2, 12).translate(0, 1.54, 0), PINK)),
  // 珊瑚：枝分かれした、まるい管。先だけ色が明るい
  coral: () => join(...([[[0, -0.2, 0], [0.04, 0.5, 0], [-0.02, 1.16, 0]], [[0.02, 0.28, 0], [0.4, 0.5, 0.06], [0.46, 0.98, 0.08]], [[0, 0.42, 0], [-0.34, 0.62, -0.04], [-0.42, 0.94, -0.02]]] as [number, number, number][][]).flatMap((line, i) => {
    const thick = [0.2, 0.15, 0.13][i], tip = line[2];
    return [paint(tube(line, t => thick * (1 - t * 0.12), { seg: 16, round: 14 }), '#ff3d6e'), paint(blob(thick * 1.16, thick * 1.02, thick * 1.16, 2.3, 16).translate(...tip), '#ffd3de')];
  })),
  gem: () => join(paint(blob(0.26, 0.72, 0.26, 1.35, 16).translate(0, 0.5, 0), '#34d6ff'), paint(blob(0.16, 0.42, 0.16, 1.35, 12).rotateZ(-0.5).translate(0.3, 0.3, 0.05), '#8ae9ff'), paint(blob(0.13, 0.32, 0.13, 1.35, 12).rotateZ(0.55).translate(-0.26, 0.24, 0.08), '#8ae9ff')),
  stone: () => join(paint(blob(0.46, 0.34, 0.4, 3, 18).translate(0, 0.15, 0), '#dbe3ff'), paint(blob(0.24, 0.2, 0.22, 3, 14).translate(0.46, 0.08, 0.14), '#ffffff')),
  stud: () => join(paint(blob(0.32, 0.1, 0.32, 4, 20).translate(0, 0.03, 0), SHELL), paint(blob(0.18, 0.1, 0.18, 4, 16).translate(0, 0.09, 0), JOINT)),
  lamp: () => join(paint(tube([[0, -0.1, 0], [0, 0.6, 0], [0, 1.1, 0]], () => 0.055, { seg: 6, round: 10 }), SHELL), paint(blob(0.2, 0.24, 0.2, 2.4, 18).translate(0, 1.3, 0), LED), paint(blob(0.22, 0.05, 0.22, 3, 16).translate(0, 1.06, 0), JOINT)),
  loop: () => join(paint(tube([[-1.1, -0.35, 0], [-0.86, 0.5, 0], [0, 0.98, 0.1], [0.78, 0.5, 0.1], [1.05, -0.35, 0]], () => 0.12, { seg: 34, round: 12 }), CABLE), ...[[-1.05, 0], [1.02, 0.05]].map(([x, z]) => paint(blob(0.24, 0.12, 0.24, 3.4, 18).translate(x, 0.02, z), SHELL))),
  coil: () => join(paint(tube([[-0.96, -0.3, 0], [-0.78, 0.34, 0.04], [-0.42, 0.58, 0], [-0.06, 0.32, 0.12], [0.3, 0.24, 0.1], [0.66, 0.38, 0], [0.94, -0.3, -0.06]], () => 0.1, { seg: 34, round: 10 }), CABLE), paint(blob(0.2, 0.1, 0.2, 3.4, 16).translate(-0.88, 0.02, 0), SHELL), paint(blob(0.2, 0.1, 0.2, 3.4, 16).translate(0.86, 0.02, -0.08), SHELL)),
};

/** 種類・章・横・手前・大きさ・向き */
type Thing = [kind: string, k: number, lon: number, lat: number, size: number, yaw?: number];
const THINGS: Thing[] = [
  ['tree', 0, -0.57, 0.1, 0.9], ['tree', 0, -0.66, 0.3, 0.62, 1], ['tree', 0, 0.58, 0.08, 0.8, 2], ['tree', 0, 0.66, 0.34, 0.95, 1], ['lemon', 0, 0.5, 0.0, 0.6], ['lemon', 0, -0.47, 0.0, 0.56],
  ['loop', 0, 0.36, 0.72, 0.66, 0.3], ['coil', 0, -0.44, 0.7, 0.62, -0.4], ['stone', 0, -0.2, 0.74, 0.66], ['stone', 0, 0.52, 0.6, 0.76, 1], ['stud', 0, 0.1, 0.72, 0.66], ['stud', 0, -0.36, 0.6, 0.56],
  ...[[-0.52, 0.62], [-0.24, 0.6], [0.36, 0.62], [0.4, 0.8], [-0.6, 0.5], [0.05, 0.6], [0.6, 0.56]].map(([lon, lat], i): Thing => ['daisy', 0, lon, lat, 0.62 + spin(i) * 0.25, spin(i + 5) - 0.5]),
  ['cactus', 1, 0.62, 0.12, 1.7], ['cactus', 1, -0.74, 0.24, 1.25, 0.6], ['stone', 1, 0.36, 0.42, 1.5], ['stone', 1, -0.42, 0.5, 1.2, 2], ['stud', 1, 0.7, 0.44, 1.6], ['coil', 1, -0.16, 0.56, 1.7, 0.2],
  ['coral', 3, -0.62, 0.3, 1.5], ['coral', 3, 0.72, 0.24, 1.9, 0.6], ['coral', 3, 0.66, 0.5, 1.1, 2.4], ['lemon', 3, 0.98, 0.0, 1.2], ['stud', 3, -0.66, 0.6, 1.5],
  ['lamp', 4, -0.5, -0.1, 1.5], ['lamp', 4, 0.5, -0.1, 1.5], ['lamp', 4, -1, -0.1, 1.5], ['lamp', 4, 1, -0.1, 1.5],
  ['gem', 5, -0.62, 0.16, 2.2], ['gem', 5, 0.66, 0.3, 1.8, 1], ['gem', 5, -0.4, 0.52, 1.3, 2], ['tree', 5, 0.42, 0.04, 1.7], ['stone', 5, 0.2, 0.62, 1.3], ['stud', 5, -0.1, 0.5, 1.6],
  ['tree', 6, -0.8, 0.1, 1.3], ['lemon', 6, -0.64, 0.24, 0.95, 1], ['tree', 6, 0.82, 0.12, 1.5, 2], ['lemon', 6, 0.6, 0.04, 1], ['loop', 6, 0.66, 0.5, 1, -0.3], ['lamp', 6, -0.4, 0.02, 1.2], ['lamp', 6, 0.38, 0.02, 1.2],
  // 草は、表紙とお礼の章に、株で寄せて生やす
  ...Array.from({ length: 150 }, (_, i): Thing => { const clump = Math.floor(spin(i) * 26); const far = i % 5 === 4; return ['tuft', far ? 6 : 0, (spin(clump + 40) - 0.5) * (far ? 2.1 : 1.36) + (spin(i + 9) - 0.5) * 0.12, 0.02 + spin(clump + 80) * 0.78 + (spin(i + 19) - 0.5) * 0.08, (0.6 + spin(i + 29) * 0.7) * (far ? 1 : 0.66), spin(i + 39) * 3 - 1.5]; }),
];

interface Item { kind: string; k: number; slot: number; size: number; spot: Vector3; base: Quaternion; pop: number; up: number; lean: Vector3; swing: Vector3; stiff: number; foot: boolean }

/** 地面から生えているもの。手前へ回ってくると飛び出し、向こうへ回ると引っこむ。触れると、揺れて、つぶれて、戻る */
export function garden(light = false) {
  const all = new Group(), skin = lit(plastic('#ffffff', { vertexColors: true, roughness: 0.38 })), items: Item[] = [], sets = new Map<string, InstancedMesh>();
  const things = light ? THINGS.filter(([kind], i) => kind !== 'tuft' || i % 2) : THINGS;
  for (const kind of new Set(things.map(one => one[0]))) {
    const mine = things.filter(one => one[0] === kind), mesh = new InstancedMesh(KINDS[kind](), skin, mine.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    all.add(mesh);
    sets.set(kind, mesh);
    mine.forEach(([, k, lon, lat, size, yaw = 0], slot) => {
      const [spot, base] = [new Vector3(), new Quaternion()];
      plant(k, lon, lat, base, spot);
      base.multiply(new Quaternion().setFromAxisAngle(UP, yaw));
      items.push({ kind, k, slot, size, spot, base, pop: 0, up: 0, lean: new Vector3(), swing: new Vector3(), stiff: kind === 'tuft' || kind === 'daisy' ? 90 : 60, foot: kind === 'tuft' && !k && lat < 0.46 && Math.abs(lon) < 0.52 });
    });
  }
  const [m, q, tilt, s, world, local] = [new Matrix4(), new Quaternion(), new Quaternion(), new Vector3(), new Vector3(), new Vector3()];
  return {
    all,
    /** at を中心に、力を加える（つぶれて、はじける） */
    knock(at: Vector3, reach = 2.4, power = 7) { for (const one of items) { const d = one.spot.distanceTo(at); if (d < reach) one.up -= power * (1 - d / reach); } },
    /** seen は、その章のものを出しておくか。push は、マウスのある所と、その速さ。roll は、星球の回る勢い。short は、立体の字の足もとの草の丈（小さい字が、草に隠れないように） */
    tick(dt: number, turn: Quaternion, seen: (k: number) => boolean, push: { at: Vector3; by: Vector3 }, roll: Vector3, calm: boolean, short: number) {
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
        mesh.setMatrixAt(one.slot, m.compose(one.spot, q, s.set(wide, one.size * one.pop, wide).multiplyScalar(one.foot ? short : 1)));
      }
      for (const mesh of sets.values()) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
const UP = new Vector3(0, 1, 0), NONE = new Matrix4().makeScale(0, 0, 0);
