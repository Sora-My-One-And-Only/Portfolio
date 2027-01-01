import { compactGraphics } from '../../graphics';
import smallMoss from '../../../assets/compact/surfaces/concrete_moss-diff.webp';
import { CanvasTexture, Group, HemisphereLight, type Object3D } from 'three';
import crate from '../../../assets/models/portal/crate.pack?url';
import ducts from '../../../assets/models/portal/ducts.pack?url';
import opener from '../../../assets/models/portal/opener.pack?url';
import wireless from '../../../assets/models/portal/radio.pack?url';
import bush from '../../../assets/models/plants/bush.pack?url';
import frond from '../../../assets/models/plants/frond.pack?url';
import meadow from '../../../assets/models/plants/meadow.pack?url';
import rosette from '../../../assets/models/plants/rosette.pack?url';
import sprig from '../../../assets/models/plants/sprig.pack?url';
import moss from '../../../assets/surfaces/concrete_moss-diff.webp';
import { drift } from '../drift';
import { plant, seeded, wind, type Patch } from '../leaves';
import { isMesh, model, tiled } from '../load';
import { put } from '../put';
import type { Room, Stage } from '../room';
import { shaft } from '../shaft';
import { weather } from '../weather';
import { den, dig, LEAN, PINS } from './den';
import { glint } from './glint';
import { chamber, framed, shell, skins, walls } from './panels';

const EXIT = { at: [2.4, 1.8, -12] as [number, number, number], turn: 0, size: [1.96, 3.2] as [number, number], color: '#ff7a14' };

/** 木もれ日の模様（天井の穴から落ちる光の筋に使う） */
function dapple() {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 128;
  const pen = paper.getContext('2d')!, random = seeded(5);
  pen.fillStyle = '#6d7466';
  pen.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [random() * 128, random() * 128, 5 + random() * 20], light = pen.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, random() < 0.45 ? '#1d211a' : '#fffbe6');
    light.addColorStop(1, 'transparent');
    pen.fillStyle = light;
    pen.fillRect(0, 0, 128, 128);
  }
  const made = new CanvasTexture(paper);
  made.colorSpace = 'srgb';
  return made;
}

/** 手に持った、穴を開ける道具。首を振ると少し遅れてついてきて、部屋を出るときには下ろす */
export function carry({ camera, each, scene }: Stage, tool: Object3D, down: (chapter: number) => number) {
  const hand = new Group().add(tool);
  tool.rotation.set(0.05, Math.PI + 0.13, 0.03);
  tool.traverse(one => { one.castShadow = false; });
  scene.add(hand);
  const [lag, last] = [[0, 0], [0, 0]];
  each((now, seconds) => {
    const low = down(now.chapter);
    hand.visible = low < 0.99;
    for (const i of [0, 1]) {
      lag[i] += ((now.pointer[i] - last[i]) * 6 - lag[i]) * (1 - Math.exp(-seconds * 7));
      last[i] = now.pointer[i];
    }
    const narrow = Math.min(1, now.aspect / 1.5);
    tool.position.set(0.36 * narrow - lag[0] * 0.03, -0.31 - low * 0.6 + 0.004 * Math.sin(now.clock * 1.1) - lag[1] * 0.02, -0.66);
    hand.position.copy(camera.position);
    hand.quaternion.copy(camera.quaternion);
  });
}

