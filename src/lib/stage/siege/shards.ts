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
  /** 割れた縁：角ごとの、表の塗りがはがれた幅（m）と、その角から次の角までが、割れ口かどうか。これのある形は、割れた辺にだけ、側面が付く */ torn?: { wide: number[]; open: boolean[] };
  /** 塗っていない面：表（1）・裏（-1）・両方（2） */ bare?: 1 | -1 | 2; /** 割れ口ではない辺の番号（板の、もとからの横の面） */ whole?: number[];
  /** 外れると、そこから光が入る。書かないときは、浮いていなくて、外れるもの */ opens?: boolean; /** 残って、光をさえぎる（穴へ突き出した木など） */ blocks?: boolean;
  /** 木目などの向き（ラジアン）と、質感の絵の、どこから切り取るか（m）。ないときは、壁ぜんたいで、ひと続きの絵 */ lay?: [turn: number, u: number, v: number];
}
export type Box = [x0: number, y0: number, x1: number, y1: number];
export const rect = ([x0, y0, x1, y1]: Box): Point[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const middle = (poly: Point[]): Point => [poly.reduce((a, b) => a + b[0], 0) / poly.length, poly.reduce((a, b) => a + b[1], 0) / poly.length];

/** 割れた 1 かけ。next は、辺ごとの、向こうどなりの番号（面の端なら -1） */
export interface Cell { poly: Point[]; next: number[] }
/** 半分に切る：(px, py) を通り、(nx, ny) を向く線の、うしろの側だけを残す。切り口の辺には、どなりの番号を付ける */
function cut({ poly, next }: Cell, px: number, py: number, nx: number, ny: number, mate: number): Cell {
  const out: Cell = { poly: [], next: [] }, side = poly.map(([x, y]) => (x - px) * nx + (y - py) * ny), put = (at: Point, to: number) => { out.poly.push(at); out.next.push(to); };
  poly.forEach((a, i) => { const j = (i + 1) % poly.length, b = poly[j]; if (side[i] <= 0) put(a, next[i]); if (side[i] < 0 !== side[j] < 0) { const t = side[i] / (side[i] - side[j]); put([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], side[i] < 0 ? mate : next[i]); } });
  return out;
}
/** 面を、いびつなかけらに割る（ばらまいた点の、いちばん近い所どうしで分ける） */
export function crack(box: Box, step: number, jitter: number, seed: number): Cell[] {
  const [x0, y0, x1, y1] = box, [wide, high] = [Math.round((x1 - x0) / step), Math.round((y1 - y0) / step)], sites: Point[] = [];
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) sites.push([x0 + (i + 0.5 + (dice(i, j, seed) - 0.5) * jitter) * (x1 - x0) / wide, y0 + (j + 0.5 + (dice(i, j, seed + 1) - 0.5) * jitter) * (y1 - y0) / high]);
  return sites.map((a, i) => sites.reduce<Cell>((cell, b, k) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; return k === i || dx * dx + dy * dy > step * step * 9 ? cell : cut(cell, a[0] + dx / 2, a[1] + dy / 2, dx, dy, k); }, { poly: rect(box), next: [-1, -1, -1, -1] }));
}
/** 2 点の間を、細かく折れた割れ口にする（両端を含む）。key が同じなら、いつも同じ線。rounds は、半分に折る回数 */
export function fray(a: Point, b: Point, key: number, rounds: number, rough = 1): Point[] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(dx, dy) || 1, [nx, ny] = [-dy / long, dx / long]; let row = [0, 0], size = Math.min(long * 0.34, 0.075) * rough;
  for (let k = 0; k < rounds && long / 2 ** k > 0.03; k++) { row = row.flatMap((v, i) => (i < row.length - 1 ? [v, (v + row[i + 1]) / 2 + (dice(key, k, i + 71) - 0.5) * size] : [v])); size *= 0.62; }
  return row.map((v, i) => { const t = i / (row.length - 1); return [a[0] + dx * t + nx * v, a[1] + dy * t + ny * v]; });
}
/** かけらどうしの境目のうち、片方でも外れる所を、割れ口にする。どちらの側から作っても、同じ線になる（ぴったり合わさる）。細かく折るのは、あとに残る、穴の縁だけ。stays・goes は、塗りのはがれる幅（残る側・外れる側） */
export function ragged(cells: Cell[], out: (i: number) => boolean, [stays, goes]: Point): Pick<Shard, 'poly' | 'torn'>[] {
  return cells.map(({ poly, next }, i) => {
    const way: Point[] = [], wide: number[] = [], open: boolean[] = [], most = out(i) ? goes : stays, split = next.map(k => k >= 0 && (out(i) || out(k)));
    // はがれた幅は、場所だけから決める（となりのかけらの縁と、つながるように）
    const put = (at: Point, cracked: boolean, here: boolean) => { way.push(at); open.push(cracked); wide.push(here ? most * (0.22 + 0.95 * dice(Math.round(at[0] * 900), Math.round(at[1] * 900), 5) ** 1.6) : 0); };
    poly.forEach((a, k) => {
      const b = poly[(k + 1) % poly.length], mate = next[k]; if (!split[k]) return put(a, false, split[(k || poly.length) - 1]);
      const key = Math.min(i, mate) * 977 + Math.max(i, mate), rounds = out(i) && out(mate) ? 1 : 3, line = i < mate ? fray(a, b, key, rounds) : fray(b, a, key, rounds).reverse(); line.slice(0, -1).forEach(at => put(at, true, true));
    });
    return { poly: way, torn: { wide, open } };
  });
}

