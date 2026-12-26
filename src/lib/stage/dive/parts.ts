import { BufferAttribute, type BufferGeometry, ExtrudeGeometry, Path, Shape } from 'three';

/** 角を 45 度に落とした板。真ん中が原点、厚みは z */
export function chip(w: number, h: number, d: number, cut: number) {
  const [a, b] = [w / 2, h / 2], one = new Shape([[-a + cut, -b], [a - cut, -b], [a, -b + cut], [a, b - cut], [a - cut, b], [-a + cut, b], [-a, b - cut], [-a, -b + cut]].map(([x, y]) => ({ x, y })) as never);
  return new ExtrudeGeometry(one, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
const ring = (r: number, sides: number) => Array.from({ length: sides }, (_, i) => { const a = (i + 0.5) / sides * Math.PI * 2; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });
/** 角ばった輪。真ん中が原点、厚みは z */
export function hoop(r: number, hole: number, d: number, sides = 12) {
  const one = new Shape(ring(r, sides) as never); one.holes.push(new Path(ring(hole, sides) as never));
  return new ExtrudeGeometry(one, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}
/** 粘土の形には uv がないので、0 で埋める（ほかの形と、同じ見た目の材料を使うため） */
export const plain = (shape: BufferGeometry) => { if (!shape.getAttribute('uv')) shape.setAttribute('uv', new BufferAttribute(new Float32Array(shape.getAttribute('position').count * 2), 2)); return shape; };
