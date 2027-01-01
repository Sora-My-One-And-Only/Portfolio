import { compactGraphics } from '../../graphics';
import { Group, InstancedMesh, PointLight, type Mesh, type Vector3Tuple } from 'three';
import meadow from '../../../assets/models/plants/meadow.pack?url';
import sprig from '../../../assets/models/plants/sprig.pack?url';
import bottles from '../../../assets/models/rescue/bottles.pack?url';
import farmhouse from '../../../assets/models/rescue/farmhouse.pack?url';
import firepit from '../../../assets/models/rescue/firepit.pack?url';
import flash from '../../../assets/models/rescue/flash.pack?url';
import knife from '../../../assets/models/rescue/knife.pack?url';
import medkit from '../../../assets/models/rescue/medkit.pack?url';
import pistol from '../../../assets/models/rescue/pistol.pack?url';
import rifle from '../../../assets/models/rescue/rifle.pack?url';
import shells from '../../../assets/models/rescue/shells.pack?url';
import counter from '../../../assets/models/rescue/stall.pack?url';
import strongbox from '../../../assets/models/rescue/strongbox.pack?url';
import yard from '../../../assets/models/rescue/yard.pack?url';
import bare from '../../../assets/models/trees/bare.pack?url';
import litter from '../../../assets/models/trees/litter.pack?url';
import twisted from '../../../assets/models/trees/twisted.pack?url';
import { built } from '../clad';
import { drift } from '../drift';
import { flame } from '../flame';
import { ground, surface } from '../ground';
import { field } from '../field';
import { dye, seeded, wind, type Patch } from '../leaves';
import { isMesh, model } from '../load';
import { put } from '../put';
import type { Room } from '../room';
import { torch } from '../torch';
import { henhouse, loadHen } from './hen';
import { loadDealer, merchant } from './merchant';

/** 同じ家の各壁や木をまとめる。変形や透明の並べ替えが必要な物は個別に描く。 */
function batchScenery(root: Group) {
  root.updateMatrixWorld(true);
  const groups = new Map<string, Mesh[]>();
  root.traverseVisible(one => {
    if (!isMesh(one) || one instanceof InstancedMesh || one.material.transparent || one.morphTargetInfluences
      || 'isSkinnedMesh' in one || one.matrixWorld.determinant() <= 0) return;
    const id = [one.geometry.id, one.material.id, one.renderOrder, one.layers.mask].join('/');
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(one);
  });
  const inverse = root.matrixWorld.clone().invert();
  for (const parts of groups.values()) {
    if (parts.length < 2) continue;
    const first = parts[0];
    const group = new InstancedMesh(first.geometry, first.material, parts.length);
    group.layers.mask = first.layers.mask;
    group.renderOrder = first.renderOrder;
    group.receiveShadow = first.receiveShadow;
    parts.forEach((part, i) => {
      group.setMatrixAt(i, part.matrixWorld.clone().premultiply(inverse));
      part.removeFromParent();
    });
    root.add(group);
  }
}

/** 隠した物（彩蛋）の場所。動く物は、動かす側が書きかえる */
const PINS: NonNullable<Room['pins']> = {};
/** たき火 */
const CAMP: Vector3Tuple = [-5.3, 0.14, 6.1];

