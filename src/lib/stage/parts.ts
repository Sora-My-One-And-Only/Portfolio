import { BufferAttribute, BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Mesh, type ShaderMaterial, Shape, Vector2, Vector3, type Vector3Tuple } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loose, part, type Tint } from './forge';
import { roundBox } from './roundbox';

type Place = Parameters<typeof part>[2];
const coat = (one: BufferGeometry, gloss: number, metal: number) => { const many = one.getAttribute('position').count, uv = new Float32Array(many * 2); for (let i = 0; i < many; i++) { uv[i * 2] = gloss; uv[i * 2 + 1] = metal; } one.setAttribute('uv', new BufferAttribute(uv, 2)); return one; };
/** 部品 1 つ。gloss は照り、metal は金物らしさ（どちらも 0〜1。材料の stuff が uv から読む） */
export const bit = (shape: BufferGeometry, tint: Tint, place: Place = {}, gloss = 0.12, metal = 0) => coat(part(shape, tint, place), gloss, metal);
/** 粘土の形（clay）を、ほかの部品とまとめられるようにする */
export const lump = (shape: BufferGeometry, gloss = 0.12, metal = 0) => coat(loose(shape), gloss, metal);
/** 影を落とすもの（層 1）として置く */
export function solid(shape: BufferGeometry, look: ShaderMaterial) { const one = new Mesh(shape, look); one.layers.enable(1); return one; }
const inOrder = (many: number) => { const all = many > 65535 ? new Uint32Array(many) : new Uint16Array(many); for (let i = 0; i < many; i++) all[i] = i; return all; };
/** 索引の付いたまま、まとめる（同じ頂点を何度も計算しないで済む） */
export function fuse(parts: BufferGeometry[]) { const one = mergeGeometries(parts.map(p => { if (!p.index) p.setIndex(new BufferAttribute(inOrder(p.getAttribute('position').count), 1)); return p; }))!; parts.forEach(p => p.dispose()); return one; }
/** 先細りの管：骨・角・綱・枝。通る点と、太さ（0〜1 の長さごと）から作る */
export function taper(points: Vector3Tuple[], radius: (t: number) => number, rows = 18, round = 8, flat = 1) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), { normals, binormals } = curve.computeFrenetFrames(rows, false), spot: number[] = [], index: number[] = [], at = new Vector3();
  for (let j = 0; j <= rows; j++) { curve.getPointAt(j / rows, at); const r = Math.max(0.0001, radius(j / rows)); for (let i = 0; i < round; i++) { const a = i / round * Math.PI * 2, [c, s] = [Math.cos(a) * r, Math.sin(a) * r * flat]; spot.push(at.x + normals[j].x * c + binormals[j].x * s, at.y + normals[j].y * c + binormals[j].y * s, at.z + normals[j].z * c + binormals[j].z * s); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const [a, b, c, d] = [j * round + i, j * round + (i + 1) % round, (j + 1) * round + i, (j + 1) * round + (i + 1) % round]; index.push(a, b, c, c, b, d); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** 輪を重ねた、閉じた形（刃・肉・足）。at は、長さ t と、輪の上の場所 a（どちらも 0〜1）から、場所を決める。両端は、1 点へすぼめておく */
export function loft(rows: number, round: number, at: (t: number, a: number) => Vector3Tuple) {
  const spot: number[] = [], index: number[] = []; for (let j = 0; j <= rows; j++) for (let i = 0; i < round; i++) spot.push(...at(j / rows, i / round));
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const [a, b, c, d] = [j * round + i, j * round + (i + 1) % round, (j + 1) * round + i, (j + 1) * round + (i + 1) % round]; index.push(a, b, c, c, b, d); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** 体に沿わせる、平たい帯（背負いひも・革帯・色の線）。通る点と、その場所で外を向く向き（out が to に書く）から作る。両端は、すぼめて閉じる */
export function strap(points: Vector3Tuple[], wide: number, thick: number, out: (at: Vector3, to: Vector3) => void, rows = 30) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), ring = [[-1, 0], [-0.88, 0.85], [0, 1], [0.88, 0.85], [1, 0], [0, -0.2]], [at, t, n, s] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  return loft(rows, ring.length, (k, a) => { const [u, v] = ring[Math.round(a * ring.length) % ring.length], end = Math.min(1, Math.min(k, 1 - k) * rows); curve.getPointAt(k, at); curve.getTangentAt(k, t); out(at, n); n.addScaledVector(t, -n.dot(t)).normalize(); s.crossVectors(t, n); return [0, 1, 2].map(i => at.getComponent(i) + s.getComponent(i) * u * wide / 2 * (0.6 + 0.4 * end) + n.getComponent(i) * v * thick * end) as Vector3Tuple; });
}
/** 両面のある、薄くて曲がったもの（前掛け・羽根・葉）。at は、横 u と縦 v から場所を決める。縁へ向かって薄くなり、表と裏がつながる */
export function leaf(at: (u: number, v: number) => Vector3Tuple, wide: number, high: number, thick: number) {
  const spot: number[] = [], index: number[] = [], [p, q, du, dv] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], near = 0.01, many = (wide + 1) * (high + 1);
  for (const s of [1, -1]) for (let j = 0; j <= high; j++) for (let i = 0; i <= wide; i++) {
    const [u, v] = [i / wide, j / high]; du.set(...at(Math.min(1, u + near), v)).sub(q.set(...at(Math.max(0, u - near), v))); dv.set(...at(u, Math.min(1, v + near))).sub(q.set(...at(u, Math.max(0, v - near)))); du.cross(dv).normalize(); p.set(...at(u, v)).addScaledVector(du, s * thick / 2 * Math.sqrt(Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 7))); spot.push(p.x, p.y, p.z);
  }
  for (const s of [0, 1]) for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const a = s * many + j * (wide + 1) + i, [b, c, d] = [a + 1, a + wide + 1, a + wide + 2]; index.push(...(s ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** 角の丸い箱。角に光が乗るので、ただの箱より、ずっと物らしく見える */
export const slab = (wide: number, high: number, deep: number, round = Math.min(wide, high, deep) * 0.24) => roundBox(wide, high, deep, 2, round);
/** ろくろで回した形。rows は、下の真ん中から、外を通って上へ、[半径, 高さ] */
export const lathe = (rows: [number, number][], n = 28, from = 0, round = Math.PI * 2) => new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)), n, from, round);
/** 帯の輪。角を落とした、平たい帯 */
export const band = (r: number, wide: number, thick = 0.006, n = 40, from = 0, round = Math.PI * 2) => lathe([[r - 0.004, -wide / 2], [r + thick * 0.6, -wide / 2], [r + thick, -wide / 2 + thick * 0.5], [r + thick, wide / 2 - thick * 0.5], [r + thick * 0.6, wide / 2], [r - 0.004, wide / 2]], n, from, round);
/** 靴底：つま先が広く、土ふまずの細い、足の形の板。つま先は -z、上の面が y = 0 */
export function sole(long: number, wide: number, high: number) {
  const s = new Shape(), w = wide / 2, l = long / 2; s.moveTo(0, l); s.bezierCurveTo(w * 1.05, l, w * 1.16, l * 0.42, w * 0.98, l * 0.12); s.bezierCurveTo(w * 0.86, -l * 0.12, w * 0.72, -l * 0.26, w * 0.80, -l * 0.55); s.bezierCurveTo(w * 0.88, -l * 0.98, w * 0.44, -l, 0, -l);
  s.bezierCurveTo(-w * 0.44, -l, -w * 0.88, -l * 0.98, -w * 0.80, -l * 0.55); s.bezierCurveTo(-w * 0.72, -l * 0.26, -w * 0.86, -l * 0.12, -w * 0.98, l * 0.12); s.bezierCurveTo(-w * 1.16, l * 0.42, -w * 1.05, l, 0, l);
  return new ExtrudeGeometry(s, { depth: high - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, -high + 0.004, 0);
}