/** 木の割れ口：from から to まで、とがったぎざぎざで結ぶ。long は、繊維の向きに突き出す長さ。ほとんどは短く、ところどころが、細く長く裂けて残る */
export function splinter(from: Point, to: Point, long: Point, seed: number, teeth = 9): Point[] {
  return Array.from({ length: teeth + 1 }, (_, i) => { const t = (i + (i === 0 || i === teeth ? 0 : 0.5 * (dice(i, seed, 4) - 0.5))) / teeth, k = i === 0 || i === teeth ? 0.3 * (dice(i, seed, 5) - 0.5) : i % 2 ? 0.12 + 0.95 * dice(i, seed, 6) ** 2.2 : -0.16 - 0.6 * dice(i, seed, 7) ** 1.6; return [from[0] + (to[0] - from[0]) * t + long[0] * k, from[1] + (to[1] - from[1]) * t + long[1] * k]; });
}

/** 割れた縁の、塗りの残る線：角ごとに、割れ口から、はがれた幅だけ、内側へ寄せる。割れていない辺と出会う角は、その辺に沿って寄せる（となりのかけらと、すきまなくつながる） */
function peeled(poly: Point[], out: Point[], { wide, open }: NonNullable<Shard['torn']>): Point[] {
  const many = poly.length, step = ([x, y]: Point, [u, v]: Point, far: number): Point => { const long = Math.hypot(u - x, v - y) || 1, k = Math.min(far, long * 0.7) / long; return [x + (u - x) * k, y + (v - y) * k]; };
  return poly.map((at, i) => {
    const last = (i || many) - 1, [before, after] = [open[last], open[i]]; if (!wide[i] || (!before && !after)) return at; if (!before) return step(at, poly[last], wide[i]); if (!after) return step(at, poly[(i + 1) % many], wide[i]);
    const [x, y] = [out[last][0] + out[i][0], out[last][1] + out[i][1]], long = Math.hypot(x, y) || 1; return [at[0] - x / long * wide[i], at[1] - y / long * wide[i]];
  });
}
/** かけらを、まとめて 1 つの形にする。どのかけらも、自分の真ん中・速さ・回り方・時刻を持ち、動きは、頂点の側で、時刻だけから決まる（逆に回せば、もとの壁に戻る） */
export function slabs(shards: Shard[], z: number, thick: number) {
  const [spot, turn, paint, uv, mid, go, spin, rim, lay]: number[][] = [[], [], [], [], [], [], [], [], []], c = new Color();
  shards.forEach(({ poly, at, go: way = [0, 0, 0], spin: roll = [0, 0], tint = '#ffffff', mid: own, lift = 0, thick: deep = thick, gloss = 0.2, metal = 0, rough = false, torn, bare = 0, whole = [], lay: [lean, u, v] = [0, 0, 0] }, n) => {
    // 床で止まる高さ：平らに寝たときの、厚みの半分。重なったものどうしが、同じ面にならないように、少しずつずらす
    const [mx, my] = own ?? middle(poly), [front, back] = [z + lift + deep / 2, z + lift - deep / 2], many = poly.length, [cos, sin] = [Math.cos(lean), Math.sin(lean)], low = deep / 2 + 0.002 + Math.min(0.02, deep * 0.5) * dice(n, 3, 67); c.set(tint);
    const put = ([x, y]: Point, d: number, nx: number, ny: number, nz: number, side: number) => { spot.push(x, y, d); turn.push(nx, ny, nz); paint.push(c.r, c.g, c.b); uv.push(gloss, metal); mid.push(mx, my, z + lift); go.push(...way); spin.push(roll[0], roll[1], at, low); rim.push(side); lay.push(cos, sin, u, v); };
    const out = poly.map(([ax, ay], i): Point => { const [bx, by] = poly[(i + 1) % many], long = Math.hypot(bx - ax, by - ay) || 1; return [(by - ay) / long, (ax - bx) / long]; });
    // 割れた縁は、塗りのある面が少し内側で終わり、そこから辺まで、はがれた地の肌が、斜めに下がっていく
    const inner = torn ? peeled(poly, out, torn) : poly, edge = poly.map((_, i) => front - Math.min(deep * 0.45, (torn?.wide[i] ?? 0) * 0.5)), fan = (ring: Point[]) => (rough || torn ? ShapeUtils.triangulateShape(ring.map(one => new Vector2(...one)), []) : ring.slice(2).map((_, i) => [0, i + 1, i + 2])), top = fan(inner);
    for (const [a, b, d] of top) for (const i of [a, b, d]) put(inner[i], front, 0, 0, 1, bare > 0 ? 1 : 0);
    for (const [a, b, d] of torn ? fan(poly) : top) for (const i of [a, d, b]) put(poly[i], back, 0, 0, -1, bare < 0 || bare > 1 ? 1 : 0);
    poly.forEach((a, i) => {
      if (torn && !torn.open[i]) return; const j = (i + 1) % many, b = poly[j], [nx, ny] = out[i], cut = whole.includes(i) ? 0 : 1;
      for (const [one, d] of [[a, edge[i]], [a, back], [b, back], [a, edge[i]], [b, back], [b, edge[j]]] as const) put(one, d, nx, ny, 0, cut);
      if (torn) for (const [one, d, side] of [[inner[i], front, 0.4], [a, edge[i], 1], [b, edge[j], 1], [inner[i], front, 0.4], [b, edge[j], 1], [inner[j], front, 0.4]] as const) put(one, d, nx * 0.5, ny * 0.5, 0.86, side);
    });
  });
  const one = new BufferGeometry(), set = (name: string, data: number[], size: number) => one.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set('position', spot, 3); set('normal', turn, 3); set('color', paint, 3); set('uv', uv, 2); set('mid', mid, 3); set('go', go, 3); set('spin', spin, 4); set('rim', rim, 1); set('lay', lay, 4); return one;
}
/** かけらの動き（stuff の before と sway に入れる）。放り出されて、回りながら落ち、床で平らになって止まる。burst は、壁が破れてからの秒 */
export const FLY = {
  before: 'attribute vec3 mid, go; attribute vec4 spin, lay; attribute float rim; uniform float burst; varying float vRim; varying vec3 vLay, vWay; varying vec2 vTurn;',
  sway: `vRim = rim; vTurn = lay.xy; mat2 grain2 = mat2(lay.x, -lay.y, lay.y, lay.x); vLay = vec3(grain2 * p.xy + lay.zw, p.z); vWay = vec3(grain2 * n.xy, n.z); float bt = burst - spin.z; if (bt > 0.0 && spin.z < 90.0) {
      float low = spin.w, up = max(0.0, mid.y - low), fall = (go.y + sqrt(max(0.0, go.y * go.y + 19.6 * up))) / 9.8 + 0.0001, s = min(bt, fall), k = s / fall, late = max(0.0, bt - fall);
      vec3 q = mid + go * s; q.y -= 4.9 * s * s; q.xz += go.xz * 0.14 * (1.0 - exp(-late * 5.0)); float a = spin.x * k, b = spin.y * k; vec3 d = p - mid;
      mat2 rb = mat2(cos(b), sin(b), -sin(b), cos(b)), ra = mat2(cos(a), -sin(a), sin(a), cos(a)); d.yz = rb * d.yz; d.xz = ra * d.xz; n.yz = rb * n.yz; n.xz = ra * n.xz; p = q + d; }`,
};
