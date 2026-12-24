import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector2, Vector3, type Object3D, type Vector3Tuple } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CUE } from '../cue';
import { drift } from '../drift';
import { wind } from '../leaves';
import type { Gate } from '../gate';
import type { Room, Stage } from '../room';
import { onto, type Sheet } from '../sheet';
import { chamber, framed, lightPanel, shell, skins, walls, type Skins } from './panels';

export const ENTRY: Gate = { at: [0, 1.8, 0], turn: Math.PI, size: [1.96, 3.2], color: '#18a0f5' };
const EXIT: Gate = { at: [0, 1.8, -12], turn: 0, size: [1.96, 3.2], color: '#18a0f5' };

const steel = () => new MeshStandardMaterial({ color: '#5c646b', metalness: 0.85, roughness: 0.42 });
const up = new Vector3(0, 1, 0);
/** 2 点の間に渡す棒 */
function rod(from: Vector3, to: Vector3, one: Mesh) {
  const way = to.clone().sub(from);
  one.position.copy(from).addScaledVector(way, 0.5);
  one.scale.set(1, way.length(), 1);
  one.quaternion.copy(new Quaternion().setFromUnitVectors(up, way.normalize()));
}

/** 壁から伸びた腕と、その先のパネル。root は壁の側、joint は曲がり角の、パネルから見た場所 */
export function reach(stage: Stage, { pale }: Skins, { at, turn, lean = 0, size: [w, h], root, joint }: { at: Vector3Tuple; turn: number; lean?: number; size: [number, number]; root: Vector3Tuple; joint: Vector3Tuple }) {
  const plate = new Group();
  // 文字を載せる板は、読みやすいよう、しみのない白にする
  const skin = new MeshStandardMaterial({ color: '#e4e9ec', roughness: 0.62, normalMap: pale.normalMap, normalScale: new Vector2(0.18, 0.18) });
  const face = new Mesh(new RoundedBoxGeometry(w, h, 0.1, 3, 0.03), skin), metal = steel();
  face.position.z = -0.05;
  const back = new Mesh(new RoundedBoxGeometry(w * 0.4, h * 0.4, 0.1, 2, 0.02), metal);
  back.position.z = -0.14;
  plate.add(face, back);
  plate.position.set(...at);
  plate.rotation.set(lean, turn, 0, 'YXZ');
  const [lower, upper] = [0.07, 0.05].map(r => new Mesh(new CylinderGeometry(r, r, 1, 16), metal));
  const knees = [0.13, 0.11].map(r => new Mesh(new SphereGeometry(r, 20, 14), metal));
  for (const one of [face, back, lower, upper, ...knees]) one.castShadow = one.receiveShadow = true;
  stage.scene.add(plate, lower, upper, ...knees);
  const [base, tip, knee] = [new Vector3(...root), new Vector3(), new Vector3()];
  /** 腕を、いまのパネルの場所に合わせる */
  const follow = () => {
    plate.updateMatrixWorld();
    tip.set(0, 0, -0.18).applyMatrix4(plate.matrixWorld);
    knee.copy(tip).add(new Vector3(...joint));
    rod(base, knee, lower);
    rod(knee, tip, upper);
    knees[0].position.copy(knee);
    knees[1].position.copy(tip);
  };
  follow();
  return { plate, follow };
}

/** 4 枚のパネルの置き場所。並びは、プロフィールの項目の順 */
const SEATS = [
  { at: [2.12, 2.72, -7.5], turn: -0.14, lean: 0.06, root: [2.9, 6, -9.4], joint: [0.4, 1.4, -0.8] },
  { at: [4.32, 2.66, -7.2], turn: -0.32, lean: 0.05, root: [6, 4.8, -8.3], joint: [0.9, 1.0, -0.8] },
  { at: [2.16, 1.14, -7.4], turn: -0.15, lean: -0.08, root: [2.9, 0, -9.2], joint: [0.3, 0.1, -1.0] },
  { at: [4.36, 1.10, -7.1], turn: -0.31, lean: -0.08, root: [6, 0.6, -8.5], joint: [0.8, 0.3, -0.8] },
] satisfies { at: Vector3Tuple; turn: number; lean: number; root: Vector3Tuple; joint: Vector3Tuple }[];
const PANEL: [number, number] = [2.1, 1.4];
const sheets: Record<string, Sheet> = {};

/** 動いている試験室：壁から外れたパネルが、腕の先でこちらを向く。指した 1 枚が、前へ出てくる */
export const ARMS: Room = {
  entry: ENTRY,
  exit: EXIT,
  sheets,
  async build(stage) {
    const { scene, each } = stage;
    const skin = await skins();
    const empty = new Set(['right 5 3', 'right 5 2', 'right 5 0', 'left 4 4']);
    const face = (side: string) => (column: number, row: number) => {
      if (empty.has(`${side} ${column} ${row}`) || (side === 'back' && (column === 4 || column === 5) && row < 3) || (side === 'roof' && row === 5 && (column === 3 || column === 6))) return null;
      return { dark: side === 'back' ? row === 3 || column === 0 || column === 9 : side === 'floor' ? column === 0 || column === 9 : row === 4 };
    };
    scene.add(...walls(skin, chamber(10, 10, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') }), 9), framed(skin.pale, EXIT), shell([-7, -0.6, -13.2], [7, 6.6, 2]));
    for (const x of [-1.8, 1.8]) scene.add(lightPanel([x, 5.99, -5.4], [1.1, 1.1], { power: 90 }).group);
    scene.add(lightPanel([0, 5.9, -1.4], [2.2, 0.5], { power: 70, shadow: false }).group);
    // 左の札：それ自身が光る板
    const sign = reach(stage, skin, { at: [-2.62, 2.06, -6.9], turn: 0.2, size: [3.9, 3.7], root: [-6, 2.4, -8.9], joint: [-1.2, 0.2, -0.9] });
    sheets.sign1 = onto(sign.plate, 3.9, 3.7);
    const panels = SEATS.map((seat, i) => {
      const made = reach(stage, skin, { ...seat, size: PANEL });
      sheets[`arm${i}`] = onto(made.plate, ...PANEL);
      return { ...made, seat, on: 0 };
    });
    scene.add(drift({ count: 160, size: 0.010, box: [10, 5, 10], flow: [0.01, -0.01, 0.01], stray: 0.4, color: '#ffffff', power: 0.8, opacity: 0.5, glow: true }));
    each((now, seconds) => {
      wind.value = now.clock;
      panels.forEach((one, i) => {
        one.on += ((CUE.value === i ? 1 : 0) - one.on) * (1 - Math.exp(-seconds * 7));
        const { at, turn, lean } = one.seat;
        one.plate.position.set(at[0] - 0.16 * one.on, at[1], at[2] + 0.42 * one.on + 0.012 * Math.sin(now.clock * 0.9 + i * 2));
        one.plate.rotation.set(lean * (1 - one.on), turn * (1 - 0.25 * one.on), 0, 'YXZ');
        one.follow();
      });
    });
  },
};
export type Part = Object3D;
