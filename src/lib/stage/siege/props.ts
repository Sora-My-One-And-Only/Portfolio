import { BoxGeometry, CylinderGeometry, DataTexture, type Mesh, OrthographicCamera, Scene, type Texture, Vector2, Vector3, type WebGLRenderer } from 'three';
import { boardArt } from '../../siege/boards';
import { dice } from '../maths';
import { bit, fuse, solid } from '../parts';
import { primed, print } from '../print';
import type { Wear } from '../weave';
import { TILES, tools } from './kit';
import { den, face, light, stuff } from './look';
import { type Shard, slabs, splinter } from './shards';
import type { Skins } from './walls';

/** 画面の部品に貼る小物：装備の札の 4 つ */
type Prop = keyof typeof TILES;
/** 1 色だけの、光の面の絵 */
export const dot = (v: number): Texture => { const one = new DataTexture(new Uint8Array([v, v, v, 255]), 1, 1); one.needsUpdate = true; return one; };
/** 撮るための部屋。いつも、左上から照らす */
export function studio(white: Texture, way = new Vector3(-0.50, 0.62, 0.62)) { const room = den(white), to = way.clone().normalize(), flat = Math.hypot(to.x, to.z); room.toSun.value.copy(to); face(room, [to.x * 14, to.y * 14, to.z * 14], [-to.x / flat, 0, -to.z / flat], { map: white, size: [60, 60], open: 1 }); room.gateU.value.set(-to.z / flat, 0, to.x / flat); room.gateSize.value = new Vector2(60, 60); room.box.value.set(99, 99, -99, 99); room.sunTone.value.setRGB(1.05, 0.86, 0.68); room.cool.value.setRGB(0.075, 0.098, 0.13); room.mist.value = 0; return room; }

/** 小物と、切り替えのときに打ちつけられる板と、鋼の板を、1 回だけ絵に起こす。fill は、あとから出てきた部品にも、毎コマ、足りない分だけ貼る */
export async function props(renderer: WebGLRenderer, skins: Skins, wear: Wear, rest: () => Promise<void>) {
  const white = dot(255), room = studio(white), made = new Map<Prop, HTMLCanvasElement>(), look = tools(room, wear), veil = light.veil.value; light.veil.value = 0;
  const shot = async (one: Mesh, [w, h]: [number, number], wide: number) => { const scene = new Scene(), eye = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 40); eye.position.z = 12; scene.add(one); await primed(renderer, scene, eye); const out = print(renderer, scene, eye, wide, Math.round(wide * h / w)); one.geometry.dispose(); await rest(); return out; };
  for (const name of Object.keys(TILES) as Prop[]) { const one = solid(TILES[name](), look); one.rotation.set(0.20, name === 'hammer' ? 0 : -0.42, 0); made.set(name, await shot(one, [2.9, 2.9], 300)); }
  // 板 4 通り：両端が割れた、長い板と釘（2 枚目は、ばってんに使う、黄土色の板）。鋼の板 1 枚。画面いっぱいに出るので、部屋と同じ暗さに落とす（明るいと、切り替わるたびに、まぶしい）
  room.sunTone.value.setRGB(0.92, 0.66, 0.44); room.cool.value.setRGB(0.13, 0.17, 0.23);
  const wood = stuff(room, { skin: skins.plank, size: 1.5, bump: 0.7 });
  for (const i of [0, 1, 2, 3]) { const [l, h] = [2.96, 0.232], poly: Shard['poly'] = [...splinter([-l, -h], [l, -h], [0, 0.008], i * 5 + 1, 24), ...splinter([l, -h], [l, h], [0.10, 0], i * 5 + 2, 7), ...splinter([l, h], [-l, h], [0, 0.008], i * 5 + 3, 24), ...splinter([-l, h], [-l, -h], [0.10, 0], i * 5 + 4, 7)], k = 0.80 + 0.36 * dice(i, 5);
    const board = solid(fuse([slabs([{ poly, at: 99, rough: true, tint: i === 1 ? '#96762a' : `rgb(${[92 * k, 74 * k, 57 * k].map(Math.round).join()})`, gloss: 0.2 }], 0, 0.06)]), wood), heads = [-2.34, -2.20, 2.20, 2.34].map((x, n) => bit(new CylinderGeometry(0.026, 0.030, 0.02, 14).rotateX(Math.PI / 2), '#8d9aa4', { at: [x + 0.05 * dice(n, i), (n % 2 ? -0.105 : 0.100) + 0.03 * dice(n, i + 4), 0.036] }, 0.5, 0.8));
    board.add(solid(fuse(heads), look)); boardArt.planks.push(await shot(board, [6.2, 0.56], 1240)); }
  const [pw, ph] = [2.0, 1.5], rivets = Array.from({ length: 9 }, (_, i) => [-pw + 0.12 + i * (pw * 2 - 0.24) / 8, ph - 0.12] as const).flatMap(([x, y]) => [[x, y], [x, -y]] as const); boardArt.steel = await shot(solid(fuse([bit(new BoxGeometry(pw * 2, ph * 2, 0.06), '#6f8495', {}, 0.45, 0.75), ...[-1.3, 0, 1.3].map(x => bit(new BoxGeometry(0.11, ph * 2, 0.07), '#7d93a4', { at: [x, 0, 0.05] }, 0.55, 0.75)), ...rivets.map(([x, y]) => bit(new CylinderGeometry(0.030, 0.036, 0.03, 12).rotateX(Math.PI / 2), '#b9c8d4', { at: [x, y, 0.045] }, 0.6, 0.8))]), stuff(room, { skin: skins.steel, size: 1.9, bump: 0.8 })), [4, 3], 1000);
  light.veil.value = veil;
  return { white, fill() { for (const to of document.querySelectorAll<HTMLCanvasElement>('.world-siege canvas[data-prop]:not([data-done])')) { const from = made.get(to.dataset.prop as Prop); if (!from) continue; to.width = from.width; to.height = from.height; to.getContext('2d')!.drawImage(from, 0, 0); to.setAttribute('data-done', ''); } } };
}
