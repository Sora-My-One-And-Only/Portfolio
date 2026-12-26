import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { dice, ramp } from '../maths';

const [ROWS, FORKS] = [30, 5];
/** 雷。空から地面へ、ぎざぎざに落ちて、枝分かれする。1 回だけ光って、ゆっくり消える（点滅させない） */
export function bolts() {
  const shape = new BufferGeometry(), many = ROWS * 2 + FORKS * 10 * 2, spot = new BufferAttribute(new Float32Array(many * 3), 3).setUsage(DynamicDrawUsage), index: number[] = [];
  shape.setAttribute('position', spot); for (let i = 0; i < ROWS - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); for (let f = 0; f < FORKS; f++) for (let i = 0; i < 9; i++) { const a = ROWS * 2 + f * 20 + i * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } shape.setIndex(index);
  const look = new MeshBasicMaterial({ color: new Color('#d8d2ff'), transparent: true, blending: AdditiveBlending, depthWrite: false, side: 2, toneMapped: false }), mesh = new Mesh(shape, look); mesh.frustumCulled = false; mesh.renderOrder = 4;
  const [side, a] = [new Vector3(), new Vector3()]; let [age, power, salt] = [9, 0, 0];
  return {
    mesh, at: new Vector3(),
    /** foot は落ちる所、eye はカメラ */
    strike(foot: Vector3, eye: Vector3, strength: number) {
      age = 0; power = strength; salt++; this.at.copy(foot); side.subVectors(foot, eye).setY(0).normalize(); side.set(-side.z, 0, side.x); const tall = 118, far = foot.distanceTo(eye), wide = far * 0.0030, put = (n: number, x: number, y: number, w: number) => { a.copy(foot).addScaledVector(side, x); spot.setXYZ(n * 2, a.x - side.x * w, y, a.z - side.z * w); spot.setXYZ(n * 2 + 1, a.x + side.x * w, y, a.z + side.z * w); };
      const path: [number, number][] = []; let x = 0; for (let i = 0; i < ROWS; i++) { const t = i / (ROWS - 1); x += (dice(i, salt, 5) - 0.5) * 7.5 * (0.3 + t); path.push([x, foot.y + t * tall]); put(i, x, foot.y + t * tall, wide * (0.5 + 0.7 * t)); }
      for (let f = 0; f < FORKS; f++) { const from = 9 + Math.floor(dice(f, salt, 7) * 16), way = dice(f, salt, 9) > 0.5 ? 1 : -1; let [bx, by] = path[from]; for (let i = 0; i < 10; i++) { put(ROWS + f * 10 + i, bx, by, wide * 0.42 * (1 - i / 9)); bx += way * (1.2 + 3.0 * dice(i, f, salt)); by -= 1.4 + 3.2 * dice(i, f + 9, salt); } }
      spot.needsUpdate = true;
    },
    /** いまの明るさ（0〜1）。まわりの雲と地面を照らすのにも使う */
    tick(dt: number) { age += dt; const k = power * ramp(0, 0.05, age) * (1 - ramp(0.10, 1.5, age)) ** 1.6; look.opacity = Math.min(1, k * 1.5) * (1 - ramp(0.18, 0.75, age)); mesh.visible = look.opacity > 0.01; return k; },
  };
}
