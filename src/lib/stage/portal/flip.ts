import { BoxGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, SRGBColorSpace, Texture, Vector3 } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import { CUE } from '../cue';
import { wind } from '../leaves';
import { picture } from '../load';
import type { Gate } from '../gate';
import type { Room } from '../room';
import { onto, type Sheet } from '../sheet';
import { ENTRY } from './arms';
import { glint } from './glint';
import { chamber, framed, lightPanel, shell, skins, walls } from './panels';
import { reach, rigs } from './rig';

const EXIT: Gate = { at: [-1.2, 1.8, -12], turn: 0, size: [1.96, 3.2], color: '#ff7a14' };
const [COLUMNS, ROWS] = [8, 5];
/** 作品の絵を映す壁の大きさ（m）。16:9 */
const [WIDE, HIGH] = [4.7, 4.7 * 9 / 16];
const sheets: Record<string, Sheet> = {};

/** 絵を、上下の向きをそのままに開く */
async function shot(url: string) {
  const texture = new Texture(await picture(url));
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** 作品の試験室：小さなパネルが 1 枚ずつ裏返って、別の作品の絵になる。部屋を出るときは、パネルが道を開ける */
export const FLIP: Room = {
  entry: { ...ENTRY, color: '#18a0f5' },
  exit: EXIT,
  sheets,
  async build(stage) {
    const { scene, each } = stage;
    const [skin, rig, ...shots] = await Promise.all([skins(), rigs(), ...FRONT_WORKS.map(one => shot(one.image))]);
    await glint(stage, 'lab', rig.metal);
    const face = (side: string) => (column: number, row: number) => {
      if (side === 'back' && (column === 3 || column === 4) && row < 3) return null;
      if (side === 'right' && column === 5 && row === 2) return null;
      return { dark: side === 'floor' ? (column + row) % 7 === 0 : side === 'roof' || row === 4 || (side === 'left' && column % 4 === 1) };
    };
    scene.add(...walls(skin, chamber(10, 10, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') }), 17), framed(skin.pale, EXIT), shell([-7, -0.6, -13.2], [7, 6.6, 2]));
    scene.add(lightPanel([1.8, 5.8, -3.6], [2.3, 0.6], { power: 110 }).group, lightPanel([-3, 5.8, -8.6], [2.3, 0.6], { power: 60, shadow: false }).group);

    const board = new Group();
    board.position.set(-1.55, 2.0, -5.5);
    board.rotation.y = 0.12;
    const [w, h] = [WIDE / COLUMNS, HIGH / ROWS];
    const uniforms = { front: { value: shots[0] }, back: { value: shots[0] }, turn: { value: 0 }, leave: { value: 0 } };
    const skinOf = new MeshStandardMaterial({ color: '#3a4146', roughness: 0.42, envMapIntensity: 0.7 });
    skinOf.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      const flip = `float late = (cell.x + (4.0 - cell.y) * 0.7) / 11.0;
  float spun = smoothstep(late * 0.55, late * 0.55 + 0.45, fract(turn)) + floor(turn);
  float away = smoothstep(late * 0.4, late * 0.4 + 0.6, leave);
  float ang = 3.14159265 * spun + 1.5708 * away; mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(ang), sin(ang), 0.0, -sin(ang), cos(ang));`;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 cell; uniform float turn, leave; varying vec3 side; varying vec2 pic;')
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${flip}\nside = objectNormal; objectNormal = rx * objectNormal;`)
        .replace('#include <begin_vertex>', `vec3 transformed = rx * position;
  transformed.y += away * (cell.y > 1.5 ? 1.0 : -1.0) * 2.6; transformed.z -= 0.5 * sin(3.14159 * fract(spun)) * 0.4;
  vec2 own = position.xy / vec2(${w.toFixed(4)}, ${h.toFixed(4)}) + 0.5; if (side.z < 0.0) own.y = 1.0 - own.y;
  pic = vec2((cell.x + own.x) / ${COLUMNS}.0, 1.0 - (cell.y + own.y) / ${ROWS}.0);`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D front, back; varying vec3 side; varying vec2 pic;')
        .replace('#include <map_fragment>', 'vec3 art = abs(side.z) > 0.5 ? (side.z > 0.0 ? texture2D(front, pic).rgb : texture2D(back, pic).rgb) : vec3(0.0); if (abs(side.z) > 0.5) diffuseColor.rgb = art * 0.35;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += art * 0.72;');
    };
    const tiles = new InstancedMesh(new BoxGeometry(w - 0.002, h - 0.002, 0.05), skinOf, COLUMNS * ROWS);
    const cells = new Float32Array(COLUMNS * ROWS * 2), seat = new Matrix4();
    for (let i = 0; i < COLUMNS * ROWS; i++) {
      const [x, y] = [i % COLUMNS, Math.floor(i / COLUMNS)];
      cells.set([x, y], i * 2);
      tiles.setMatrixAt(i, seat.setPosition(new Vector3((x + 0.5) * w - WIDE / 2, (y + 0.5) * h - HIGH / 2, 0)));
    }
    tiles.geometry.setAttribute('cell', new InstancedBufferAttribute(cells, 2));
    tiles.frustumCulled = false;
    tiles.receiveShadow = true;
    board.add(tiles);
    scene.add(board);
    sheets.screen = onto(board, WIDE, HIGH, [0, 0, 0.03]);
    const info = reach(stage, skin, rig, { at: [2.72, 2.02, -5.0], turn: -0.3, size: [2.55, 3.37], root: [6, 3.0, -6.6], bend: [0, 1.0, -0.5] });
    sheets.info = onto(info.plate, 2.55, 3.37);

    // いま見せている面（偶数なら表）と、これから裏返す先
    let [shown, spin, wanted] = [0, 0, 0];
    each((now, seconds) => {
      wind.value = now.clock;
      const leave = Math.min(1, Math.max(0, (now.chapter - 2.66) / 0.2));
      uniforms.leave.value = leave;
      if (CUE.value >= 10) wanted = CUE.value - 10;
      const target = Math.ceil(spin - 0.0001);
      if (target === Math.round(spin) && Math.abs(spin - target) < 0.001 && wanted !== shown) {
        uniforms[target % 2 ? 'front' : 'back'].value = shots[wanted];
        shown = wanted;
        spin = target + 0.002;
      }
      if (spin % 1) spin = Math.min(Math.ceil(spin), spin + seconds / 1.05);
      uniforms.turn.value = spin;
      info.plate.position.x = 2.72 + leave * 1.6;
      info.follow();
    });
  },
};
