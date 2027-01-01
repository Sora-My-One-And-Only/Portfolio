import { compactGraphics } from '../../graphics';
import {
  BoxGeometry, BufferGeometry, Color, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, Path, Quaternion, Shape, ShapeGeometry, SpotLight, Vector2, Vector3,
  type Vector3Tuple,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Gate } from '../gate';
import { seeded } from '../leaves';
import { tiled } from '../load';
import white from '../../../assets/surfaces/white_plaster_02-diff.webp';
import whiteBump from '../../../assets/surfaces/white_plaster_02-nor.webp';
import whiteRough from '../../../assets/surfaces/white_plaster_02-rough.webp';
import dark from '../../../assets/surfaces/painted_concrete_02-diff.webp';
import darkBump from '../../../assets/surfaces/painted_concrete_02-nor.webp';
import darkRough from '../../../assets/surfaces/painted_concrete_02-rough.webp';

const lite = compactGraphics();
const small = import.meta.glob<string>('../../../assets/compact/surfaces/{white_plaster_02,painted_concrete_02}-*.webp', { eager: true, import: 'default' });
const shared = new Map<string, ReturnType<typeof tiled>>();

/** パネル 1 枚の幅（m）。部屋の寸法は、すべてこの倍数 */
export const TILE = 1.2;
export const THICK = 0.14;
/** パネル 1 枚の形。角と縁を、少し丸める */
export const tile = () => lite ? new BoxGeometry(TILE - 0.018, TILE - 0.018, THICK) : new RoundedBoxGeometry(TILE - 0.018, TILE - 0.018, THICK, 2, 0.016);

/** 白い壁と、黒い壁の質感。1 枚ごとに、絵の別の所を使う */
export async function skins() {
  const make = async (name: string, files: string[], color: Color, rough: number) => {
    const [map, normalMap, roughnessMap] = await Promise.all(files.map((file, i) => {
      const key = '../../../assets/compact/surfaces/' + name + '-' + ['diff', 'nor', 'rough'][i] + '.webp';
      const url = lite && small[key] ? small[key] : file;
      if (!shared.has(url)) shared.set(url, tiled(url, i === 0).catch(error => { shared.delete(url); throw error; }));
      return shared.get(url)!;
    }));
    const skin = new MeshStandardMaterial({ map, normalMap, roughnessMap, color, roughness: rough, normalScale: new Vector2(0.7, 0.7) });
    skin.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
#ifdef USE_INSTANCING
  vec2 own = fract(sin(vec2(dot(instanceMatrix[3].xyz, vec3(12.98, 78.23, 37.7)), dot(instanceMatrix[3].xyz, vec3(39.3, 11.1, 83.1)))) * 437.58);
  vMapUv = vNormalMapUv = vRoughnessMapUv = uv * 0.42 + own;
#endif`);
    };
    skin.customProgramCacheKey = () => 'panel';
    return skin;
  };
  const [pale, black] = await Promise.all([
    make('white_plaster_02', [white, whiteBump, whiteRough], new Color(1.62, 1.72, 1.86), 0.82),
    make('painted_concrete_02', [dark, darkBump, darkRough], new Color(0.42, 0.44, 0.47), 0.75),
  ]);
  return { pale, black };
}
export type Skins = Awaited<ReturnType<typeof skins>>;

/** 壁 1 面：内側から見て左下の角・右へ・上へ・枚数。each は、1 枚ごとの崩し方（null なら抜く） */
export interface Face {
  corner: Vector3Tuple;
  right: Vector3Tuple;
  up: Vector3Tuple;
  size: [number, number];
  each?: (column: number, row: number) => null | { out?: number; lean?: [number, number, number]; dark?: boolean };
}

