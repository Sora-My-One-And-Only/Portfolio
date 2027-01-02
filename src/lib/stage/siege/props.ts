import { DataTexture, type Mesh, OrthographicCamera, Scene, type Texture, Vector2, Vector3, type WebGLRenderer } from 'three';
import { solid } from '../parts';
import { primed, impression } from '../print';
import type { Wear } from '../weave';
import { TILES, tools } from './kit';
import { den, face, light } from './look';
import { PLANK, SHEET, slats } from './slats';
import type { Skins } from './surfaces';

/** 画面の部品に貼る小物：装備の札の 4 つ */
type Prop = keyof typeof TILES;
/** 1 色だけの、光の面の絵 */
export const dot = (v: number): Texture => { const one = new DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); one.needsUpdate = true; return one; };
/** 撮るための部屋。いつも、左上から照らす */
export function studio(white: Texture, way = new Vector3(-0.50, 0.62, 0.62)) { const room = den(white), to = way.clone().normalize(), flat = Math.hypot(to.x, to.z); room.toSun.value.copy(to); face(room, [to.x * 14, to.y * 14, to.z * 14], [-to.x / flat, 0, -to.z / flat], { map: white, size: [60, 60], open: 1 }); room.gateU.value.set(-to.z / flat, 0, to.x / flat); room.gateSize.value = new Vector2(60, 60); room.box.value.set(99, 99, -99, 99); room.sunTone.value.setRGB(1.05, 0.86, 0.68); room.cool.value.setRGB(0.075, 0.098, 0.13); room.mist.value = 0; return room; }

/** 小物と、切り替えのときに打ちつけられる板と、鋼の板を、1 回だけ絵に起こす。fill は、あとから出てきた部品にも、毎コマ、足りない分だけ貼る */
export async function props(renderer: WebGLRenderer, skins: Skins, wear: Wear, rest: () => Promise<void>, lite: boolean) {
  const planks: ImageData[] = [];
  const white = dot(255), room = studio(white), made = new Map<Prop, ImageData>(), look = tools(room, wear), veil = light.veil.value; light.veil.value = 0;
  const shot = async (one: Mesh, [w, h]: [number, number], wide: number) => { const scene = new Scene(), eye = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 40); eye.position.z = 12; scene.add(one); await primed(renderer, scene, eye); if (lite) wide = Math.round(wide / 2); const out = impression(renderer, scene, eye, wide, Math.round(wide * h / w)); one.geometry.dispose(); await rest(); return out; };
  for (const name of Object.keys(TILES) as Prop[]) { const one = solid(TILES[name](), look); one.rotation.set(0.20, name === 'hammer' ? 0 : -0.42, 0); made.set(name, await shot(one, [2.9, 2.9], 300)); }
  // 打ちつける板 4 通りと、波板 1 枚（slats）。画面いっぱいに出るので、部屋と同じ暗さに落とす（明るいと、切り替わるたびに、まぶしい）
  room.sunTone.value.setRGB(0.25, 0.215, 0.17); room.cool.value.setRGB(0.034, 0.042, 0.052);
  const { plank, sheet } = slats(room, skins); for (const i of [0, 1, 2, 3]) planks.push(await shot(plank(i), [...PLANK], 1240));
  room.sunTone.value.multiplyScalar(0.66); room.cool.value.multiplyScalar(0.72); const steel = await shot(sheet(), [...SHEET], 560);
  light.veil.value = veil;
  return { made, planks, steel };
}
