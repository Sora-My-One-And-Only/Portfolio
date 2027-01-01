import type { Vector3Tuple } from 'three';
import { CUE } from '../cue';
import { drift } from '../drift';
import { wind } from '../leaves';
import type { Gate } from '../gate';
import type { Room } from '../room';
import { onto, type Sheet } from '../sheet';
import { glint } from './glint';
import { chamber, framed, lightPanel, shell, skins, walls } from './panels';
import { reach, rigs } from './rig';

export const ENTRY: Gate = { at: [0, 1.8, 0], turn: Math.PI, size: [1.96, 3.2], color: '#18a0f5' };
const EXIT: Gate = { at: [0, 1.8, -12], turn: 0, size: [1.96, 3.2], color: '#18a0f5' };

/** 4 枚のパネルの置き場所。並びは、プロフィールの項目の順 */
const SEATS = [
  { at: [2.12, 2.72, -7.5], turn: -0.14, lean: 0.06, root: [3.0, 6, -9.0], bend: [-0.82, 0.22, -0.13] },
  { at: [4.32, 2.66, -7.2], turn: -0.32, lean: 0.05, root: [6, 4.2, -9.0], bend: [-0.30, 1.12, -0.10] },
  { at: [2.16, 1.14, -7.4], turn: -0.15, lean: -0.08, root: [3.0, 0, -9.0], bend: [0.70, 0.65, -0.42] },
  { at: [4.36, 1.10, -7.1], turn: -0.31, lean: -0.08, root: [6, 0.6, -9.0], bend: [0.08, 0.65, -0.24] },
] satisfies { at: Vector3Tuple; turn: number; lean: number; root: Vector3Tuple; bend: Vector3Tuple }[];
const PANEL: [number, number] = [2.1, 1.4];
const sheets: Record<string, Sheet> = {};

/** 動いている試験室：壁から外れたパネルが、腕の先でこちらを向く。指した 1 枚が、前へ出てくる */
export const ARMS: Room = {
  entry: ENTRY,
  exit: EXIT,
  sheets,
  async build(stage) {
    const { scene, each } = stage;
    const [skin, rig] = await Promise.all([skins(), rigs()]);
    await glint(stage, 'lab', rig.metal);
    const empty = new Set(['right 5 3', 'right 5 2', 'right 5 0', 'left 4 4']);
    const face = (side: string) => (column: number, row: number) => {
      if (empty.has(`${side} ${column} ${row}`) || (side === 'back' && (column === 4 || column === 5) && row < 3) || (side === 'roof' && row === 5 && (column === 3 || column === 6))) return null;
      return { dark: side === 'back' ? row === 3 || column === 0 || column === 9 : side === 'floor' ? column === 0 || column === 9 : row === 4 };
    };
    scene.add(...walls(skin, chamber(10, 10, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') }), 9), framed(skin.pale, EXIT), shell([-7, -0.6, -13.2], [7, 6.6, 2]));
    for (const x of [-1.8, 1.8]) scene.add(lightPanel([x, 5.99, -5.4], [1.1, 1.1], { power: 90 }).group);
    scene.add(lightPanel([0, 5.9, -1.4], [2.2, 0.5], { power: 70, shadow: false }).group);
    // 左の札：それ自身が光る板
    const sign = reach(stage, skin, rig, { at: [-2.62, 2.06, -6.9], turn: 0.2, size: [3.9, 3.7], root: [-6, 3.0, -9.0], bend: [-0.1, 0.67, -0.5] });
    sheets.sign1 = onto(sign.plate, 3.9, 3.7);
    const panels = SEATS.map((seat, i) => {
      const made = reach(stage, skin, rig, { ...seat, size: PANEL });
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
