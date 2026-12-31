import { type BufferGeometry, Group, Mesh, PlaneGeometry, type Texture, type Vector3Tuple } from 'three';
import { bit, fuse, slab } from '../parts';
import { stuff } from '../stuff';
import type { Looks } from './looks';
import { C } from './tones';

/** カセットの色：標志の布と、同じ並び */
export const CANDY = [C.knit, C.lilac, '#d81f57', C.denim, C.honey] as const;
const shaded = (home: Group, look: Mesh['material'], ...parts: BufferGeometry[]) => { const one = new Mesh(fuse(parts), look); one.castShadow = one.receiveShadow = true; home.add(one); return one; };
/** ゲームのカセット。w・h は、正面の大きさ。上に指をかける溝、下に差しこむ口。label は、札の色（札の上の字は、画面の部品） */
export function cart(looks: Looks, w: number, h: number, hex: string, label = '#fff6ec', upright = true) {
  const all = new Group(), t = 0.046, rib = upright ? h * 0.13 : 0.030;
  shaded(all, looks.candy, bit(slab(w, h, t, 0.014), hex, { at: [0, 0, t / 2] }, 0.66), ...(upright ? [0, 1, 2].map(i => bit(slab(w * 0.72, 0.008, 0.010, 0.003), hex, { at: [0, h / 2 - 0.020 - i * rib * 0.36, t + 0.001] }, 0.6)) : [-1, 1].flatMap(s => [0, 1, 2].map(i => bit(slab(0.007, h * 0.62, 0.010, 0.003), hex, { at: [s * (w / 2 - 0.013 - i * 0.012), 0, t + 0.001] }, 0.6)))));
  const [lw, lh, y] = upright ? [w * 0.80, h * 0.66, -h * 0.075] : [w - 0.105, h * 0.76, 0]; shaded(all, looks.candy, bit(slab(lw, lh, 0.006, 0.003), label, { at: [0, y, t + 0.001] }, 0.34));
  return { all, face: { w: lw, h: lh, y, z: t + 0.0055 } };
}
/** 絵を貼る板。bit() は、角の点をばらしてから組むので、絵の座標も、ばらした形から取る */
export function pane(w: number, h: number, [x, y, z]: Vector3Tuple, cols = 1, rows = 1) { const flat = new PlaneGeometry(w, h, cols, rows).translate(x, y, z), one = bit(flat, '#ffffff'); one.setAttribute('uv', flat.toNonIndexed().getAttribute('uv')); flat.dispose(); return one; }
/** 札に、作品の絵を貼ったカセット。focus は、絵の主役の場所（%） */
export function pictured(looks: Looks, w: number, h: number, hex: string) {
  const { all, face } = cart(looks, w, h, hex), art = { value: null as Texture | null }, crop = { value: [0, 0, 1, 1] as number[] }, look = stuff({ own: { art, crop }, paint: 'diffuseColor.rgb = pow(texture2D(art, crop.xy + vStuff * crop.zw).rgb, vec3(2.2)) * 1.05; gloss = 0.4; metal = 0.0;' });
  const plate = new Mesh(pane(face.w - 0.012, face.h - 0.012, [0, face.y, face.z]), look); plate.receiveShadow = true; all.add(plate); plate.visible = false;
  return { all, dress(texture: Texture, focus: string) { const { width, height } = texture.image as { width: number; height: number }, r = (face.w / face.h) / (width / height), [fx, fy] = focus.split(' ').map(one => parseFloat(one) / 100), [a, b] = r < 1 ? [r, 1] : [1, 1 / r]; crop.value = [(1 - a) * (fx || 0.5), (1 - b) * (1 - (fy || 0.5)), a, b]; art.value = texture; plate.visible = true; }, drop() { look.dispose(); } };
}
export const discard = (home: Group) => { home.removeFromParent(); home.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); };
export { shaded };