/** 打ち捨てられて、草木に覆われた試験室。天井の抜けた所から、日がさす */
export const OVERGROWN: Room = {
  shadow: { around: [0, 2, -7], reach: 11 },
  exit: EXIT,
  pins: PINS,
  sheets: { mark: [[-5.2, 5.75, -11.98], [-0.7, 5.75, -11.98], [-5.2, 1.25, -11.98]] },
  async build(stage) {
    const { scene, each, light } = stage;
    const lite = compactGraphics();
    const [skin, box, pipes, tool, radio, green, dug, ...plants] = await Promise.all([skins(), stage.prop(crate), stage.prop(ducts), model(opener), stage.prop(wireless), tiled(lite ? smallMoss : moss, true), dig(), ...[frond, meadow, sprig, bush, rosette].map(model)] as const);
    const random = seeded(21);
    const gone = new Set(['left 6 3', 'left 7 3', 'left 7 4', 'left 3 1', 'right 5 2', 'right 5 3', 'right 6 3', 'right 6 2', 'right 7 4', 'right 2 4', 'back 9 4', 'back 0 0', 'floor 1 5', 'floor 0 6', 'floor 8 4', 'floor 9 5', 'floor 9 6']);
    const face = (side: string) => (column: number, row: number) => {
      if (gone.has(`${side} ${column} ${row}`)) return null;
      if (side === 'back' && (column === 6 || column === 7) && row < 3) return null;
      if (side === 'roof' && column > 3 && column < 9 && row > 2 && row < 7 && !(column === 4 && row === 3) && !(column === 8 && row === 6)) return null;
      const near = [...gone].some(name => { const [s, c, r] = name.split(' '); return s === side && Math.abs(+c - column) + Math.abs(+r - row) === 1; });
      const [a, b, c] = [random(), random(), random()];
      // 隠れ家（den.ts）の開き戸になる所。乱数を引いたあとに抜いて、ほかのパネルの崩れ方を変えない
      if (side === 'back' && (column === 4 || column === 5) && row < 2) return null;
      // 抜けた所のとなりは、ゆがんで浮いている
      if (near && a < 0.75) return { out: side === 'floor' ? 0.03 + b * 0.05 : 0.05 + b * 0.2, lean: [(b - 0.5) * 0.34, (c - 0.5) * 0.34, (a - 0.4) * 0.10] as [number, number, number] };
      return { dark: side === 'floor' ? false : row === 0 && side !== 'back' && a < 0.25 };
    };
    scene.add(...walls(skin, chamber(10, 10, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') })), framed(skin.pale, EXIT));
    weather(scene, { moss: green, tint: '#a9b58c', top: 0.55, wall: 0.75, rise: 1.5, stain: 0.3 });
    den(stage, skin.pale, dug);
    // 陽の当たった床からの、照り返し
    scene.add(new HemisphereLight('#fff6e4', '#d9c9a2', 1.5), shell([-7.4, -0.7, -13.4], [7.4, 6.05, 3], true), put(pipes, [6.5, 2.2, -8], -Math.PI / 2, 1.5), put(pipes, [-6.5, 3.0, -11], Math.PI / 2, 1.5));
    scene.add(put(box, [-2.0, 0.02, -9.4], 0.5), put(radio, [0.1, 0.02, -8.6], -0.3, 0.85));
    const spots: Patch[][] = plants.map(() => []);
    // 隠れ家の戸の前だけは、踏まれて、草が低い
    const grow = (kind: number, x: number, z: number, size: number) => spots[kind].push({ x, y: 0, z, size: Math.abs(x) < 1.35 && z < -10.5 ? size * 0.32 : size });
    for (let i = 0; i < (lite ? 96 : light ? 260 : 620); i++) {
      const [side, along] = [random() < 0.5 ? -1 : 1, random() * 11.4 + 0.4], deep = random() ** 2.2 * 2.6;
      grow(1, side * (5.95 - deep), -along, 1.5 + random());
      grow(1, random() * 11 - 5.5, -11.9 + random() ** 2 * 1.4, 1.4 + random() * 0.8);
    }
    for (let i = 0; i < 26; i++) grow([0, 0, 2, 4][i % 4], (random() < 0.5 ? -1 : 1) * (5.7 - random() * 1.5), -1.8 - random() * 9.6, 0.9 + random() * 0.6);
    for (const [kind, x, z, size] of [[3, -5.2, -10.8, 1.1], [3, 5.3, -10.6, 1.0], [3, 5.6, -7.0, 0.8], [0, -4.4, -11.2, 1.3], [0, -3.4, -3.4, 1.1], [2, -4.9, -5.2, 1.1], [0, 4.6, -4.6, 1.2], [0, 3.9, -11.4, 0.9], [4, 1.0, -8.4, 1.2], [4, -2.9, -8.8, 1.2]] as const) grow(kind, x, z, size);
    // 天井の縁から、外の草が垂れている
    plants.forEach((one, i) => { if (spots[i].length) scene.add(...plant(one, spots[i], random)); });
    const rimmed: Patch[] = [];
    for (let i = 0; i < 34; i++) { const a = random() * 4 | 0, t = random(); rimmed.push({ x: a < 2 ? 4.8 * t * 1.1 - 0.4 : a === 2 ? -1.1 : 4.9, y: 6.12, z: a < 2 ? (a ? -3.5 : -8.5) : -3.5 - 5 * t, size: 1.1, lean: 1.2 }); }
    scene.add(...plant(plants[0], rimmed, random), ...plant(plants[1], rimmed.map(one => ({ ...one, x: one.x + 0.15, size: 2 })), random));
    const { beam, power } = shaft({ from: [[-0.6, 6.1, -8.4], [4.4, 6.1, -8.4], [-0.6, 6.1, -3.8]], way: [-3.4, -6.1, -1.5], map: dapple(), slices: lite ? 8 : light ? 12 : 30 });
    power.value = 0.3;
    scene.add(beam, drift({ count: lite ? 130 : 420, size: 0.014, box: [11, 5.6, 11], flow: [0.02, -0.02, 0.02], stray: 0.5, color: '#fff6d8', power: 1.1, opacity: 0.7, glow: true }));
    carry(stage, tool, chapter => Math.max(LEAN.value, Math.min(1, Math.max(0, (chapter - 0.42) / 0.3))));
    tool.traverse(one => { if (isMesh(one)) { one.frustumCulled = false; one.material.emissiveIntensity = 2.6; } });
    await glint(stage, 'ruin', [tool, box, radio]);
    each(now => { wind.value = now.clock; });
  },
};
