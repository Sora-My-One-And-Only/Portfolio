import type { Vector3Tuple } from 'three';
import { clamp, dice, mix } from '../maths';
import { RED, WAVY } from './coats';
import type { Gate, Point } from './gate';
import { BRICK, masonry } from './masonry';
import { HALF, HIGH, HOLE, SHOT } from './plan';
import { type Box, crack, fray, middle, ragged, rect, type Shard, splinter, STAYS } from './shards';
import type { Skins } from './surfaces';
import { coat, type Look, tone } from './look';

/** 壁の厚み（m）と、割れる所 */
export const THICK = 0.12; const AREA: Box = [-2.05, 0.3, 2.05, 2.94];
/** 壁の、同じ材質でできた 1 枚分。割れた所の色（core）は、側面と、塗りのはがれた縁に出る */
export interface Layer { shards: Shard[]; skin: keyof Skins; size: number; bump: number; core: string; tint: string; lay?: boolean; /** れんがに積む */ bricks?: boolean; lib?: string; /** 割れ口の色より先に */ paint?: string; glow?: string }
export interface Kind { layers: Layer[]; /** 全部が外れるまで（秒） */ long: number; /** 破れている途中に、光の面へ描き足すもの */ trace?: (to: Gate, burst: number) => void; /** はじめから開いている所（戸口）。浮かせて打ちつけた板だけが、光をさえぎる */ back?: Point[] }

/** 穴の形：角の丸い、いびつな四角。size は、ひと回り小さくする割合、rough は、いびつさ（1 より大きいと、絵に近づかないように、外へ広がる）。絵にかかるかけらは、必ず外れる */
function inside(poly: Point[], seed: number, size = 1, room = 0.085, rough = 1) {
  const [x, y] = middle(poly), a = Math.atan2(y - HOLE.y, x), wobble = rough * (0.10 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 5 + seed * 2.1) + 0.07 * Math.sin(a * 9 + seed * 3.7)) + 0.25 * (rough - 1);
  if (Math.abs(x / (HOLE.wide * size / 2)) ** 5 + Math.abs((y - HOLE.y) / (HOLE.high * size / 2)) ** 5 < 1 + wobble) return true;
  return poly.some(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; return [0, 0.34, 0.67].some(t => Math.abs(mix(ax, bx, t)) < SHOT.wide / 2 + room && Math.abs(mix(ay, by, t) - HOLE.y) < SHOT.high / 2 + room); });
}
/** 穴のまわりの、割れない所 */
const around = (more: Partial<Shard> = {}): Shard[] => { const [x0, y0, x1, y1] = AREA; return ([[-HALF, 0, x0, HIGH], [x1, 0, HALF, HIGH], [x0, 0, x1, y0], [x0, y1, x1, HIGH]] as Box[]).map(box => ({ poly: rect(box), at: STAYS, ...more })); };
/** 飛び方。ほとんどは奥へ、いくつかは手前へこぼれる。show は、床で、表（1）か裏（-1）の、どちらを上に向けやすいか */
function burstOut(poly: Point[], i: number, seed: number, power: number, near = 0.2, show: 1 | 0 | -1 = 0): Pick<Shard, 'go' | 'spin'> {
  const [x, y] = middle(poly), r = (k: number) => dice(i, seed, k), back = r(1) > near, go: Vector3Tuple = [x * (0.4 + 0.9 * r(2)) * power, (0.3 + 1.7 * r(3) + (y - HOLE.y) * 0.7) * power, back ? -(1.3 + 2.8 * r(4)) * power : 0.5 + 0.9 * r(4)];
  const more = Math.floor(r(7) * 2), up = r(6) < 0.5 + 0.28 * show; return { go, spin: [(r(5) - 0.5) * 5, (up === !more ? -1 : 1) * Math.PI * (0.5 + more)] };
}
/** 壁の中から飛び散る、小さなくず。床に、ちらばって残る */
const crumbs = (many: number, seed: number, size: number, more: Partial<Shard> = {}): Shard[] => Array.from({ length: many }, (_, i) => {
  const r = (k: number) => dice(i, seed, k), [x, y] = [(r(1) - 0.5) * HOLE.wide * 0.96, HOLE.y + (r(2) - 0.5) * HOLE.high * 0.94], wide = size * (0.35 + 0.9 * r(3) ** 2), corners = 4 + Math.floor(r(4) * 2), poly = Array.from({ length: corners }, (_, k): Point => { const a = (k + 0.6 * r(10 + k)) / corners * Math.PI * 2, far = wide * (0.6 + 0.5 * r(20 + k)); return [x + Math.cos(a) * far, y + Math.sin(a) * far * 0.7]; });
  return { poly, at: 0.02 + 0.10 * r(5), lift: 0.03 * (r(6) - 0.5), thick: wide * (0.35 + 0.4 * r(7)), bare: 2, ...burstOut(poly, i, seed + 1, 0.55 + 0.7 * r(8), 0.55), ...more };
});
/** その高さ（axis が 0）か、その横の場所（axis が 1）で、穴がどこからどこまで開くか */
function reach(holes: Point[][], at: number, axis: 0 | 1): Point | null {
  const all = holes.flatMap(poly => poly.flatMap((a, i) => { const b = poly[(i + 1) % poly.length], [u, v] = [a[1 - axis] - at, b[1 - axis] - at]; return u < 0 === v < 0 ? [] : [a[axis] + (b[axis] - a[axis]) * u / (u - v)]; })); return all.length ? [Math.min(...all), Math.max(...all)] : null;
}

