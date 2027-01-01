import { BufferAttribute, BufferGeometry, Color, Mesh, type Object3D, type ShaderMaterial, type Vector3Tuple } from 'three';
import { fuse, slab } from '../parts';
import { part } from '../forge';

type Place = Parameters<typeof part>[2];
export type Tone = string | Vector3Tuple;
const ink = new Color(), tone = (t: Tone): Vector3Tuple => (typeof t === 'string' ? [ink.set(t).r, ink.g, ink.b] : t);
/** 形に、絵の場所（m）と色を付ける。いちばん長い向きに、絵の縦（木目）を走らせる */
export function clad(shape: BufferGeometry, color: Tone = [1, 1, 1], place: Place = {}, slide = 0) {
  const p = shape.getAttribute('position'), n = shape.getAttribute('normal'), get = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)], low = [9, 9, 9], top = [-9, -9, -9], uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) get(i).forEach((v, k) => { low[k] = Math.min(low[k], v); top[k] = Math.max(top[k], v); }); const size = top.map((v, k) => v - low[k]), long = size.indexOf(Math.max(...size));
  for (let i = 0; i < p.count; i++) { const q = get(i), a = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs), k = a.indexOf(Math.max(...a)), rest = [0, 1, 2].filter(x => x !== k), v = rest.includes(long) ? long : rest[1], u = rest[0] === v ? rest[1] : rest[0]; uv.set([q[u] + slide, q[v] + slide * 1.7], i * 2); }
  const [r, g, b] = tone(color), one = part(new BufferGeometry().copy(shape), () => ink.setRGB(r, g, b), place), many = one.getAttribute('position').count, index = shape.index;
  one.setAttribute('uv', new BufferAttribute(index ? Float32Array.from({ length: many * 2 }, (_, i) => uv[index.getX(i >> 1) * 2 + (i & 1)]) : uv, 2)); return one;
}
/** 角を少し落とした板 1 枚 */
export const plank = (w: number, h: number, d: number, place: Place = {}, color: Tone = [1, 1, 1], round = 0.004) => clad(slab(w, h, d, Math.min(round, w * 0.45, h * 0.45, d * 0.45)), color, place, (w * 13.7 + h * 7.1 + d * 3.3 + (place?.at?.[0] ?? 0) * 1.9 + (place?.at?.[1] ?? 0) * 2.3) % 3);
/** 自分で光るもの。power は強さ、which は、どちらの灯りか（0・1） */
export function shining(shape: BufferGeometry, color: Tone, power: number, which: 0 | 1, place: Place = {}) { const [r, g, b] = tone(color), one = part(shape, () => ink.setRGB(r, g, b), place), n = one.getAttribute('position').count; one.setAttribute('uv', new BufferAttribute(Float32Array.from({ length: n * 2 }, (_, i) => (i & 1 ? which : power)), 2)); return one; }
/** 影を落とす物は、層 1 にも入れる */
export function mesh(shape: BufferGeometry | BufferGeometry[], look: ShaderMaterial, shade = true) { const one = new Mesh(Array.isArray(shape) ? fuse(shape) : shape, look); if (shade) one.layers.enable(1); return one; }
/** 縮めて持ってきたモデルの点を、ふつうの数に直す */
export function plain(one: Mesh) {
  one.updateWorldMatrix(true, false); const from = one.geometry, to = new BufferGeometry(), copy = (name: string, n: number) => { const a = from.getAttribute(name), out = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k); to.setAttribute(name, new BufferAttribute(out, n)); };
  copy('position', 3); copy('normal', 3); copy('uv', 2); to.setIndex(from.index); return to.applyMatrix4(one.matrixWorld);
}
export const drop = (all: Object3D) => all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); });
