import { compactGraphics } from '../../graphics';
import { CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, PointLight, Shape, TorusGeometry, Vector2, type Object3D } from 'three';
import type { Planet } from './planet';
import { star } from './sun';

/** 腕の長さ（外の輪の半径を 1 とする）と、星の大きさ・回る速さ */
const ARMS = [[0.32, 0.076, 0.34], [0.50, 0.105, 0.24], [0.68, 0.098, 0.17], [0.84, 0.092, 0.12], [1.0, 0.115, 0.085]];
const LEVEL = 0.34;

/** 歯車。軸の高さに、少しずつ大きさを変えて重ねる */
function gear(radius: number, teeth: number, skin: MeshStandardMaterial) {
  const shape = new Shape();
  for (let i = 0; i < teeth * 4; i++) {
    const a = i / (teeth * 4) * Math.PI * 2, r = radius * (i % 4 < 2 ? 1 : 0.86);
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  return new Mesh(new ExtrudeGeometry(shape, { depth: 0.022, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }).rotateX(-Math.PI / 2), skin);
}

/** 連絡先に置く、真鍮の太陽系儀：ここまで旅してきた 5 つの星が、小さな模型になって、太陽のまわりを回る。半径は、およそ 1 */
export function orrery(planets: Planet[]) {
  const whole = new Group(), brass = new MeshStandardMaterial({ color: '#d99a4e', roughness: 0.34, metalness: 0.78 }), dark = new MeshStandardMaterial({ color: '#5b3620', roughness: 0.7 });
  const turned = (points: number[][], skin: MeshStandardMaterial) => new Mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 40), skin);
  whole.add(
    turned([[0, -0.42], [0.36, -0.42], [0.38, -0.39], [0.36, -0.35], [0.24, -0.33], [0.20, -0.30], [0, -0.30]], dark),
    turned([[0.12, -0.31], [0.13, -0.28], [0.055, -0.24], [0.040, -0.16], [0.052, -0.13], [0.030, -0.10], [0.024, 0.22], [0.04, 0.24], [0.02, 0.26], [0, 0.26]], brass),
    new Mesh(new TorusGeometry(0.37, 0.014, 8, 72).rotateX(Math.PI / 2).translate(0, -0.37, 0), brass),
  );
  const blaze = star(0.135), lamp = new PointLight('#ffd9a0', 1.5, 0, 1.1);
  blaze.body.position.y = lamp.position.y = LEVEL + 0.04;
  whole.add(blaze.body, lamp);
  const arms = ARMS.map(([long, size], i) => {
    const arm = new Group(), y = -0.09 + i * 0.052;
    // 歯車は 2 枚だけ。全部に付けると、松ぼっくりのように見える
    arm.add(i % 3 ? new Mesh(new CylinderGeometry(0.056 - i * 0.004, 0.056 - i * 0.004, 0.030, 24).translate(0, y, 0), brass) : gear(0.17 - i * 0.022, 22 - i * 2, brass).translateY(y - 0.012));
    arm.add(new Mesh(new CylinderGeometry(0.0095, 0.012, long, 10).rotateZ(-Math.PI / 2).translate(long / 2, y, 0), brass));
    arm.add(new Mesh(new CylinderGeometry(0.0075, 0.0095, LEVEL - y, 10).translate(long, (LEVEL + y) / 2, 0), brass));
    // 腕のつけ根の反対側に、つりあいのおもり
    arm.add(new Mesh(new CylinderGeometry(0.024, 0.024, 0.05, 16).rotateZ(Math.PI / 2).translate(-0.20 + i * 0.012, y, 0), brass));
    arm.add(new Mesh(new CylinderGeometry(0.008, 0.008, 0.20, 8).rotateZ(Math.PI / 2).translate(-0.10, y, 0), brass));
    const mini = planets[i].body.clone(true), lights: Object3D[] = [];
    const lite = compactGraphics();
    mini.traverse(one => {
      if (one instanceof PointLight || one.name === 'fire') lights.push(one);
      // 太陽系儀の上では星の直径は数十 px。地形を残し、森や輪だけ疎らにする。
      if (lite && one instanceof InstancedMesh && one.count > 8) one.count = Math.ceil(one.count / 4);
    });
    for (const one of lights) one.removeFromParent();
    mini.scale.setScalar(size / planets[i].radius);
    const seat = new Group().add(mini);
    seat.position.set(long, LEVEL + 0.02, 0);
    arm.add(seat);
    whole.add(arm);
    return { arm, seat };
  });
  return {
    whole,
    act(clock: number) {
      arms.forEach(({ arm, seat }, i) => { arm.rotation.y = 0.9 + i * 2.05 + clock * ARMS[i][2]; seat.rotation.y = clock * 0.25; });
    },
  };
}
