import { BufferAttribute, BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Mesh, type ShaderMaterial, Shape, Vector3, type Vector3Tuple } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loose, part, type Tint } from './forge';

type Place = Parameters<typeof part>[2];
const coat = (one: BufferGeometry, gloss: number, metal: number) => { const many = one.getAttribute('position').count, uv = new Float32Array(many * 2); for (let i = 0; i < many; i++) uv.set([gloss, metal], i * 2); one.setAttribute('uv', new BufferAttribute(uv, 2)); return one; };
/** 部品 1 つ。gloss は照り、metal は金物らしさ（どちらも 0〜1。材料の stuff が uv から読む） */
export const bit = (shape: BufferGeometry, tint: Tint, place: Place = {}, gloss = 0.12, metal = 0) => coat(part(shape, tint, place), gloss, metal);
/** 粘土の形（clay）を、ほかの部品とまとめられるようにする */
export const lump = (shape: BufferGeometry, gloss = 0.12, metal = 0) => coat(loose(shape), gloss, metal);
/** 影を落とすもの（層 1）として置く */
export function solid(shape: BufferGeometry, look: ShaderMaterial) { const one = new Mesh(shape, look); one.layers.enable(1); return one; }
/** 索引の付いたまま、まとめる（同じ頂点を何度も計算しないで済む） */
export function fuse(parts: BufferGeometry[]) { const one = mergeGeometries(parts.map(p => { if (!p.index) p.setIndex(Array.from({ length: p.getAttribute('position').count }, (_, i) => i)); return p; }))!; parts.forEach(p => p.dispose()); return one; }
/** 先細りの管：骨・角・綱・枝。通る点と、太さ（0〜1 の長さごと）から作る */
export function taper(points: Vector3Tuple[], radius: (t: number) => number, rows = 18, round = 8, flat = 1) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p))), { normals, binormals } = curve.computeFrenetFrames(rows, false), spot: number[] = [], index: number[] = [], at = new Vector3();
  for (let j = 0; j <= rows; j++) { curve.getPointAt(j / rows, at); const r = Math.max(0.0001, radius(j / rows)); for (let i = 0; i < round; i++) { const a = i / round * Math.PI * 2, [c, s] = [Math.cos(a) * r, Math.sin(a) * r * flat]; spot.push(at.x + normals[j].x * c + binormals[j].x * s, at.y + normals[j].y * c + binormals[j].y * s, at.z + normals[j].z * c + binormals[j].z * s); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const [a, b, c, d] = [j * round + i, j * round + (i + 1) % round, (j + 1) * round + i, (j + 1) * round + (i + 1) % round]; index.push(a, b, c, c, b, d); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** 靴底：つま先が広く、土ふまずの細い、足の形の板。つま先は -z、上の面が y = 0 */
export function sole(long: number, wide: number, high: number) {
  const s = new Shape(), w = wide / 2, l = long / 2; s.moveTo(0, l); s.bezierCurveTo(w * 1.05, l, w * 1.16, l * 0.42, w * 0.98, l * 0.12); s.bezierCurveTo(w * 0.86, -l * 0.12, w * 0.72, -l * 0.26, w * 0.80, -l * 0.55); s.bezierCurveTo(w * 0.88, -l * 0.98, w * 0.44, -l, 0, -l);
  s.bezierCurveTo(-w * 0.44, -l, -w * 0.88, -l * 0.98, -w * 0.80, -l * 0.55); s.bezierCurveTo(-w * 0.72, -l * 0.26, -w * 0.86, -l * 0.12, -w * 0.98, l * 0.12); s.bezierCurveTo(-w * 1.16, l * 0.42, -w * 1.05, l, 0, l);
  return new ExtrudeGeometry(s, { depth: high - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, -high + 0.004, 0);
}
