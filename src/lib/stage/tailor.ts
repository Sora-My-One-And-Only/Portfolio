import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { mix } from './maths';

type Point = [x: number, y: number];
/**
 * 服の上に縫い付けるもの（襟・ポケット・帯・当て布）を、形の面に沿わせて作る。
 * 形を、前（-z）から見て、点ごとに、いちばん手前の面を探し、そこから少しだけふくらませる。back なら、うしろ（+z）の面
 */
export function tailor(shape: BufferGeometry, back = false) {
  const p = shape.getAttribute('position'), index = shape.index, many = index ? index.count : p.count, at = (i: number) => (index ? index.getX(i) : i), way = back ? 1 : -1;
  // 三角形ごとの数は、はじめに 1 度だけ並べておく（点ごとに、ぜんぶの三角形から読み直すと、服 1 着で何百ミリ秒もかかる）。near は、その三角形に入りうる範囲
  const faces: number[] = []; for (let i = 0; i < many; i += 3) { const [a, b, c] = [at(i), at(i + 1), at(i + 2)], [ax, ay, bx, by, cx, cy] = [p.getX(a), p.getY(a), p.getX(b), p.getY(b), p.getX(c), p.getY(c)], area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(area) < 1e-9) continue; const [x0, x1, y0, y1] = [Math.min(ax, bx, cx), Math.max(ax, bx, cx), Math.min(ay, by, cy), Math.max(ay, by, cy)], [w, h] = [(x1 - x0) * 1e-3, (y1 - y0) * 1e-3]; faces.push(x0 - w, x1 + w, y0 - h, y1 + h, ax, ay, bx, by, cx, cy, area, p.getZ(a), p.getZ(b), p.getZ(c)); }
  const near = new Float64Array(faces);
  /** その点の、手前の面の z。形の外なら null */
  function deep(x: number, y: number) {
    let best: number | null = null;
    for (let i = 0; i < near.length; i += 14) {
      if (x < near[i] || x > near[i + 1] || y < near[i + 2] || y > near[i + 3]) continue;
      const ax = near[i + 4], ay = near[i + 5], bx = near[i + 6], by = near[i + 7], cx = near[i + 8], cy = near[i + 9], area = near[i + 10], u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area, v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
      const z = near[i + 11] * u + near[i + 12] * v + near[i + 13] * w; if (best === null || z * way > best * way) best = z;
    }
    return best;
  }
  const on = (x: number, y: number) => { for (let k = 0; k < 14; k++) { const z = deep(x * (1 - k * 0.02), y); if (z !== null) return new Vector3(x * (1 - k * 0.02), y, z); } return new Vector3(x, y, 0); };
  return {
    deep,
    /** rows は、上から下へ、[左の点, 右の点]。thick（m）だけ、縁を丸めてふくらむ。fine は、行と列の細かさ */
    patch(rows: [Point, Point][], thick = 0.007, fine: [number, number] = [18, 7], lift = 0.001) {
      const [down, over] = fine, base: Vector3[][] = Array.from({ length: down + 1 }, (_, j) => { const f = j / down * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), k = f - i, [a, b] = [rows[i], rows[i + 1]], l = [mix(a[0][0], b[0][0], k), mix(a[0][1], b[0][1], k)], r = [mix(a[1][0], b[1][0], k), mix(a[1][1], b[1][1], k)]; return Array.from({ length: over + 1 }, (_, i2) => on(mix(l[0], r[0], i2 / over), mix(l[1], r[1], i2 / over))); });
      const spot: number[] = [], faces: number[] = [], [du, dv, n] = [new Vector3(), new Vector3(), new Vector3()], round = (t: number, size: number) => { const d = Math.min(t, 1 - t) * size / 0.010; return d >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d) ** 2)); };
      for (let j = 0; j <= down; j++) { const wide = base[j][0].distanceTo(base[j][over]), tall = base[0][0].distanceTo(base[down][0]); for (let i = 0; i <= over; i++) { du.subVectors(base[j][Math.min(over, i + 1)], base[j][Math.max(0, i - 1)]); dv.subVectors(base[Math.min(down, j + 1)][i], base[Math.max(0, j - 1)][i]); n.crossVectors(du, dv).normalize(); if (n.z * way < 0) n.negate(); const h = lift + thick * Math.min(round(i / over, wide), round(j / down, tall)), q = base[j][i]; spot.push(q.x + n.x * h, q.y + n.y * h, q.z + n.z * h); } }
      const [a, b] = [new Vector3(...spot.slice(0, 3)), new Vector3(...spot.slice(3, 6))], c = new Vector3(...spot.slice((over + 1) * 3, (over + 1) * 3 + 3)), front = du.subVectors(b, a).cross(dv.subVectors(c, a)).z * way > 0;
      for (let j = 0; j < down; j++) for (let i = 0; i < over; i++) { const k = j * (over + 1) + i, [e, f, g, h] = [k, k + 1, k + over + 1, k + over + 2]; faces.push(...(front ? [e, f, g, f, h, g] : [e, g, f, f, g, h])); }
      const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(faces); one.computeVertexNormals(); return one;
    },
  };
}
