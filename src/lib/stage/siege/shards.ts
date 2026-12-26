import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import type { Point } from './gate';

/** 残るもの（飛ばない） */
export const STAYS = 99;
export interface Shard {
  /** 左回りの多角形（壁の面の上。m） */ poly: Point[]; /** 外れる時刻（秒）。STAYS なら、残る */ at: number;
  /** 飛び出す速さ */ go?: Vector3Tuple; /** 床に着くまでに回る角度：縦の軸まわり・横の軸まわり */ spin?: Point; tint?: string;
  /** いっしょに動く仲間の真ん中（ないときは、自分の真ん中） */ mid?: Point; /** 面からの浮き */ lift?: number; thick?: number; gloss?: number; metal?: number;
  /** へこみのある形（割れ口の、ぎざぎざ） */ rough?: boolean;
}
export type Box = [x0: number, y0: number, x1: number, y1: number];
export const rect = ([x0, y0, x1, y1]: Box): Point[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const middle = (poly: Point[]): Point => [poly.reduce((a, b) => a + b[0], 0) / poly.length, poly.reduce((a, b) => a + b[1], 0) / poly.length];

/** 半分に切る：(px, py) を通り、(nx, ny) を向く線の、うしろの側だけを残す */
function cut(poly: Point[], px: number, py: number, nx: number, ny: number) {
  const out: Point[] = [], side = poly.map(([x, y]) => (x - px) * nx + (y - py) * ny);
  poly.forEach((a, i) => { const j = (i + 1) % poly.length, b = poly[j]; if (side[i] <= 0) out.push(a); if (side[i] < 0 !== side[j] < 0) { const t = side[i] / (side[i] - side[j]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return out;
}
/** 面を、いびつなかけらに割る（ばらまいた点の、いちばん近い所どうしで分ける） */
export function crack(box: Box, step: number, jitter: number, seed: number) {
  const [x0, y0, x1, y1] = box, [wide, high] = [Math.round((x1 - x0) / step), Math.round((y1 - y0) / step)], sites: Point[] = [];
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) sites.push([x0 + (i + 0.5 + (dice(i, j, seed) - 0.5) * jitter) * (x1 - x0) / wide, y0 + (j + 0.5 + (dice(i, j, seed + 1) - 0.5) * jitter) * (y1 - y0) / high]);
  return sites.map((a, i) => sites.reduce<Point[]>((poly, b, k) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; return k === i || dx * dx + dy * dy > step * step * 9 ? poly : cut(poly, a[0] + dx / 2, a[1] + dy / 2, dx, dy); }, rect(box)));
}

/** 木の割れ口：from から to まで、とがったぎざぎざで結ぶ。long は、繊維の向きに突き出す長さ */
export function splinter(from: Point, to: Point, long: Point, seed: number, teeth = 6): Point[] {
  return Array.from({ length: teeth + 1 }, (_, i) => { const t = i / teeth, k = i === 0 || i === teeth ? 0.3 * (dice(i, seed, 5) - 0.5) : (i % 2 ? 0.35 + 0.65 * dice(i, seed, 6) : -0.35 - 0.5 * dice(i, seed, 7)); return [from[0] + (to[0] - from[0]) * t + long[0] * k, from[1] + (to[1] - from[1]) * t + long[1] * k]; });
}

/** かけらを、まとめて 1 つの形にする。どのかけらも、自分の真ん中・速さ・回り方・時刻を持ち、動きは、頂点の側で、時刻だけから決まる（逆に回せば、もとの壁に戻る） */
export function slabs(shards: Shard[], z: number, thick: number) {
  const [spot, turn, paint, uv, mid, go, spin, rim]: number[][] = [[], [], [], [], [], [], [], []], c = new Color();
  for (const { poly, at, go: way = [0, 0, 0], spin: roll = [0, 0], tint = '#ffffff', mid: own, lift = 0, thick: deep = thick, gloss = 0.2, metal = 0, rough = false } of shards) {
    const [mx, my] = own ?? middle(poly), [front, back] = [z + lift + deep / 2, z + lift - deep / 2]; c.set(tint);
    const put = (x: number, y: number, d: number, nx: number, ny: number, nz: number, side: number) => { spot.push(x, y, d); turn.push(nx, ny, nz); paint.push(c.r, c.g, c.b); uv.push(gloss, metal); mid.push(mx, my, z + lift); go.push(...way); spin.push(roll[0], roll[1], at); rim.push(side); };
    const faces = rough ? ShapeUtils.triangulateShape(poly.map(at => new Vector2(...at)), []) : poly.slice(2).map((_, i) => [0, i + 1, i + 2]);
    for (const [a, b, d] of faces) { for (const i of [a, b, d]) put(...poly[i], front, 0, 0, 1, 0); for (const i of [a, d, b]) put(...poly[i], back, 0, 0, -1, 0); }
    poly.forEach(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length], long = Math.hypot(bx - ax, by - ay) || 1, [nx, ny] = [(by - ay) / long, (ax - bx) / long]; for (const [x, y, d] of [[ax, ay, front], [ax, ay, back], [bx, by, back], [ax, ay, front], [bx, by, back], [bx, by, front]] as const) put(x, y, d, nx, ny, 0, 1); });
  }
  const one = new BufferGeometry(), set = (name: string, data: number[], size: number) => one.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set('position', spot, 3); set('normal', turn, 3); set('color', paint, 3); set('uv', uv, 2); set('mid', mid, 3); set('go', go, 3); set('spin', spin, 3); set('rim', rim, 1); return one;
}
/** かけらの動き（stuff の before と sway に入れる）。放り出されて、回りながら落ち、床で平らになって止まる。burst は、壁が破れてからの秒 */
export const FLY = {
  before: 'attribute vec3 mid, go, spin; attribute float rim; uniform float burst; varying float vRim;',
  sway: `vRim = rim; float bt = burst - spin.z; if (bt > 0.0 && spin.z < 90.0) {
      const float low = 0.05; float up = max(0.0, mid.y - low), fall = (go.y + sqrt(max(0.0, go.y * go.y + 19.6 * up))) / 9.8 + 0.0001, s = min(bt, fall), k = s / fall, late = max(0.0, bt - fall);
      vec3 q = mid + go * s; q.y -= 4.9 * s * s; q.xz += go.xz * 0.14 * (1.0 - exp(-late * 5.0)); float a = spin.x * k, b = spin.y * k; vec3 d = p - mid;
      mat2 rb = mat2(cos(b), sin(b), -sin(b), cos(b)), ra = mat2(cos(a), -sin(a), sin(a), cos(a)); d.yz = rb * d.yz; d.xz = ra * d.xz; n.yz = rb * n.yz; n.xz = ra * n.xz; p = q + d; }`,
};
