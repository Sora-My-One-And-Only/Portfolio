import { Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, PointLight, SpotLight } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import robot from '../../../assets/models/portal/manipulator.pack?url';
import duct from '../../../assets/models/portal/ducts.pack?url';
import { drift } from '../drift';
import { wind } from '../leaves';
import type { Gate } from '../gate';
import { model } from '../load';
import { put } from '../put';
import type { Room } from '../room';
import { onto, type Sheet } from '../sheet';
import { ENTRY } from './arms';
import { chamber, framed, shell, skins, walls } from './panels';

const EXIT: Gate = { at: [0, 1.8, -13.2], turn: 0, size: [1.96, 3.2], color: '#18a0f5' };
/** 画面の大きさ（m） */
const [WIDE, HIGH] = [7.0, 3.9375];
const sheets: Record<string, Sheet> = {};

/** 施設の裏側：明かりの落ちた部屋に、琥珀色の文字の端末が 1 台だけ動いている。読み終わると、天井へ引き上げられて、奥の穴が見える */
export const TERMINAL: Room = {
  entry: { ...ENTRY, color: '#ff7a14' },
  exit: EXIT,
  sheets,
  async build({ scene, each, prop }) {
    const [skin, arm, pipes] = await Promise.all([skins(), model(robot), prop(duct)]);
    const empty = new Set(['left 3 1', 'left 4 1', 'left 4 2', 'right 5 1', 'right 5 2', 'right 6 2', 'back 1 1', 'back 8 2', 'back 8 1', 'roof 2 4', 'roof 7 5', 'roof 7 6']);
    const face = (side: string) => (column: number, row: number) => {
      if (empty.has(`${side} ${column} ${row}`) || (side === 'back' && (column === 4 || column === 5) && row < 3)) return null;
      return { dark: !(side === 'back' && row < 3 && column % 3 !== 0) };
    };
    scene.add(...walls(skin, chamber(10, 11, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') }), 29), framed(skin.pale, EXIT), shell([-8, -0.6, -14.6], [8, 7, 2]));
    scene.add(put(arm, [-4.9, 0, -8.6], 0.9, 1.15), put(arm, [5.0, 0, -9.4], -1.1, 1.15), put(pipes, [-5.6, 3.9, -7.4], Math.PI / 2, 1.5), put(pipes, [5.6, 3.7, -4.0], -Math.PI / 2, 1.5));

    const hung = new Group();
    const shellSkin = new MeshStandardMaterial({ color: '#17191b', metalness: 0.7, roughness: 0.45 });
    const frame = new Mesh(new RoundedBoxGeometry(WIDE + 0.44, HIGH + 0.44, 0.34, 4, 0.12), shellSkin);
    frame.position.z = -0.2;
    // 管の表面。縁ほど暗い、琥珀色のかすかな光
    const tube = new Mesh(new PlaneGeometry(WIDE, HIGH), new MeshStandardMaterial({ color: '#000', roughness: 1, metalness: 0, envMapIntensity: 0, emissive: new Color('#3a1c02'), emissiveIntensity: 1 }));
    (tube.material as MeshStandardMaterial).onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 at;').replace('#include <begin_vertex>', '#include <begin_vertex>\nat = uv;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 at;').replace('#include <emissivemap_fragment>', 'vec2 r = at * 2.0 - 1.0; totalEmissiveRadiance *= 0.42 * (1.0 - 0.55 * dot(r * r, vec2(0.6, 0.5)));');
    };
    tube.position.z = -0.02;
    hung.add(frame, tube);
    for (const x of [-2.2, 2.2]) {
      const bar = new Mesh(new RoundedBoxGeometry(0.16, 6, 0.16, 2, 0.03), shellSkin);
      bar.position.set(x, HIGH / 2 + 3, -0.28);
      hung.add(bar);
    }
    hung.traverse(one => { one.castShadow = true; });
    scene.add(hung);
    sheets.terminal = onto(hung, WIDE, HIGH);

    const glow = new PointLight('#ff9a2e', 26, 14, 1.6);
    glow.position.set(0, -2.6, 1.2);
    hung.add(glow);
    const back = new SpotLight('#9fc4e8', 60, 20, 0.9, 1, 1.4);
    back.position.set(3.4, 5.6, -10.8);
    back.target.position.set(-1.5, 0, -8.5);
    scene.add(back, back.target, drift({ count: 220, size: 0.011, box: [10, 5, 10], flow: [0.01, -0.02, 0.01], stray: 0.4, color: '#ffcf94', power: 0.8, opacity: 0.6, glow: true }));
    each(now => {
      wind.value = now.clock;
      const t = Math.min(1, Math.max(0, (now.chapter - 3.70) / 0.16));
      hung.position.set(0, 2.18 + 5.2 * t * t * (3 - 2 * t), -5.9);
    });
  },
};
