import { BufferAttribute, BufferGeometry, Color, Vector3, type Vector3Tuple } from 'three';

/** 平らな面 1 枚。4 つの角を、表から見て左回りに渡す */
export function quad([a, b, c, d]: Vector3Tuple[], tint = '#ffffff', gloss = 0.2, metal = 0) {
  const one = new BufferGeometry(), out = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(), c1 = new Color(tint), four = (v: number[]) => new Float32Array([...v, ...v, ...v, ...v]);
  one.setAttribute('position', new BufferAttribute(new Float32Array([...a, ...b, ...c, ...d]), 3)); one.setAttribute('normal', new BufferAttribute(four(out.toArray()), 3)); one.setAttribute('color', new BufferAttribute(four(c1.toArray()), 3)); one.setAttribute('uv', new BufferAttribute(four([gloss, metal]), 2)); one.setIndex([0, 1, 2, 0, 2, 3]); return one;
}