/** 壁を、パネルの並びで組む */
export function walls({ pale, black }: Skins, faces: Face[], seed = 3) {
  const random = seeded(seed);
  const lots: Record<'pale' | 'black', { seat: Matrix4; tone: number }[]> = { pale: [], black: [] };
  for (const { corner, right, up, size, each } of faces) {
    const [x, y] = [new Vector3(...right), new Vector3(...up)], z = x.clone().cross(y);
    const turn = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
    for (let row = 0; row < size[1]; row++) for (let column = 0; column < size[0]; column++) {
      const how = each ? each(column, row) : {};
      const [a, b, tone] = [random(), random(), random()];
      if (!how) continue;
      const [rx, ry, rz] = how.lean ?? [(a - 0.5) * 0.006, (b - 0.5) * 0.006, 0];
      const at = new Vector3(...corner).addScaledVector(x, (column + 0.5) * TILE).addScaledVector(y, (row + 0.5) * TILE).addScaledVector(z, (how.out ?? (a - 0.5) * 0.008) - THICK / 2);
      lots[how.dark ? 'black' : 'pale'].push({ seat: new Matrix4().compose(at, turn.clone().multiply(new Quaternion().setFromEuler(new Euler(rx, ry, rz))), new Vector3(1, 1, 1)), tone: 0.88 + 0.12 * tone });
    }
  }
  const shape = tile();
  const colour = new Color();
  // 影だけは、パネルをひとまわり大きくする。すき間から陽が漏れて、壁に細い線が走らないようにする
  const veil = new MeshDepthMaterial();
  veil.onBeforeCompile = shader => { shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position * vec3(1.03, 1.03, 1.0);'); };
  return Object.entries(lots).filter(([, lot]) => lot.length).map(([kind, lot]) => {
    const many = new InstancedMesh(shape, kind === 'pale' ? pale : black, lot.length);
    lot.forEach(({ seat, tone }, i) => { many.setMatrixAt(i, seat); many.setColorAt(i, colour.setScalar(tone)); });
    many.castShadow = many.receiveShadow = true;
    many.customDepthMaterial = veil;
    many.frustumCulled = false;
    return many;
  });
}

/** 穴のまわりの 1 枚板（パネル 2 枚 × 3 枚分）。真ん中が、穴の形に抜けている */
export function framed(skin: MeshStandardMaterial, { at, turn, size }: Gate, across = 2, high = 3) {
  const [w, h] = [across * TILE - 0.018, high * TILE - 0.018];
  const plate = new Shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => new Vector2(x, y)));
  plate.holes.push(new Path().absellipse(0, 0, size[0] / 2, size[1] / 2, 0, Math.PI * 2, true));
  const shape: BufferGeometry = new ShapeGeometry(plate, 48);
  const uv = shape.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.35, uv.getY(i) * 0.35);
  const face = new Mesh(shape, skin);
  face.position.set(at[0], high * TILE / 2, at[2]);
  face.rotation.y = turn;
  face.receiveShadow = true;
  return face;
}

/** パネルのすき間から見える、壁の裏の暗がり。open なら、上は空に開けておく */
export function shell([x0, y0, z0]: Vector3Tuple, [x1, y1, z1]: Vector3Tuple, open = false) {
  const skin = new MeshStandardMaterial({ color: '#0d100f', roughness: 1, side: 1 });
  const none = new MeshBasicMaterial({ visible: false });
  const box = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), [skin, skin, open ? none : skin, skin, skin, skin]);
  box.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // パネルのすき間から、陽が細い線になって漏れないようにする
  skin.shadowSide = 2;
  box.castShadow = true;
  return box;
}

/** 天井の明かり：光る板と、下へ広がる光 */
export function lightPanel([x, y, z]: Vector3Tuple, [w, d]: [number, number], { color = '#f4f8ff', power = 60, glow = 5, shadow = true, wide = 1.1 } = {}) {
  const group = new Group();
  const plate = new Mesh(new BoxGeometry(w, 0.04, d), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(glow) }));
  const lamp = new SpotLight(color, power, 24, wide, 1, 1.5);
  lamp.position.y = -0.06;
  lamp.target.position.y = -4;
  if (shadow) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(1024);
    lamp.shadow.bias = -0.0006;
    lamp.shadow.normalBias = 0.03;
    lamp.shadow.radius = 7;
    lamp.shadow.camera.near = 0.2;
    lamp.shadow.autoUpdate = false;
    lamp.shadow.needsUpdate = true;
  }
  group.add(plate, lamp, lamp.target);
  group.position.set(x, y, z);
  return { group, lamp, plate };
}

/** 奥へまっすぐ延びる、四角い部屋の 5 つの面（手前の壁は、通りぬけるだけなので作らない）。w・d・h は、パネルの枚数 */
export function chamber(w: number, d: number, h: number, each: Partial<Record<'left' | 'right' | 'back' | 'floor' | 'roof', Face['each']>> = {}): Face[] {
  const [x, z, y] = [w * TILE / 2, -d * TILE, h * TILE];
  return [
    { corner: [-x, 0, 0], right: [0, 0, -1], up: [0, 1, 0], size: [d, h], each: each.left },
    { corner: [x, 0, z], right: [0, 0, 1], up: [0, 1, 0], size: [d, h], each: each.right },
    { corner: [-x, 0, z], right: [1, 0, 0], up: [0, 1, 0], size: [w, h], each: each.back },
    { corner: [-x, 0, 0], right: [1, 0, 0], up: [0, 0, -1], size: [w, d], each: each.floor },
    { corner: [-x, y, z], right: [1, 0, 0], up: [0, 0, 1], size: [w, d], each: each.roof },
  ];
}
