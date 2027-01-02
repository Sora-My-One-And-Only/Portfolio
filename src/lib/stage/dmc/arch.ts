import { BufferAttribute, BufferGeometry, CircleGeometry, type Vector3Tuple } from 'three';

/** 平たい形（左回りの、角の並び）に、奥行きを付ける。裏は、壁に隠れるので作らない */
export function prism(points: [x: number, y: number][], deep: number): BufferGeometry {
  const spot: number[] = [], face = (...at: Vector3Tuple[]) => at.forEach(p => spot.push(...p));
  for (let i = 1; i < points.length - 1; i++) face([...points[0], deep], [...points[i], deep], [...points[i + 1], deep]);
  points.forEach(([x, y], i) => { const [u, v] = points[(i + 1) % points.length]; face([x, y, 0], [u, v, 0], [u, v, deep], [x, y, 0], [u, v, deep], [x, y, deep]); });
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.computeVertexNormals(); return one;
}
/** 石のアーチ：くさび形の石を 1 つずつ並べ、まん中の要石だけ、少し大きく前へ出す。half は内側の幅の半分、rise は内側の高さ、ring は石の厚み */
export function arch(half: number, rise: number, ring: number, deep: number, many = 7): BufferGeometry[] {
  return Array.from({ length: many }, (_, i) => {
    const key = i === (many - 1) / 2, gap = 0.010, [a, b] = [i / many * Math.PI + gap, (i + 1) / many * Math.PI - gap], out = ring * (key ? 1.35 : 1), at = (t: number, w: number, h: number): [number, number] => [Math.cos(t) * w, Math.sin(t) * h];
    return prism([at(a, half, rise), at(a, half + out, rise + out), at(b, half + out, rise + out), at(b, half, rise)], deep * (key ? 1.3 : 1));
  });
}
/** アーチの内側の、半円の窓ガラス。幅 1・高さ 1 の絵（uv）を、そのまま使う */
export const lunette = (wide: number, high: number) => new CircleGeometry(0.5, 14, 0, Math.PI).scale(wide, high * 2, 1);
