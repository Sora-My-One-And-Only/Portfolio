import { BufferAttribute, BufferGeometry, Color, Euler, IcosahedronGeometry, Matrix4, Quaternion, Vector3, type Vector3Tuple } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { dice } from './maths';

export type Tint = string | ((x: number, y: number, z: number) => Color);
interface Place { at?: Vector3Tuple; turn?: Vector3Tuple; size?: number | Vector3Tuple }
const [m, q, e, c] = [new Matrix4(), new Quaternion(), new Euler(), new Color()];

/** 形 1 つに、色と場所を付ける。写しは clone で作らない（角の丸い箱などは、写すたびに、使わない箱をもう 1 つ組み立ててしまう）。1 色のときは、色を 1 度だけ読む */
export function part(shape: BufferGeometry, tint: Tint, { at = [0, 0, 0], turn = [0, 0, 0], size = 1 }: Place = {}) {
  const one = shape.index ? shape.toNonIndexed() : new BufferGeometry().copy(shape), spot = one.getAttribute('position'), paint = new Float32Array(spot.count * 3), plain = typeof tint === 'string' ? c.set(tint) : null;
  for (const name of Object.keys(one.attributes)) if (!['position', 'normal', 'uv'].includes(name)) one.deleteAttribute(name);
  for (let i = 0; i < spot.count; i++) { const t = typeof tint === 'string' ? plain! : tint(spot.getX(i), spot.getY(i), spot.getZ(i)); paint[i * 3] = t.r; paint[i * 3 + 1] = t.g; paint[i * 3 + 2] = t.b; }
  one.setAttribute('color', new BufferAttribute(paint, 3));
  return one.applyMatrix4(m.compose(new Vector3(...at), q.setFromEuler(e.set(...turn)), typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size)));
}
/** いくつもの形を、1 つにまとめる（描く回数を減らす） */
export const weld = (parts: BufferGeometry[]) => { const one = mergeGeometries(parts)!; parts.forEach(p => p.dispose()); return one; };

/** 角の立った石。球を、向きごとの乱数で押したり引いたりする */
export function rock(seed: number, detail = 1, squash = 0.8, rough = 0.34) {
  const one = new IcosahedronGeometry(1, detail), spot = one.getAttribute('position'), v = new Vector3();
  for (let i = 0; i < spot.count; i++) { v.fromBufferAttribute(spot, i); const k = 1 - rough / 2 + rough * dice(Math.round(v.x * 50), Math.round(v.y * 50) + Math.round(v.z * 50) * 131, seed); v.multiplyScalar(k); spot.setXYZ(i, v.x, v.y * squash, v.z); }
  one.computeVertexNormals();
  return one;
}

/** 升目の面。at は、横 u と縦 v（どちらも 0〜1）から、場所を決める。布・リボン・葉のように、薄くて曲がったものに使う */
export function grid(at: (u: number, v: number) => Vector3Tuple, wide: number, high: number, tint: (u: number, v: number) => string) {
  const [spot, paint, uv, index]: number[][] = [[], [], [], []];
  for (let j = 0; j <= high; j++) for (let i = 0; i <= wide; i++) { spot.push(...at(i / wide, j / high)); c.set(tint(i / wide, j / high)); paint.push(c.r, c.g, c.b); uv.push(i / wide, j / high); }
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const [a, b] = [j * (wide + 1) + i, (j + 1) * (wide + 1) + i]; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); one.setIndex(index); one.computeVertexNormals();
  return one;
}
/** 粘土の形（clay）を、ほかの部品とまとめられる形にそろえる */
export function loose(one: BufferGeometry) { const flat = one.index ? one.toNonIndexed() : one.clone(); flat.setAttribute('uv', new BufferAttribute(new Float32Array(flat.getAttribute('position').count * 2), 2)); return flat; }
