import { mix } from '../maths';
import { INKS, type Pen } from './strokes';
import type { Point, View } from './views';

const S = 0.15, ROW = S * Math.sqrt(3) / 2, far = (x: number, y: number, [ax, ay, bx, by]: number[]) => { const [dx, dy] = [bx - ax, by - ay], t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
/** 頭と、立った耳と、折れた耳のふくらみ。0 なら外側 */
function swell(x: number, y: number) {
  const dome = (e: number, tall: number) => (e > 0 ? tall * Math.sqrt(e) : 0), ear = (line: number[]) => dome(1 - (far(x, y, line) / 0.265) ** 2, 0.20);
  return Math.max(dome(1 - (x / 1.02) ** 2 - (y / 0.86) ** 2, 0.62), ear([0.36, 0.60, 0.62, 1.86]), ear([-0.36, 0.60, -0.64, 1.46]), ear([-0.64, 1.46, -1.20, 1.22]));
}
/** 12 本の記事の置き場所。左の列が 0〜5、右の列が 6〜11。上から下へ */
const NODES = [[-0.98, 1.30], [-0.42, 0.72], [-0.74, 0.36], [-0.86, -0.02], [-0.66, -0.36], [-0.25, -0.60], [0.56, 1.52], [0.42, 0.72], [0.74, 0.36], [0.86, -0.02], [0.66, -0.36], [0.25, -0.60]];

/** 三角の網で組んだ、うさぎの頭。網の結び目のうち 12 個が記事で、選ぶと、頭のてっぺんの差し込みから、そこまで光が通る */
export function mind() {
  const dots: { x: number; y: number; z: number }[] = [], at = new Map<string, number>(), edges: [number, number, number][] = [], near: [number, number][][] = [];
  for (let j = -7; j <= 17; j++) for (let i = -11; i <= 11; i++) { const x = (i + (j & 1) / 2) * S, y = j * ROW, z = swell(x, y); if (z > 0.02) { at.set(`${i},${j}`, dots.length); dots.push({ x, y, z }); } }
  for (const [key, a] of at) { const [i, j] = key.split(',').map(Number), odd = j & 1; ([[i + 1, j], [i + odd, j + 1], [i - 1 + odd, j + 1]] as const).forEach(([p, q], way) => { const b = at.get(`${p},${q}`); if (b === undefined) return; edges.push([a, b, way]); (near[a] ??= []).push([b, way]); (near[b] ??= []).push([a, way]); }); }
  const nearest = (x: number, y: number) => dots.reduce((best, one, i) => ((one.x - x) ** 2 + (one.y - y) ** 2 < (dots[best].x - x) ** 2 + (dots[best].y - y) ** 2 ? i : best), 0), crown = nearest(0, 0.84), nodes = NODES.map(([x, y]) => nearest(x, y)), rim = dots.map((_, i) => i).filter(i => near[i].length < 6);
  // てっぺんから、それぞれの記事までの、いちばん短い道
  const came = new Map([[crown, -1]]), queue = [crown]; for (const a of queue) for (const [b] of near[a]) if (!came.has(b)) { came.set(b, a); queue.push(b); }
  const ways = nodes.map(goal => { const way = [goal]; while (came.get(way[0])! >= 0) way.unshift(came.get(way[0])!); return way; });
  // X の形の目：結び目から、斜めの辺だけを 2 つずつ
  const eyes = [-0.425, 0.425].map(x => nearest(x, -0.02)).flatMap(eye => { const [i, j] = [...at].find(([, n]) => n === eye)![0].split(',').map(Number), odd = j & 1; return [[i + odd, j + 1, i + 1, j + 2], [i - 1 + odd, j + 1, i - 1, j + 2], [i + odd, j - 1, i + 1, j - 2], [i - 1 + odd, j - 1, i - 1, j - 2]].map(([a, b, c, d]) => [eye, at.get(`${a},${b}`)!, at.get(`${c},${d}`)!]); });
  let [yaw, nod, run, picked] = [0.3, 0, 9, -1]; const seen: Point[] = [], back: Point[] = [];
  return {
    /** 差し込みの場所（px） */
    crown: { x: 0, y: 0 },
    tick(pen: Pen, view: View, names: View[], pick: number, on: number, time: number, dt: number, wind: Point) {
      if (pick !== picked) { picked = pick; run = 0; } run += dt; const node = dots[nodes[pick]], r = Math.min(view.h / 3.12, view.w / 2.62), [cx, cy] = [view.x + view.w / 2 + 0.12 * r, view.y + view.h - 0.98 * r], ease = 1 - Math.exp(-dt * 3.2);
      const lean = Math.abs(wind.x - cx) < view.w && Math.abs(wind.y - cy) < view.h ? (wind.x - cx) / view.w * 0.25 : 0; yaw += (-Math.atan2(node.x, node.z + 0.55) * 0.62 + 0.10 * Math.sin(time * 0.5) + lean - yaw) * ease; nod += (0.10 * node.y + 0.05 * Math.sin(time * 0.37) - nod) * ease;
      const [c, s, cn, sn] = [Math.cos(yaw), Math.sin(yaw), Math.cos(nod), Math.sin(nod)], put = (x: number, y: number, z: number) => { const X = x * c + z * s, Z = z * c - x * s, Y = y * cn - Z * sn, k = r / (1 - (Z * cn + y * sn) * 0.13); return { x: cx + X * k, y: cy - Y * k }; };
      dots.forEach((one, i) => { seen[i] = put(one.x, one.y, one.z); back[i] = put(one.x, one.y, -one.z); }); const fat = Math.max(0.8, r / 190);
      for (const [a, b] of edges) pen.line(back[a].x, back[a].y, back[b].x, back[b].y, 0.9 * fat, INKS.grey, 0.38); for (const i of rim) pen.line(back[i].x, back[i].y, seen[i].x, seen[i].y, 1.2 * fat, INKS.grey, 0.6);
      for (const [a, b] of edges) { const edge = near[a].length < 6 && near[b].length < 6; pen.line(seen[a].x, seen[a].y, seen[b].x, seen[b].y, (edge ? 2.8 : 1.25) * fat, INKS.black, edge ? 0.95 : 0.55); }
      // 目
      for (const [wide, ink, alpha, soft] of [[17, INKS.ember, 0.42 * on, 10], [6.4, INKS.ember, 0.35 + 0.65 * on, 0], [2.4, INKS.hot, on, 0]] as const) for (const [a, b, d] of eyes) { pen.line(seen[a].x, seen[a].y, seen[b].x, seen[b].y, wide * fat, ink, alpha, { soft: soft * fat }); pen.line(seen[b].x, seen[b].y, seen[d].x, seen[d].y, wide * fat, ink, alpha, { soft: soft * fat, to: wide * 0.45 * fat }); }
      // 名前から、記事の結び目まで：横に出てから、60 度に折れる
      names.forEach((name, i) => {
        const left = i < 6, mine = i === pick, goal = seen[nodes[i]], x = left ? name.x + name.w : name.x, y = name.y + name.h / 2, elbow = goal.x + (left ? -1 : 1) * Math.abs(goal.y - y) * 0.57735, bend = left ? Math.max(x + 6, elbow) : Math.min(x - 6, elbow), ink = mine ? INKS.red : INKS.grey, w = mine ? 2.2 : 1.1;
        if (name.w > 1 && view.w < innerWidth * 0.8) { pen.line(x, y, bend, y, w, ink, mine ? 1 : 0.65); pen.line(bend, y, goal.x, goal.y, w, ink, mine ? 1 : 0.65); }
        const size = (mine ? 10 : 6.4) * fat, way = left ? 1 : -1; for (const [k, tint] of [[1.5, INKS.haze], [1, mine ? INKS.red : INKS.black]] as const) pen.fill([0, 1, 2].map(n => ({ x: goal.x + Math.sin(n * 2.094 + (way > 0 ? 0 : Math.PI)) * size * k, y: goal.y - Math.cos(n * 2.094 + (way > 0 ? 0 : Math.PI)) * size * k })), tint);
      });
      // 光の通り道
      const way = ways[pick], head = run * 9;
      for (let i = 0; i < way.length - 1; i++) { const u = Math.min(1, Math.max(0, head - i)) * Math.min(1, on * 2); if (u <= 0) break; const [a, b] = [seen[way[i]], seen[way[i + 1]]], x = mix(a.x, b.x, u), y = mix(a.y, b.y, u), hit = Math.exp(-((((((time * 1.1 - i / way.length) % 1) + 1) % 1 - 0.5) * 5) ** 2)); pen.line(a.x, a.y, x, y, 13 * fat, INKS.ember, 0.36, { soft: 8 * fat }); pen.line(a.x, a.y, x, y, 4.6 * fat, INKS.red); pen.line(a.x, a.y, x, y, 2.2 * fat, INKS.hot, 0.25 + 0.75 * hit); }
      this.crown.x = seen[crown].x; this.crown.y = seen[crown].y - 2;
    },
  };
}
