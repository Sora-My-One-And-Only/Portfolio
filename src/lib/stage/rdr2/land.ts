import { BufferAttribute, BufferGeometry, Group, type Material, Mesh } from 'three';
import { dice, mix } from '../maths';

type Pt = [number, number];
/** 切り抜いた影絵を、三角形で組み立てる */
export function cutout() {
  const spots: number[] = [], tri = (a: Pt, b: Pt, c: Pt) => { spots.push(a[0], a[1], 0, b[0], b[1], 0, c[0], c[1], 0); };
  return {
    tri, quad(a: Pt, b: Pt, c: Pt, d: Pt) { tri(a, b, c); tri(a, c, d); },
    bar(a: Pt, b: Pt, w: number, w2 = w) { const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy) || 1, [nx, ny] = [-dy / l / 2, dx / l / 2]; this.quad([a[0] + nx * w, a[1] + ny * w], [b[0] + nx * w2, b[1] + ny * w2], [b[0] - nx * w2, b[1] - ny * w2], [a[0] - nx * w, a[1] - ny * w]); },
    done(z = 0) { const one = new BufferGeometry(), at = new Float32Array(spots); for (let i = 2; i < at.length; i += 3) at[i] = z; one.setAttribute('position', new BufferAttribute(at, 3)); return one; },
  };
}
export type Cutout = ReturnType<typeof cutout>;
/** くり返しの継ぎ目が合う、山の線。parts は、long の間に波打つ回数と、高さ */
export const crest = (long: number, seed: number, parts: Pt[], sharp = 0) => (x: number) => parts.reduce((y, [many, high], i) => { const s = Math.sin(x / long * Math.PI * 2 * many + dice(i, seed, 5) * 6.283); return y + high * (sharp ? mix(s, Math.asin(s) / 1.5708, sharp) : s); }, 0);

/** 杉：段ごとに、ばらばらの長さの枝が垂れる */
export function fir(ink: Cutout, x: number, y: number, h: number, seed: number) {
  const many = 10, r = (i: number, s: number) => dice(i, s, seed); ink.bar([x, y - h * 0.03], [x, y + h * 0.97], h * 0.030, h * 0.004);
  for (let t = 0; t < many; t++) {
    const k = t / (many - 1), top = y + h * (1 - k * 0.84), wide = h * (0.030 + 0.150 * k ** 0.8), drop = h * (0.055 + 0.045 * k);
    for (const s of [-1, 1]) {
      const w = wide * (0.72 + 0.56 * r(t, s + 3)), tip: Pt = [x + s * w, top - drop * (0.9 + 0.5 * r(t, s + 9))]; ink.tri([x - s * h * 0.010, top], tip, [x - s * h * 0.012, top - drop * 0.95]);
      for (let j = 0; j < 3; j++) { const f = 0.28 + 0.24 * j, bx = mix(x, tip[0], f), by = mix(top - drop * 0.45, tip[1], f); ink.tri([bx - w * 0.13, by + drop * 0.30], [bx + w * 0.13, by + drop * 0.12], [bx + s * w * 0.10, by - drop * (0.35 + 0.55 * r(t * 7 + j, s + 21))]); }
    }
  }
}
/** 枯れ木：曲がりながら、枝分かれする */
export function dead(ink: Cutout, x: number, y: number, h: number, seed: number) {
  const grow = (a: Pt, angle: number, long: number, w: number, deep: number, id: number) => { let [p, now]: [Pt, number] = [a, angle]; for (let i = 0; i < 3; i++) { now += (dice(id, i, seed) - 0.5) * 0.55; const q: Pt = [p[0] + Math.sin(now) * long / 3, p[1] + Math.cos(now) * long / 3]; ink.bar(p, q, w * (1 - i * 0.22), w * (0.78 - i * 0.22)); p = q; if (deep && i > 0) grow(p, now + (dice(id, i + 5, seed) > 0.5 ? 1 : -1) * (0.55 + 0.5 * dice(id, i + 9, seed)), long * 0.62, w * 0.52, deep - 1, id * 5 + i + 1); } };
  grow([x, y - h * 0.03], 0, h * 0.62, h * 0.050, 3, 1);
}
/** 尾根。上の線から、深さ deep まで塗る */
export function ground(ink: Cutout, line: (x: number) => number, long: number, step: number, deep: number) { for (let x = 0; x < long - 1e-6; x += step) ink.quad([x, line(x)], [x + step, line(x + step)], [x + step, -deep], [x, -deep]); }
/** 草：ところどころに固まって生え、風下へなびく */
export function grass(ink: Cutout, line: (x: number) => number, long: number, many: number, high: number, seed: number) {
  for (let i = 0; i < many; i++) { const x = dice(i, 1, seed) * long, thick = Math.sin(x * 0.9 + seed) * 0.5 + Math.sin(x * 2.3) * 0.3 + 0.5; if (dice(i, 2, seed) > thick) continue; const h = high * (0.45 + 0.85 * dice(i, 3, seed)), lean = h * (0.18 + 0.5 * dice(i, 4, seed)), y = line(x) - high * 0.12, w = high * 0.085; ink.tri([x - w, y], [x + w, y], [x + lean, y + h]); }
}
/** 同じ絵を並べて、切れ目なく流す */
export function belt(shape: BufferGeometry, ink: Material, long: number, many: number, z = 0) {
  const root = new Group(), copies = Array.from({ length: many }, () => { const one = new Mesh(shape, ink); one.frustumCulled = false; root.add(one); return one; }); root.position.z = z;
  return { root, slide(miles: number, left: number) { const first = Math.floor((left + miles) / long); copies.forEach((one, i) => { one.position.x = (first + i) * long - miles; }); } };
}
/** 五角の星 */
export function star(ink: Cutout, x: number, y: number, r: number, turn = 0) { const at = (i: number, k: number): Pt => { const a = turn + i * Math.PI / 5; return [x + Math.sin(a) * r * k, y + Math.cos(a) * r * k]; }; for (let i = 0; i < 5; i++) ink.quad([x, y], at(i * 2 - 1, 0.40), at(i * 2, 1), at(i * 2 + 1, 0.40)); }