/** 四角く貼った、だいだい色の帯。破れる瞬間に、はじけ飛ぶ */
const TAPE: Shard[] = ([[-1.22, 2.30, 1.22, 2.40], [-1.22, 0.84, 1.22, 0.94], [-1.32, 0.84, -1.22, 2.40], [1.22, 0.84, 1.32, 2.40], [-0.10, 1.50, 0.10, 1.74]] as Box[]).map((box, i) => ({ poly: rect(box), at: 0, lift: 0.075, thick: i > 3 ? 0.06 : 0.03, tint: i > 3 ? '#20272e' : '#e8742a', gloss: 0.3, go: [(i % 2 ? 1 : -1) * 0.8, 1.2, -2.4], spin: [2, -4] }));
/** 石こうの壁の色（腰の高さで塗り分ける） */
const WALL = { skin: 'plaster', size: 1.93, bump: 0.5, core: '#cfc8ba', tint: '#aeb2ae', paint: coat('#aeb2ae', '#5d6d72') } as const;
/** 割れた石こう板 1 枚分。late は、割れ始める時刻 */
function board(seed: number, gone: (poly: Point[]) => boolean, torn: Point, more: Partial<Shard>, power: number, late = 0) {
  const cells = crack(AREA, 0.27, 0.85, seed), out = cells.map(one => gone(one.poly)), all = ragged(cells, i => out[i], torn);
  return { shards: all.map((one, i): Shard => ({ ...one, ...more, ...(out[i] ? { at: late + 0.02 + 0.05 * dice(i, 3, 9), ...burstOut(cells[i].poly, i, seed + 10, power, 0.2, more.bare === 1 ? 1 : -1) } : { at: STAYS, opens: false }) })), holes: all.filter((_, i) => out[i]).map(one => one.poly) };
}
/** 木の切れはし：壁の中（root）から、穴の中（tip）へ突き出す。along は、木の向き（0 が横、1 が縦） */
function stub(root: number, tip: number, across: number, wide: number, along: 0 | 1, seed: number, teeth: number): Point[] {
  const turn = (a: number, b: number): Point => (along ? [b, a] : [a, b]), s = Math.sign(tip - root), jag = splinter([tip, across - wide / 2], [tip, across + wide / 2], [s * wide * 0.9, 0], seed, teeth).map(([a, b]) => turn(a, b)), poly = [turn(root, across - wide / 2), ...jag, turn(root, across + wide / 2)];
  return (s > 0) === (along === 0) ? poly : poly.reverse();
}
/** 壁の中の骨組み：横に並んだ細い木（木ずり）と、柱。表の穴（holes）の縁から、少しずつ違う長さで突き出して残る。絵の前には出ない。from は、ほかの壁と違う形にするための数、near は、外れた木が、手前へこぼれる割合、few は、突き出して残る段の割合（ほかは、穴の縁で、きれいに切れている） */
function bones(holes: Point[][], from: number, when: number, near: number, few = 1): Layer {
  const wood: Shard[] = [], grain = (i: number, along: 0 | 1): Shard['lay'] => [along * Math.PI / 2, dice(i, 1, from) * 3, dice(i, 2, from) * 3], tint = (i: number) => { const k = 0.80 + 0.36 * dice(i, 3, from); return `rgb(${[255 * k, 242 * k, 218 * k].map(v => Math.round(Math.min(255, v))).join()})`; };
  const stays = (i: number, poly: Point[], along: 0 | 1, more: Partial<Shard>) => wood.push({ poly, at: STAYS, rough: true, blocks: true, tint: tint(i), lay: grain(i, along), gloss: 0.12, ...more }), lath = { lift: 0.030, thick: 0.010 }, post = { lift: -0.008, thick: 0.066 };
  for (let j = 0; j < 46; j++) {
    const y = 0.47 + j * 0.0515, ends = reach(holes, y, 0); if (!ends) continue; const beside = Math.abs(y - HOLE.y) < SHOT.high / 2 + 0.045;
    const tips = ends.map((edge, k) => { const s = k ? 1 : -1, n = j * 2 + k, most = beside ? Math.abs(edge) - SHOT.wide / 2 - 0.045 : 0.62, tip = dice(n, 6, from) < few ? edge - s * Math.min(most, 0.02 + (beside ? 0.20 : 0.5) * dice(n, 4, from) ** 2.2) : edge + s * 0.03; stays(n, stub(edge + s * 0.24, tip, y, 0.037, 0, n + from * 6, 5), 0, lath); return tip; });
    const cuts = [tips[0], ...[0.27, 0.52, 0.76].map((t, k) => mix(tips[0], tips[1], t + 0.14 * (dice(j, k, from + 1) - 0.5))), tips[1]];
    cuts.slice(1).forEach((to, k) => { const left = cuts[k], n = j * 4 + k, poly = [...splinter([to, y - 0.0185], [to, y + 0.0185], [0.04, 0], n + 900, 5), ...splinter([left, y + 0.0185], [left, y - 0.0185], [-0.04, 0], n + 1300, 5)]; wood.push({ poly, at: when + 0.05 * dice(n, 5, from), rough: true, tint: tint(n), lay: grain(n, 0), gloss: 0.12, ...lath, ...burstOut(poly, n, from + 2, 1.15, near) }); });
  }
  // 柱：両わきの 2 本は、そのまま残り、真ん中の 2 本は、上と下の根もとだけが残る
  [-1.505, -0.50, 0.46, 1.485].forEach((x, i) => {
    if (i % 3 === 0) return stays(300 + i, rect([x - 0.0225, 0.2, x + 0.0225, 3]), 1, post); const ends = reach(holes, x, 1); if (!ends) return;
    ends.forEach((edge, k) => { const s = k ? 1 : -1; stays(310 + i * 2 + k, stub(edge + s * 0.24, edge - s * Math.min(0.03 + 0.08 * dice(i, k, from + 3), Math.abs(edge - HOLE.y) - SHOT.high / 2 - 0.035), x, 0.045, 1, 700 + i * 2 + k, 7), 1, post); });
  });
  return { shards: wood, skin: 'plank', size: 0.9, bump: 0.7, core: '#c29a63', tint: '#ffffff', lay: true };
}
/** 奥の部屋の側の、石こう板。表より、少しだけ小さく割れて、切り口の奥にのぞく */
const rear = (seed: number, late = 0): Shard[] => { const one = board(seed, poly => inside(poly, seed % 7, 0.955, 0.05, late ? 1 : 1.5), [0.02, 0.02], { lift: -0.051, thick: 0.018, bare: 1 }, 1.25, late); return [...one.shards, ...around({ lift: -0.051, thick: 0.018, opens: false })]; };
/** 1 枚目：石こうの壁。四角く貼った帯が、いちどに抜く。表の板・木ずり・柱・裏の板が、それぞれ違う所で割れて、切り口に、壁の厚みが見える */
function plaster(): Kind {
  const front = board(11, poly => inside(poly, 1, 1, 0.085, 1.7), [0.062, 0.030], { lift: 0.049, thick: 0.022, bare: -1, opens: true }, 1.25);
  return { long: 0.4, layers: [{ ...WALL, shards: [...front.shards, ...around({ lift: 0.049, thick: 0.022, opens: false }), ...rear(32), ...crumbs(110, 91, 0.030), ...TAPE] }, bones(front.holes, 83, 0.02, 0.3)] };
}
/** 抜けるれんがを決める。穴の縁では、1 つずつ、抜けたり残ったりする（まっすぐな縁にならないように）。外側の支えが欠けたものは、いっしょに抜ける（宙に浮いて残らない）。絵にかかるものは、必ず抜ける */
function dropped(cell: (i: number, j: number) => Box, leaf: number) {
  const key = (i: number, j: number) => j * 40 + i + 20, first = (i: number, j: number) => inside(rect(cell(i, j)), leaf ? 9.4 : 5, leaf ? 0.93 : 1, 0.06, 2.6), gone = new Set<number>(), all: { i: number; j: number; far: number; tall: boolean; s: number }[] = [];
  for (let j = 4; j < 39; j++) for (let i = -9; i <= 9; i++) {
    const own = first(i, j), edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => first(i + a, j + b) !== own), luck = dice(key(i, j) + leaf * 4000, 12, 7), [x, y] = middle(rect(cell(i, j))), [u, v] = [x / HOLE.wide, (y - HOLE.y) / HOLE.high], tall = Math.abs(v) > Math.abs(u);
    if (inside(rect(cell(i, j)), 0, 0.01, 0.06) || (edge ? (own ? luck > 0.30 : luck > 0.78) : own)) gone.add(key(i, j)); all.push({ i, j, far: Math.max(Math.abs(u), Math.abs(v)), tall, s: (tall ? v : u) > 0 ? 1 : -1 });
  }
  // 外から内へ、順に見ていく：上と下では、外側の段の、かかっている 2 つのどちらかが、横では、外側のとなりが、なくなっていれば抜ける
  for (const { i, j, tall, s } of all.sort((a, b) => b.far - a.far)) if (j > 4 && j < 38 && Math.abs(i) < 9 && (tall ? [i - j % 2, i + 1 - j % 2].some(a => gone.has(key(a, j + s))) : gone.has(key(i + s, j)))) gone.add(key(i, j));
  return (i: number, j: number) => gone.has(key(i, j));
}
/** 2 枚目：れんが。大きな槌で、3 回。れんがは 2 枚の厚みで積んであり、奥の 1 枚は、少し違う所で抜ける */
function bricks(): Kind {
  const { long, high } = BRICK, hits: [number, number, number][] = [[-0.85, 1.95, 0.02], [0.82, 1.32, 0.36], [-0.05, 1.66, 0.72]], shards: Shard[] = [], [x0, y0, x1, y1] = [-9 * long, 4 * high, 9 * long, 39 * high];
  const cell = (i: number, j: number): Box => { const left = (i - (j % 2 ? 0.5 : 0)) * long; return [Math.max(x0, left), j * high, Math.min(x1, left + long), (j + 1) * high]; }, holes = [0, 1].map(leaf => dropped(cell, leaf));
  for (const leaf of [0, 1]) {
    const seat: Partial<Shard> = leaf ? { lift: -0.108, thick: 0.096, gloss: 0.12 } : { lift: 0.010, thick: 0.100, gloss: 0.12 }, name = (i: number, j: number) => j * 40 + i + 20 + leaf * 4000, out = holes[leaf];
    const when = (poly: Point[], n: number) => { const [mx, my] = middle(poly), [, , at] = hits.find(([hx, hy, at]) => Math.hypot(mx - hx, my - hy) < 0.78 || at > 0.7)!; return { at: at + leaf * 0.03 + 0.10 * dice(n, 3, 7), opens: !leaf, ...burstOut(poly, n, 33, 0.95, 0.26) }; };
    for (let j = 4; j < 39; j++) for (let i = -9; i <= 9; i++) {
      const box = cell(i, j), [a, low, b, top] = box, n = name(i, j), poly = rect(box), k = Math.round(255 * (0.70 + 0.30 * dice(n, 14, 7))), tint = `rgb(${k}, ${k}, ${k})`; if (b - a < 0.02) continue; if (out(i, j)) { shards.push({ poly, ...seat, tint, ...when(poly, n) }); continue; }
      // 縁に残ったものの多くは、上下の段とそろう所（半分）か、その近くで折れている。ぜんぶが突き出すと、くしの歯のように見える
      const side = out(i + 1, j) ? 1 : out(i - 1, j) ? -1 : 0, hold: Partial<Shard> = { ...seat, tint, at: STAYS, blocks: leaf > 0 && holes[0](i, j) }; if (!side || dice(n, 8, 7) > 0.74) { shards.push({ poly, ...hold, at: STAYS }); continue; }
      const at = mix(a, b, 0.5 + side * (0.24 * dice(n, 9, 7) ** 2 - 0.06)), line = fray([at - 0.012, low], [at + 0.012 * (dice(n, 10, 7) * 2 - 1), top], n, 3, 1.3), parts: [Point[], Point[]] = [[[a, low], ...line, [a, top]], [...[...line].reverse(), [b, low], [b, top]]], [stay, go] = side > 0 ? parts : [parts[1], parts[0]];
      shards.push({ poly: stay, rough: true, ...hold, at: STAYS }, { poly: go, rough: true, ...seat, tint, ...when(go, n + 2000) });
    }
    shards.push(...([[-HALF, 0, x0, HIGH], [x1, 0, HALF, HIGH], [x0, 0, x1, y0], [x0, y1, x1, HIGH]] as Box[]).map((box): Shard => ({ poly: rect(box), at: STAYS, ...seat })));
  }
  return { long: 1.2, layers: [{ shards: [...shards, ...crumbs(90, 95, 0.026)], skin: 'brick', size: 1, bump: 1, core: '#94513c', tint: '#ffffff', bricks: true }] };
}
/** 3 枚目：補強の鉄板。赤く光る線が 1 周して、板がまるごと倒れる */
const CUT: Point[] = (() => { const [w, h, c] = [HOLE.wide / 2, HOLE.high / 2, 0.24]; return ([[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]] as Point[]).map(([x, y]) => [x, y + HOLE.y]); })(), BURN = 1.0;
/** 線が回る順（左の下の角から、1 周） */
const ROUND = CUT.reduce<{ at: Point; far: number }[]>((all, at, i) => { const old = CUT[(i || 1) - 1]; return [...all, { at, far: i ? all[i - 1].far + Math.hypot(at[0] - old[0], at[1] - old[1]) : 0 }]; }, []), GIRTH = ROUND[7].far + Math.hypot(CUT[0][0] - CUT[7][0], CUT[0][1] - CUT[7][1]);
function steel(): Kind {
  const [w, h, c] = [HOLE.wide / 2, HOLE.high / 2, 0.24], [x0, x1, y0, y1] = [-w, w, HOLE.y - h, HOLE.y + h], /* 倒れた板の手前の端が、壁の下から、こちらへ出ないだけ、奥へ */ fall: Partial<Shard> = { mid: [0, HOLE.y - 0.1], go: [0, 0.1, -1.65], spin: [0, -Math.PI / 2] }, body = { gloss: 0.46, metal: 0.55, lift: 0.049, thick: 0.022 }, red = { gloss: 0.42, metal: 0.1, tint: '#cf4630' }, stay = (box: Box, more: Partial<Shard> = {}): Shard => ({ poly: rect(box), at: STAYS, ...body, ...more });
  const corner = (x: number, y: number, sx: number, sy: number): Shard => ({ poly: sx * sy > 0 ? [[x, y], [x + c * sx, y], [x, y + c * sy]] : [[x, y], [x, y + c * sy], [x + c * sx, y]], at: STAYS, ...body });
  // 赤い押さえ：縦の柱 4 本と、上下の横木。交わる所は、ボルトで留めてある
  const posts = [-3.7, -2.75, 2.75, 3.7], ribs = posts.map(x => stay([x - 0.050, 0, x + 0.050, HIGH], { ...red, lift: 0.100, thick: 0.070 })), bars = [0.30, 2.84].map(y => stay([-HALF, y - 0.055, HALF, y + 0.055], { ...red, lift: 0.092, thick: 0.060 })), bolts = posts.flatMap(x => [0.30, 2.84].flatMap(y => [-1, 1].flatMap(s => [-1, 1].map((t): Shard => ({ poly: Array.from({ length: 6 }, (_, k): Point => { const a = k * Math.PI / 3; return [x + s * 0.027 + 0.013 * Math.cos(a), y + t * 0.030 + 0.013 * Math.sin(a)]; }), at: STAYS, lift: 0.143, thick: 0.018, gloss: 0.6, metal: 0.8, tint: '#8b9196' })))));
  const [e, f, q] = [`vec2(0.0, ${HOLE.y.toFixed(2)})`, `vec2(${w.toFixed(2)}, ${h.toFixed(2)})`, c.toFixed(2)], edge = `vec2 e9 = abs(vSpot.xy - ${e}) - ${f}; float d = max(max(e9.x, e9.y), (e9.x + e9.y + ${q}) * 0.7071);`;
  const sheet: Layer = { shards: [{ poly: CUT, at: BURN, opens: true, ...body, ...fall }, ...[-0.72, 0.72].map((x): Shard => ({ poly: rect([x - 0.05, y0 + 0.12, x + 0.05, y1 - 0.12]), at: BURN, ...red, lift: 0.092, thick: 0.055, ...fall })), stay([-HALF, 0, x0, HIGH]), stay([x1, 0, HALF, HIGH]), stay([x0, 0, x1, y0]), stay([x0, y1, x1, HIGH]), corner(x0, y0, 1, 1), corner(x1, y0, -1, 1), corner(x1, y1, -1, -1), corner(x0, y1, 1, -1), ...ribs, ...bars, ...bolts],
    skin: 'steel', size: 1.7, bump: 0.5, core: '#4a4e52', tint: '#9aa3aa',
    // 波板と、赤い押さえ。切り口のまわりは、焼けて、わら色から青へ変わる
    paint: `if (vTint.r > 2.0 * vTint.b) { ${RED} } else if (rest.z > 0.5 && vTint.b > 0.9) { ${WAVY} ${edge} float hot = exp(-abs(d) * 26.0) * step(${BURN.toFixed(1)}, burst); base = mix(base, mix(vec3(0.05, 0.07, 0.16), vec3(0.30, 0.19, 0.07), smoothstep(0.45, 0.8, hot)), smoothstep(0.12, 0.55, hot) * 0.85); }`,
    // 焼き切る線：先は白く、うしろは、赤く冷めていく
    glow: `{ ${edge} vec2 q = (vSpot.xy - ${e}) / ${f};
        float run = max(abs(q.x), abs(q.y)) == abs(q.y) ? (q.y < 0.0 ? 0.125 + q.x * 0.155 + 0.03 : 0.655 - q.x * 0.155) : (q.x > 0.0 ? 0.405 + q.y * 0.095 : 0.905 - q.y * 0.095), on = burst / ${BURN.toFixed(1)} - run, heat = step(0.0, on) * step(0.0, burst) * exp(-max(0.0, burst - ${BURN.toFixed(1)}) * 1.6);
        c += vec3(9.0, 2.5, 0.35) * heat * smoothstep(0.030, 0.0, abs(d)) * (0.35 + 2.2 * exp(-on * 16.0)) + vec3(3.0, 0.8, 0.12) * heat * exp(-abs(d) * 9.0) * (0.12 + exp(-on * 12.0)); }` };
  // 鉄板のうしろは、もとの壁。石こう板と骨組みが、先に抜けている
  return { long: 2.0, layers: [sheet, { ...WALL, shards: rear(46, BURN) }, bones([CUT], 141, BURN, 0, 0.22)],
    trace(to, burst) { const far = clamp(burst / BURN) * GIRTH; if (far <= 0 || burst > BURN + 0.2) return; const way: Point[] = []; for (let i = 0; i <= 8; i++) { const from = ROUND[Math.max(0, i - 1)], at = i < 8 ? ROUND[i] : { at: CUT[0], far: GIRTH }; if (at.far >= far) { const t = clamp((far - from.far) / Math.max(0.001, at.far - from.far)); way.push([mix(from.at[0], at.at[0], t), mix(from.at[1], at.at[1], t)]); break; } way.push(at.at); } to.line(way, 0.022, 1); } };
}
/** 4 枚目：縦に張った羽目板。あちこちに穴があき、つながって、大きな穴になる */
function boards(): Kind {
  const wide = 0.21, shards: Shard[] = [];
  for (let i = -20; i < 20; i++) {
    const [x0, x1, x] = [i * wide + 0.004, (i + 1) * wide - 0.004, (i + 0.5) * wide], shade = 0.72 + 0.42 * dice(i, 4, 1), tint = `rgb(${[170 * shade, 128 * shade, 92 * shade].map(Math.round).join()})`, u = Math.abs(x) / (HOLE.wide / 2 + 0.04);
    if (u >= 1) { shards.push({ poly: rect([x0, 0, x1, HIGH]), at: STAYS, tint, gloss: 0.34 }); continue; }
    const half = HOLE.high / 2 * Math.max(0.86, (1 - u ** 7) ** 0.2), [low, top] = [HOLE.y - half - 0.05 - 0.12 * dice(i, 4, 2), HOLE.y + half + 0.05 + 0.12 * dice(i, 4, 3)], cuts = [low, ...[0.24, 0.5, 0.77].map((t, k) => mix(low, top, t + 0.12 * (dice(i, k, 8) - 0.5))), top], jag = cuts.map((y, k) => splinter([x0, y], [x1, y], [0, k % 4 ? 0.05 : 0.10], i * 9 + k + 400));
    shards.push({ poly: [[x0, 0], [x1, 0], ...[...jag[0]].reverse()], at: STAYS, tint, rough: true, gloss: 0.34 }, { poly: [...jag[4], [x1, HIGH], [x0, HIGH]], at: STAYS, tint, rough: true, gloss: 0.34 });
    for (let k = 0; k < 4; k++) { const poly = [...jag[k], ...[...jag[k + 1]].reverse()], n = i * 7 + k + 200; shards.push({ poly, at: 0.04 + 0.62 * dice(n, 3, 5), tint, rough: true, gloss: 0.34, ...burstOut(poly, n, 51, 0.9, 0.24) }); }
  }
  return { long: 1.1, layers: [{ shards, skin: 'panel', size: 1.1, bump: 0.6, core: '#c79a63', tint: '#ffffff' }] };
}
/** 5 枚目：コンクリート。かぎ縄で、奥へ引き倒される */
function concrete(): Kind {
  const loose = crack(AREA, 0.46, 0.95, 77).flatMap(({ poly }, i): Shard[] => { if (!inside(poly, 9)) return [{ poly, at: STAYS }]; const [x, y] = middle(poly); return [{ poly, at: 0.05 + 0.42 * clamp((y - 0.6) / 2.1) + 0.05 * dice(i, 1, 2), go: [x * 0.35, 0.5 + 0.5 * dice(i, 2, 2), -2.2 - 1.3 * dice(i, 3, 2)], spin: [(dice(i, 4, 2) - 0.5) * 1.6, -Math.PI / 2] }]; });
  return { long: 1.0, layers: [{ shards: [...loose, ...around()], skin: 'concrete', size: 2.4, bump: 0.8, core: '#97938b', tint: '#8b9aa3' }] };
}
/** 破り方。違いの大きいものから並べてあるので、作品が少なくても、どの壁も違うやり方で破れる */
export const WAYS = [plaster, bricks, steel, boards, concrete];
/** 層の見た目を、stuff に渡す形に */
export function looks({ skin, size, bump, core, tint, lay, bricks: laid, lib = '', paint = '', glow }: Layer, skins: Skins): Look {
  const wall = laid ? masonry(skins[skin]) : null, chalky = `n = normalize(n + 0.8 * (vec3(grit(vSpot * 34.0), grit(vSpot * 34.0 + 5.0), grit(vSpot * 34.0 + 9.0)) - 0.5));`;
  return { ...wall ? { uniforms: wall.uniforms } : { skin: skins[skin], size, bump, lay }, glow, lib: `varying float vRim; uniform float burst; float grit(vec3 p) { return textureLod(grain, p / 32.0, 0.0).r; } ${wall?.lib ?? ''} ${lib}`,
    paint: `${wall?.paint ?? ''} base *= vec3(${tone(tint)}); ${paint} if (burst < 0.0 && rest.z > 0.5) n = vec3(0.0, 0.0, 1.0); else if (vRim + 0.5 * (g - 0.5) > 0.5) { base = ${laid ? `mix(vec3(${tone(core)}), vec3(0.235, 0.226, 0.208), 0.85 * smoothstep(0.50, 0.60, grit(vSpot * 21.0)))` : `vec3(${tone(core)})`} * (0.70 + 0.55 * g) * mix(vec3(1.0), vTint, ${laid ? '1.0' : '0.35'}); gloss = 0.05; metal = 0.0; n = normalize(vN); ${chalky} }` };
}
