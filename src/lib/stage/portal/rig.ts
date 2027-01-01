import { CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, Vector2, Vector3, type Vector3Tuple } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import clamp from '../../../assets/models/portal/arm_clamp.pack?url';
import fork from '../../../assets/models/portal/arm_fork.pack?url';
import frame from '../../../assets/models/portal/arm_frame.pack?url';
import mount from '../../../assets/models/portal/arm_mount.pack?url';
import sleeve from '../../../assets/models/portal/arm_sleeve.pack?url';
import { isMesh, model, solid } from '../load';
import type { Stage } from '../room';
import type { Skins } from './panels';

/** 部品の寸法（scripts/scenes/make_arm.py）：壁から関節の芯まで・軸が出入りする筒の口・二またの根もと・板の裏の玉・骨組みを作ったときの板の大きさ（m） */
const [PIVOT, MOUTH, NECK, BALL, FIT] = [0.27, 0.69, 0.25, 0.25, [2.1, 1.4]];

/** 腕の部品。場所ごとに 1 度だけ読みこむ */
export async function rigs() {
  const [base, tube, claw, bones, grip] = await Promise.all([mount, sleeve, fork, frame, clamp].map(model));
  const rod = new Mesh(new CylinderGeometry(0.046, 0.046, 1, 20), new MeshStandardMaterial({ color: '#aeb6bd', metalness: 1, roughness: 0.24 }));
  const holds: Mesh[] = [];
  grip.traverse(one => { if (isMesh(one)) holds.push(one); });
  // metal は、映りこみ（glint.ts）を着せる部品
  return { base, tube, claw, bones, rod, metal: [base, tube, claw, bones, rod, grip], holds: holds.map(one => ({ shape: solid(one), skin: one.material as MeshStandardMaterial })) };
}
export type Rig = Awaited<ReturnType<typeof rigs>>;

/** 腕を留めた壁の、部屋の内側への向き */
const inward = ([x, y]: Vector3Tuple) => (y < 0.1 ? new Vector3(0, 1, 0) : y > 5.9 ? new Vector3(0, -1, 0) : new Vector3(-Math.sign(x), 0, 0));

const [turn, third] = [new Matrix4(), new Vector3()];
/** at に置いて、伸びる先（+y）を way へ、関節の軸（x）を axis へ向ける */
function seat(one: Object3D, at: Vector3, way: Vector3, axis: Vector3) {
  one.position.copy(at);
  one.quaternion.setFromRotationMatrix(turn.makeBasis(axis, way, third.crossVectors(axis, way)));
}

/** 板：文字を載せる白い面・うしろの黒い縁・裏の骨組み・上下の縁をくわえる留め具 */
function board({ bones, holds }: Rig, { pale }: Skins, w: number, h: number) {
  const plate = new Group();
  // 文字を載せる面は、読みやすいよう、しみのない白にする
  const face = new Mesh(new RoundedBoxGeometry(w, h, 0.1, 3, 0.03), new MeshStandardMaterial({ color: '#e4e9ec', roughness: 0.62, normalMap: pale.normalMap, normalScale: new Vector2(0.18, 0.18) }));
  face.position.z = -0.05;
  const rim = new Mesh(new RoundedBoxGeometry(w + 0.036, h + 0.036, 0.07, 2, 0.022), new MeshStandardMaterial({ color: '#23272b', metalness: 0.3, roughness: 0.5 }));
  rim.position.z = -0.076;
  const back = bones.clone();
  back.position.z = -0.111;
  const wide = Math.min(w / FIT[0], h / FIT[1]), behind = new Group().add(back);
  behind.scale.set(wide, wide, 1);
  plate.add(face, rim, behind);
  const spot = new Object3D();
  for (const { shape, skin } of holds) {
    const four = new InstancedMesh(shape, skin, 4);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, y], i) => {
      spot.position.set(x * w * 0.3, y * h / 2, 0);
      spot.rotation.z = y > 0 ? 0 : Math.PI;
      spot.updateMatrix();
      four.setMatrixAt(i, spot.matrix);
    });
    plate.add(four);
  }
  plate.traverse(one => { one.castShadow = one.receiveShadow = true; });
  return plate;
}

/** 壁の root に留めた腕と、その先の板。bend は、台座と板の真ん中から見た、ひじの場所 */
export function reach(stage: Stage, skins: Skins, rig: Rig, { at, turn: yaw, lean = 0, size: [w, h], root, bend }: { at: Vector3Tuple; turn: number; lean?: number; size: [number, number]; root: Vector3Tuple; bend: Vector3Tuple }) {
  const plate = board(rig, skins, w, h);
  plate.position.set(...at);
  plate.rotation.set(lean, yaw, 0, 'YXZ');
  const base = rig.base.clone(), [near, far] = [0, 1].map(() => ({ tube: rig.tube.clone(), rod: rig.rod.clone(), claw: rig.claw.clone() }));
  stage.scene.add(plate, base);
  for (const one of [near, far]) stage.scene.add(one.tube, one.rod, one.claw);
  base.traverse(one => { one.castShadow = true; });
  const out = inward(root), wall = new Vector3(...root), start = wall.clone().addScaledVector(out, PIVOT);
  const [tip, elbow, axis, way, flat] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  /** from の関節から to の関節まで、筒・軸・二またを並べる。足りない分だけ、軸が伸びる */
  const span = ({ tube, rod, claw }: typeof near, from: Vector3, to: Vector3) => {
    const long = way.subVectors(to, from).length();
    way.divideScalar(long);
    seat(tube, from, way, axis);
    rod.position.copy(from).addScaledVector(way, (MOUTH + long - NECK) / 2);
    rod.quaternion.copy(tube.quaternion);
    rod.scale.y = Math.max(0.02, long - NECK - MOUTH + 0.04);
    seat(claw, to, way.negate(), axis);
  };
  /** 腕を、いまの板の場所に合わせる */
  const follow = () => {
    plate.updateMatrixWorld();
    tip.set(0, 0, -BALL).applyMatrix4(plate.matrixWorld);
    elbow.set(...bend).addScaledVector(start, 0.5).addScaledVector(tip, 0.5);
    axis.crossVectors(way.subVectors(elbow, start), flat.subVectors(tip, elbow)).normalize();
    span(near, start, elbow);
    span(far, elbow, tip);
    seat(base, wall, out, flat.copy(axis).addScaledVector(out, -axis.dot(out)).normalize());
  };
  follow();
  return { plate, follow };
}