/** 村の外れ：石と板の納屋、外階段、庭先の荷車と薪、葉の落ちた木。マウスの懐中電灯で照らして見る（モデルは scripts/scenes/make_village.py と make_trees.py） */
export const VILLAGE: Room = {
  pins: PINS,
  shadow: { around: [0, 0, -4], reach: 24 },
  async build(stage) {
    const { scene, each } = stage;
    const lite = compactGraphics();
    const [[house, tools, pit, stand, tall, bent], wares, [lawn, weeds, leaves], mud, chicken, dealer] = await Promise.all([
      Promise.all([farmhouse, yard, firepit, counter, bare, twisted].map(built)),
      Promise.all([bottles, strongbox, medkit, pistol, rifle, knife, flash, shells].map(stage.prop)),
      Promise.all([meadow, sprig, litter].map(model)), surface('brown_mud_leaves_01', { tint: '#b7ada0' }),
      loadHen(), loadDealer(),
    ]);
    const height = (x: number, z: number) => 0.10 * Math.sin(x * 0.7 + z * 0.4) + 0.06 * Math.sin(z * 1.3 - x * 0.5) + 0.02 * Math.max(0, Math.abs(x) - 9) ** 1.6;
    const buildings = new Group();
    buildings.add(ground(mud, { size: [90, 90], cells: lite ? 88 : 200, tile: 2.6, height }), put(house, [0, 0, 0]), put(tools, [0, 0, 0]),
      put(house, [15, -0.3, -22], 0.9), put(house, [-13, -0.2, -24], -0.5, 0.92), put(pit, [-5.3, 0.05, 6.1]),
      ...([[-9.5, -9, 0.4, 0.9], [11.5, -3.5, 2, 0.85], [-5, -19, 1.2, 1.1], [2, -24, 4.4, 1.2], [-15, -3, 5, 0.95], [19, -14, 2.6, 1.1]] as const).map(([x, z, turn, size]) => put(tall, [x, height(x, z), z], turn, size)),
      ...([[-13, 6.5, 2.4, 0.95], [8.6, -11.5, 0.5, 0.95], [-19, -11, 1.2, 1.15]] as const).map(([x, z, turn, size]) => put(bent, [x, height(x, z), z], turn, size)));
    scene.add(buildings);
    if (lite) {
      // 村と庭は動かない。青い火、品物や人形はこの組の外で動かす。
      batchScenery(buildings);
      buildings.updateMatrixWorld(true);
      buildings.traverse(part => { part.matrixAutoUpdate = false; part.matrixWorldAutoUpdate = false; });
    }
    // 武器商人の台。品物は、台と一緒に向きを変える
    const stall = new Group();
    const top = 0.93;
    stall.add(put(stand, [0, 0, 0]), ...([[0.46, -0.26, 0.2, 0.9], [-0.66, -0.12, 0.25, 0.85], [0.10, -0.18, -0.3, 0.8], [0.56, 0.16, 0.4, 1.1], [-0.08, 0.36, 0.06, 0.95], [-0.24, 0.14, 0.5, 1], [0.90, 0.10, 1.9, 0.9], [0.86, -0.24, 0.5, 1]] as const).map(([x, z, turn, size], i) => put(wares[i], [x, top, z], turn, size)));
    stall.position.set(4.1, 0, -5.4);
    stall.rotation.y = 2.54;
    scene.add(stall);
    const random = seeded(11);
    // 踏み固められた道（斜めの帯）と、家の中には、草を生やさない
    const spots = (count: number, size: number, bald: number): Patch[] => {
      const list: Patch[] = [];
      for (let i = 0; i < count; i++) {
        const [x, z] = [random() * 44 - 22, random() * 38 - 27];
        if (Math.abs(x) < 3.6 && Math.abs(z) < 4.7) continue;
        if (Math.abs(x - 0.4 * z - 3) > 1.6 || random() < bald) list.push({ x, y: height(x, z), z, size });
      }
      return list;
    };
    const plant = field(stage);
    const dry = dye('#a39271', 0.85);
    scene.add(...plant(lawn, spots(lite ? 440 : 2600, 1.5, 0.10), random, { skin: dry }), ...plant(weeds, spots(lite ? 115 : 420, 1.9, 0.05), random, { skin: dry }),
      ...plant(leaves, spots(lite ? 390 : 3200, 1.05, 0.7).map(one => ({ ...one, y: one.y + 0.015, lean: 0.5 })), random, { sway: 0, upright: 0.3 }));
    const camp = flame({ at: CAMP, size: [0.62, 0.95], core: '#ffd28a', edge: '#ff6a1c', power: 34, reach: 16, sparks: lite ? 22 : 50, shadow: !lite });
    // 武器商人のしるしの、青い火。台の上の鉢で燃えて、品物を照らす。縁の明かりは、ふつうの火の色
    const blue = flame({ at: [4.13, 1.0, -5.52], size: [0.15, 0.36], core: '#c4e6ff', edge: '#2a6cff', power: 15, reach: 9, sparks: lite ? 10 : 16, shadow: !lite });
    const hung = new PointLight('#ffab5c', 6, 6, 1.8);
    hung.position.set(5.59, 1.62, -5.42);
    scene.add(camp.fire, blue.fire, hung, drift({ count: lite ? 160 : 500, size: 0.02, box: [14, 6, 14], flow: [0.12, -0.02, 0.06], stray: 0.5, color: '#cfe0f0', power: 0.6, opacity: 0.5, glow: true }));
    const lamp = torch(stage, { power: 190 });
    henhouse(stage, { height, fire: CAMP, pins: PINS }, chicken);
    each(now => { wind.value = now.clock; camp.flicker(now.clock); blue.flicker(now.clock); });
    // 青い火の明かりを、さらに強めるので、火のあとに動かす
    merchant(stage, stall, blue, lamp, PINS, dealer);
  },
};
