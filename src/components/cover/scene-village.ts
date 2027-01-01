/**
 * 02 · 谷あいの村（屋外の大きな地図・長い一本道の章）
 * 屋外マップの描き方：歩ける地面（曲がりくねった小道と、形の不ぞろいな広場）だけを白く抜き、
 * 歩けない崖・森は斜線で塗る。建物は地形に合わせて向きがばらばらの外形で、扉から出入りし、
 * 入ると中の間仕切り（部屋割り）が見える。畑や墓地は柵で囲う。
 * 道筋は「Z」の字の長い一本道：上の段を左から右へ（森の小道 → 集落 → 段々畑 → 見張り砦）、
 * 砦の崖の縁から滑車で大峡谷（ロゴの位置）を越えて谷底へ、下の段を左から右へ（鉱山 → 製材所 → 丘の上の礼拝堂）。
 * 出発点へは戻らない。門を閉める・滑車で下る・裏口を抜けるたびに後戻りできなくなる。
 * 主人公は点と辺のグラフ（＝歩ける地面の中心線）の上だけを通る。
 */
import { ACCENT, INK, Kit, clamp01, easeInOut, graphPath, lerp, noteAlpha, pal, partOf, pointAt, polyLength, rng, type Pt, type Scene } from './kit';

const W = 46;
const H = 28;
type P2 = [number, number];

/** 領域（名前・霧・到達の判定に使う）。pts は歩ける広場の外形でもある */
type Zone = { name: string; pts: P2[]; at: P2 };
const ZONES: Zone[] = [
  { name: '森の小道', pts: [[0.4, 4.2], [3, 3.6], [5.2, 2.4], [8, 2.2], [9.6, 2.4], [9.8, 4], [7.6, 4.8], [5.4, 4.8], [3, 6.4], [0.4, 6.6]], at: [0.8, 2.6] },
  { name: '集落', pts: [[9.8, 1.4], [12, 0.5], [15.5, 0.7], [18.8, 1.1], [20.6, 2.8], [19.8, 5.8], [16.8, 6.9], [13, 6.7], [10.6, 5.5], [9.4, 3.6]], at: [12.4, 0.1] },
  { name: '段々畑', pts: [[23, 1], [26.5, 0.6], [30.5, 1.2], [31.3, 4], [29.8, 6.8], [26, 7.1], [23.1, 6], [22.6, 3.2]], at: [26.6, 0.1] },
  { name: '見張り砦', pts: [[34.2, 0.8], [44.6, 0.6], [45, 6.4], [42.4, 9.8], [37, 10.6], [34.6, 9.8], [34, 8.2], [33.8, 4]], at: [38.4, 0.1] },
  { name: '谷底の鉱山', pts: [[0.8, 19], [5, 18.3], [9.8, 18.9], [12.4, 20.6], [12.8, 24.2], [10.6, 27], [5, 27.4], [1, 26]], at: [1.2, 17.9] },
  { name: '製材所', pts: [[16, 21.8], [21, 21.1], [26.6, 21.5], [30, 22.8], [30.4, 25.6], [27, 27.2], [21, 27.4], [16.4, 26.6], [15.6, 24]], at: [16.6, 20.8] },
  { name: '丘の上の礼拝堂（終点）', pts: [[33.2, 21.8], [35.8, 19.6], [37.4, 17], [37.4, 14.4], [40.4, 13.3], [44.2, 13.8], [45, 18], [44.4, 23.4], [42, 27], [36.4, 27.2], [33, 25.6]], at: [37.6, 12.9] },
];
/** 建物：中心・幅・奥行き・向き（ラジアン）。地形に合わせて少しずつ傾ける */
type Building = { zone: number; name: string; c: P2; w: number; h: number; rot: number; item?: boolean; tag?: 'boss' | 'goal'; rooms?: number };
const BUILDINGS: Building[] = [
  { zone: 1, name: '宿屋', c: [11.9, 2], w: 3.2, h: 2.1, rot: -0.16, item: true, rooms: 2 },
  { zone: 1, name: '鍛冶屋', c: [16.6, 1.9], w: 2.8, h: 1.7, rot: 0.1, rooms: 2 },
  { zone: 1, name: '民家', c: [12.3, 5.3], w: 2.3, h: 1.5, rot: 0.28 },
  { zone: 1, name: '物置', c: [18.7, 5], w: 1.7, h: 1.3, rot: -0.34, item: true },
  { zone: 2, name: '納屋', c: [25, 2.3], w: 3, h: 2, rot: 0.12, rooms: 2 },
  { zone: 2, name: '水車小屋', c: [24.7, 5.6], w: 2.1, h: 1.5, rot: -0.22, item: true },
  { zone: 3, name: '兵舎', c: [37.4, 3], w: 3, h: 2, rot: 0.04, rooms: 3 },
  { zone: 3, name: '物見櫓', c: [42.4, 2.7], w: 1.8, h: 1.8, rot: 0 },
  { zone: 3, name: '武器庫', c: [41, 7.3], w: 2.2, h: 1.5, rot: -0.6, item: true },
  { zone: 4, name: '選鉱場', c: [7.5, 20.5], w: 4, h: 2.2, rot: 0.18, rooms: 2 },
  { zone: 4, name: '詰所', c: [8.6, 24.9], w: 2.6, h: 2, rot: -0.1, rooms: 2 },
  { zone: 5, name: '製材棟', c: [23.2, 23.6], w: 5, h: 3, rot: 0.08, tag: 'boss', rooms: 3 },
  { zone: 5, name: '事務所', c: [27.9, 22.9], w: 2.4, h: 1.7, rot: -0.22 },
  { zone: 6, name: '鐘楼', c: [36.6, 16.5], w: 1.6, h: 1.6, rot: 0.2, item: true },
  { zone: 6, name: '司祭の家', c: [41.5, 24.7], w: 2.6, h: 2, rot: 0.3, item: true, rooms: 2 },
  { zone: 6, name: '礼拝堂', c: [41.3, 16.5], w: 3.6, h: 4.6, rot: -0.12, tag: 'goal', rooms: 2 },
];
/** 砦の城壁（扉は道が横切るところに開く） */
const FORT_WALL: P2[] = [[35, 1.4], [43.8, 1.2], [44, 5.8], [41.6, 9], [36.6, 9.4], [35, 7.4]];
/** 柵で囲った屋外の区域：畑・墓地・置き場など */
type Yard = { zone: number; name: string; pts: P2[]; kind: 'field' | 'grave' | 'logs' | 'cart'; item?: boolean };
const YARDS: Yard[] = [
  { zone: 2, name: '畑', pts: [[27, 1], [30.2, 1.3], [30.4, 2.7], [27.3, 2.6]], kind: 'field' },
  { zone: 2, name: '畑', pts: [[27.4, 4.6], [30.4, 4.8], [29.6, 6.4], [27, 6.2]], kind: 'field' },
  { zone: 4, name: 'トロッコ置き場', pts: [[1.8, 24], [5.2, 23.6], [5.4, 26.2], [2, 26.4]], kind: 'cart', item: true },
  { zone: 5, name: '丸太置き場', pts: [[16.6, 22.4], [19.6, 22.2], [19.8, 25.2], [16.8, 25.4]], kind: 'logs' },
  { zone: 6, name: '墓地', pts: [[33.6, 22.6], [36.6, 21.8], [37.2, 25.6], [34, 26.2]], kind: 'grave' },
];
const NODES: Pt[] = [
  { x: 0.6, y: 5.4 }, // 0 森の小道の入口（画面の左端）
  { x: 5, y: 3.7 }, // 1 小道
  { x: 9.6, y: 3.1 }, // 2 集落の西口
  { x: 15.2, y: 4.5 }, // 3 広場
  { x: 16.6, y: 1.9 }, // 4 鍛冶屋
  { x: 20.2, y: 3.6 }, // 5 集落の東口
  { x: 22.6, y: 4.2 }, // 6 東の門の外
  { x: 25, y: 2.3 }, // 7 納屋
  { x: 30.8, y: 3.9 }, // 8 畑の東
  { x: 33.8, y: 3.4 }, // 9 砦の西門の前
  { x: 37.4, y: 3 }, // 10 兵舎
  { x: 39.6, y: 5.6 }, // 11 中庭
  { x: 42.4, y: 2.7 }, // 12 物見櫓
  { x: 35.6, y: 9.6 }, // 13 崖の縁（滑車の起点）
  { x: 3, y: 20.4 }, // 14 坑道の前（滑車の終点）
  { x: 7.5, y: 20.5 }, // 15 選鉱場
  { x: 8.6, y: 24.9 }, // 16 詰所
  { x: 12.6, y: 23.6 }, // 17 鉱山の東口
  { x: 15, y: 24.3 }, // 18 製材所の門の前
  { x: 18.2, y: 23.8 }, // 19 丸太置き場
  { x: 23.2, y: 23.6 }, // 20 製材棟
  { x: 27.9, y: 22.9 }, // 21 事務所
  { x: 30.3, y: 24.4 }, // 22 製材所の裏口の外
  { x: 32.6, y: 23.9 }, // 23 小道
  { x: 35.3, y: 24.1 }, // 24 墓地
  { x: 39.8, y: 22.6 }, // 25 つづら折り
  { x: 37.2, y: 20.6 }, // 26 つづら折り
  { x: 41.3, y: 17.2 }, // 27 礼拝堂
  { x: 11.9, y: 2 }, // 28 宿屋（寄り道）
  { x: 18.7, y: 5 }, // 29 物置（寄り道）
  { x: 24.7, y: 5.6 }, // 30 水車小屋（寄り道）
  { x: 41, y: 7.3 }, // 31 武器庫（寄り道）
  { x: 3.6, y: 25 }, // 32 トロッコ置き場（寄り道）
  { x: 41.5, y: 24.7 }, // 33 司祭の家（寄り道）
  { x: 36.6, y: 16.5 }, // 34 鐘楼（寄り道）
  { x: 12.3, y: 5.3 }, // 35 民家（寄り道）
];
const ZIP: [number, number] = [13, 14];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], ZIP,
  [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24], [24, 25], [25, 26], [26, 27],
  [2, 28], [5, 29], [7, 30], [11, 31], [16, 32], [25, 33], [26, 34], [3, 35],
];
/** 道幅（マス）。寄り道は細い */
const ROAD = 1.5;
const SPUR = 0.9;
/** 門：[a, b, 出来事, 理由, 種類]。open は出来事の後に開く、shut は出来事の後に閉まる（後戻りできない） */
const GATES: [number, number, string, string, 'open' | 'shut'][] = [
  [5, 6, 'shut', '東の門（閉めた）', 'shut'],
  [18, 19, 'unlock', '製材所の門（鍵）', 'open'],
  [21, 22, 'boss', '裏口', 'open'],
];
type Way = { n: number; ev?: string; note?: string; pause?: number };
const ROUTE: Way[] = [
  { n: 0 },
  { n: 2, ev: 'enter', note: '森の小道を抜けて集落へ', pause: 0.3 },
  { n: 3, ev: 'arrive', note: '広場 — 村人に見つかる', pause: 0.5 },
  { n: 4 },
  { n: 6, ev: 'shut', note: '東の門を閉めて追っ手を断つ（戻れない）', pause: 0.9 },
  { n: 7, ev: 'rope', note: '納屋で滑車とロープを入手', pause: 0.8 },
  { n: 10, ev: 'fort', note: '見張り砦の兵舎に忍び込む', pause: 0.2 },
  { n: 11, ev: 'warden', note: '砦の番人が追ってくる', pause: 0.2 },
  { n: 12, ev: 'lookout', note: '物見櫓 — 礼拝堂は見えるが崖の向こう（遠回りが必要）', pause: 1.4 },
  { n: 13, ev: 'zipstart', note: '崖の縁にロープを張る', pause: 0.5 },
  { n: 14, ev: 'zip', note: '滑車で谷底へ — もう戻れない', pause: 0.7 },
  { n: 15, ev: 'sneak', note: '見張りのランプが向こうを向く間に抜ける', pause: 0.3 },
  { n: 16, ev: 'key', note: '詰所で製材所の鍵を入手', pause: 0.8 },
  { n: 18, ev: 'unlock', note: '鍵で製材所の門を開ける', pause: 0.5 },
  { n: 20, ev: 'boss', note: '製材所の大男を倒す · 裏口が開く', pause: 1.8 },
  { n: 24, ev: 'graves', note: '墓地を抜けて、つづら折りの坂を登る', pause: 0.3 },
  { n: 27, ev: 'goal', note: '丘の上の礼拝堂 — 章の終わり', pause: 2.6 },
];
const VILLAGERS: [number, number, number][] = [
  [11.4, 4.4, 0.7], [14.2, 1.2, 1.0], [17.6, 6.2, 1.2], [10.6, 3.2, 1.5],
];
const LAMP = { x: 9.1, y: 20.3 };
const SPEED = 8;
const ZIP_SPEED = 26;

type Leg = { pts: Pt[]; t0: number; t1: number; pause: number; note?: string; zip: boolean };

const inPoly = (pts: P2[], x: number, y: number) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** 傾いた長方形の 4 隅 */
const corners = (b: Building): P2[] => {
  const cos = Math.cos(b.rot);
  const sin = Math.sin(b.rot);
  return [
    [-b.w / 2, -b.h / 2],
    [b.w / 2, -b.h / 2],
    [b.w / 2, b.h / 2],
    [-b.w / 2, b.h / 2],
  ].map(([x, y]) => [b.c[0] + x * cos - y * sin, b.c[1] + x * sin + y * cos] as P2);
};
/** 線分 AB と CD の交点（CD 上の位置 0〜1）。交わらなければ -1 */
const crossAt = (A: Pt, B: Pt, C: P2, D: P2) => {
  const r = { x: B.x - A.x, y: B.y - A.y };
  const s = { x: D[0] - C[0], y: D[1] - C[1] };
  const den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-9) return -1;
  const qp = { x: C[0] - A.x, y: C[1] - A.y };
  const t = (qp.x * s.y - qp.y * s.x) / den;
  const u = (qp.x * r.y - qp.y * r.x) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? u : -1;
};

export const village = (k: Kit): Scene => {
  const { ctx } = k;
  const X = k.X;
  const Y = k.Y;
  const px = (p: Pt) => ({ x: X(p.x), y: Y(p.y) });

  const smooth = (pts: P2[]) => {
    const q = pts.map(([x, y]) => [X(x), Y(y)] as P2);
    const path = new Path2D();
    const n = q.length;
    for (let i = 0; i < n; i++) {
      const p0 = q[(i - 1 + n) % n];
      const p1 = q[i];
      const p2 = q[(i + 1) % n];
      const p3 = q[(i + 2) % n];
      if (i === 0) path.moveTo(p1[0], p1[1]);
      path.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    path.closePath();
    return path;
  };
  const jitter = (pts: P2[], seed: number, amp: number, step = 1.2) => {
    const r = rng(seed);
    const out: P2[] = [];
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(len / step));
      const nx = -(b[1] - a[1]) / (len || 1);
      const ny = (b[0] - a[0]) / (len || 1);
      for (let s = 0; s < n; s++) {
        const kk = s / n;
        const j = s === 0 ? 0 : (r() - 0.5) * amp;
        out.push([lerp(a[0], b[0], kk) + nx * j, lerp(a[1], b[1], kk) + ny * j]);
      }
    });
    return out;
  };
  const clearings = ZONES.map((z, i) => jitter(z.pts, 41 + i, 0.55));
  const gorge = jitter(
    Array.from({ length: 12 }, (_, i) => {
      const th = (i / 12) * Math.PI * 2;
      return [23 + Math.cos(th) * 9.4, 14.2 + Math.sin(th) * 5.6] as P2;
    }),
    5,
    1.0
  );
  const zoneOf = (p: Pt) => ZONES.findIndex((z) => inPoly(z.pts, p.x, p.y));
  const isZip = (a: number, b: number) => (a === ZIP[0] && b === ZIP[1]) || (a === ZIP[1] && b === ZIP[0]);

  /** 壁（建物の外周と砦の城壁）と、道が横切るところの扉の位置（辺の上の 0〜1） */
  type Wall = { pts: P2[]; doors: number[][] };
  const walls: Wall[] = [...BUILDINGS.map((b) => ({ pts: corners(b), doors: [] as number[][] })), { pts: FORT_WALL, doors: [] as number[][] }];
  walls.forEach((w) => {
    w.doors = w.pts.map(() => []);
    EDGES.forEach(([a, b]) => {
      if (isZip(a, b)) return;
      w.pts.forEach((p, i) => {
        const q = w.pts[(i + 1) % w.pts.length];
        const u = crossAt(NODES[a], NODES[b], p, q);
        if (u >= 0 && !w.doors[i].some((d) => Math.abs(d - u) < 0.15)) w.doors[i].push(u);
      });
    });
  });

  /* ---------- 段取り ---------- */
  let t = 0.3;
  const terrainAt = t;
  t += 1.2;
  const zoneAt = ZONES.map((_, i) => t + i * 0.22);
  t += ZONES.length * 0.22 + 0.4;
  const playStart = t;
  const evAt: Record<string, number> = {};
  const ev = (name: string) => evAt[name] ?? Infinity;
  const legs: Leg[] = [];
  const visitZone = ZONES.map(() => Infinity);
  const visitB = BUILDINGS.map(() => Infinity);
  const visitY = YARDS.map(() => Infinity);
  {
    const done = new Set<string>();
    const blocked = (a: number, b: number) =>
      GATES.some(([g1, g2, e, , kind]) => ((g1 === a && g2 === b) || (g1 === b && g2 === a)) && (kind === 'open' ? !done.has(e) : done.has(e)));
    let cur = ROUTE[0].n;
    for (let i = 1; i < ROUTE.length; i++) {
      const w = ROUTE[i];
      const ids = graphPath(NODES, EDGES, cur, w.n, blocked);
      if (import.meta.env.DEV && ids.length < 2) console.warn('[cover:village] unreachable leg', i);
      const pts = ids.length >= 2 ? ids.map((n) => NODES[n]) : [NODES[cur], NODES[w.n]];
      const zip = ids.length === 2 && isZip(ids[0], ids[1]);
      const dur = polyLength(pts) / (zip ? ZIP_SPEED : SPEED);
      for (let s = 0; s <= 100; s++) {
        if (zip) break;
        const p = pointAt(pts, s / 100);
        const at = t + (dur * s) / 100;
        const z = zoneOf(p);
        if (z >= 0 && visitZone[z] === Infinity) visitZone[z] = at;
        BUILDINGS.forEach((b, bi) => {
          if (visitB[bi] === Infinity && inPoly(corners(b), p.x, p.y)) visitB[bi] = at;
        });
        YARDS.forEach((y, yi) => {
          if (visitY[yi] === Infinity && inPoly(y.pts, p.x, p.y)) visitY[yi] = at;
        });
      }
      legs.push({ pts, t0: t, t1: t + dur, pause: w.pause ?? 0, note: w.note, zip });
      t += dur;
      if (w.ev) {
        evAt[w.ev] = t;
        done.add(w.ev);
      }
      t += w.pause ?? 0;
      cur = w.n;
    }
    visitZone[0] = Math.min(visitZone[0], playStart);
  }
  const end = t + 1.2;

  const playerAt = (tt: number) => {
    let pos: Pt = NODES[ROUTE[0].n];
    const trail: Pt[][] = [];
    let note: { text: string; a: number } | null = null;
    for (const leg of legs) {
      if (tt < leg.t0) break;
      if (tt < leg.t1) {
        const p = (tt - leg.t0) / (leg.t1 - leg.t0);
        const e = leg.zip ? easeInOut(p) : p;
        pos = pointAt(leg.pts, e);
        trail.push(partOf(leg.pts, e));
        return { pos, trail, note };
      }
      trail.push(leg.pts);
      pos = leg.pts[leg.pts.length - 1];
      const since = tt - leg.t1;
      if (leg.note && since < leg.pause + 1.0) note = { text: leg.note, a: noteAlpha(since, leg.pause + 1.0) };
    }
    return { pos, trail, note };
  };
  const posAt = (tt: number) => playerAt(tt).pos;

  /* ---------- 地形：歩ける地面を白く抜き、崖と森は斜線 ---------- */
  const strips = EDGES.filter(([a, b]) => !isZip(a, b)).map(([a, b]) => ({ a: NODES[a], b: NODES[b], w: a >= 28 || b >= 28 ? SPUR : ROAD }));
  const nearStrip = (x: number, y: number, pad: number) =>
    strips.some((s) => {
      const L = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) || 1;
      const u = clamp01(((x - s.a.x) * (s.b.x - s.a.x) + (y - s.a.y) * (s.b.y - s.a.y)) / (L * L));
      return Math.hypot(s.a.x + (s.b.x - s.a.x) * u - x, s.a.y + (s.b.y - s.a.y) * u - y) < s.w / 2 + pad;
    });
  const trees: [number, number, number][] = (() => {
    const r = rng(23);
    const out: [number, number, number][] = [];
    for (let i = 0; i < 1200 && out.length < 110; i++) {
      const x = 0.6 + r() * (W - 1.2);
      const y = 0.6 + r() * (H - 1.2);
      if (ZONES.some((z) => inPoly(z.pts, x, y)) || inPoly(gorge, x, y) || nearStrip(x, y, 0.5)) continue;
      if (out.some(([a, b]) => Math.hypot(a - x, b - y) < 0.75)) continue;
      out.push([x, y, 0.22 + r() * 0.14]);
    }
    return out;
  })();
  /** 地形は別の層に描いてから重ねる（全体が半透明のときも、重なりの線消しが崩れないように） */
  const layer = typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
  const drawTerrain = (tt: number) => {
    const a = clamp01((tt - terrainAt) / 1.0);
    if (a <= 0) return;
    const main = k.ctx;
    if (layer.width !== main.canvas.width || layer.height !== main.canvas.height) {
      layer.width = main.canvas.width;
      layer.height = main.canvas.height;
    }
    const ctx = layer.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, layer.width, layer.height);
    ctx.setTransform(main.getTransform());
    k.ctx = ctx;
    const cs = k.cs;
    // 歩けない土地（崖・森）：地図全体を斜線で
    const all = new Path2D();
    all.rect(X(0), Y(0), W * cs, H * cs);
    k.hatch(all, INK(0.075 * a), 6);
    const areas = clearings.map((c) => smooth(c));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // 外形を太めの線で描いてから地面の色で塗ると、重なった内側の線が消えて外周だけが残る
    ctx.strokeStyle = INK(0.5 * a);
    for (const p of areas) {
      ctx.lineWidth = 3;
      ctx.stroke(p);
    }
    for (const s of strips) {
      ctx.lineWidth = s.w * cs + 3;
      ctx.beginPath();
      ctx.moveTo(X(s.a.x), Y(s.a.y));
      ctx.lineTo(X(s.b.x), Y(s.b.y));
      ctx.stroke();
    }
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.bg;
    for (const p of areas) ctx.fill(p);
    for (const s of strips) {
      ctx.lineWidth = s.w * cs;
      ctx.beginPath();
      ctx.moveTo(X(s.a.x), Y(s.a.y));
      ctx.lineTo(X(s.b.x), Y(s.b.y));
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    // 大峡谷の縁（ケバ）
    ctx.strokeStyle = INK(0.42 * a);
    ctx.lineWidth = 1.4;
    ctx.stroke(smooth(gorge));
    ctx.beginPath();
    for (let i = 0; i < 80; i++) {
      const th = (i / 80) * Math.PI * 2;
      ctx.moveTo(X(23 + Math.cos(th) * 9.1), Y(14.2 + Math.sin(th) * 5.4));
      ctx.lineTo(X(23 + Math.cos(th) * 8.3), Y(14.2 + Math.sin(th) * 4.8));
    }
    ctx.strokeStyle = INK(0.2 * a);
    ctx.lineWidth = 1;
    ctx.stroke();
    k.label('大峡谷', X(13.8), Y(9.6), 0.42 * a, { size: 10 });
    // 砦の南の断崖（降りられない）
    ctx.beginPath();
    for (let x = 36.8; x <= 45.2; x += 0.4) {
      const y = 11.6 + Math.sin(x * 1.7) * 0.25;
      if (x === 36.8) ctx.moveTo(X(x), Y(y));
      else ctx.lineTo(X(x), Y(y));
    }
    ctx.strokeStyle = INK(0.55 * a);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    for (let x = 37; x <= 45; x += 0.4) {
      const y = 11.6 + Math.sin(x * 1.7) * 0.25;
      ctx.moveTo(X(x), Y(y));
      ctx.lineTo(X(x - 0.1), Y(y + 0.7));
    }
    ctx.strokeStyle = INK(0.28 * a);
    ctx.lineWidth = 1;
    ctx.stroke();
    k.label('断崖（降りられない）', X(38.6), Y(11.3) - 2, 0.5 * a, { size: 9 });
    // 森の木（歩ける地面の外）
    ctx.beginPath();
    for (const [x, y, r] of trees) {
      ctx.moveTo(X(x) + r * cs, Y(y));
      ctx.arc(X(x), Y(y), r * cs, 0, Math.PI * 2);
    }
    ctx.fillStyle = pal.bg;
    ctx.fill();
    ctx.strokeStyle = INK(0.28 * a);
    ctx.lineWidth = 1;
    ctx.stroke();
    k.ctx = main;
    main.save();
    main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(layer, 0, 0);
    main.restore();
  };

  /** 未踏の領域にかかる霧 */
  const drawFog = (tt: number) => {
    ZONES.forEach((_, i) => {
      const fog = k.reduceMotion ? 0 : 1 - clamp01((tt - visitZone[i]) / 0.6);
      if (fog <= 0) return;
      const a = clamp01((tt - zoneAt[i]) / 0.5);
      k.hatch(smooth(clearings[i]), INK(0.09 * fog * a), 4, -1);
    });
  };

  /* ---------- 建物・柵・城壁 ---------- */
  const drawWall = (w: Wall, a: number, color: (a: number) => string, width: number) => {
    const gap = 0.42;
    w.pts.forEach((p, i) => {
      const q = w.pts[(i + 1) % w.pts.length];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const cuts = [...w.doors[i]].sort((m, n) => m - n);
      let from = 0;
      ctx.beginPath();
      for (const c of [...cuts, 2]) {
        const to = c > 1 ? 1 : Math.max(0, c - gap / len);
        if (to > from) {
          ctx.moveTo(X(lerp(p[0], q[0], from)), Y(lerp(p[1], q[1], from)));
          ctx.lineTo(X(lerp(p[0], q[0], to)), Y(lerp(p[1], q[1], to)));
        }
        from = c + gap / len;
      }
      ctx.strokeStyle = color(a);
      ctx.lineWidth = width;
      ctx.lineCap = 'square';
      ctx.stroke();
      // 扉の板（開いた向き）
      ctx.beginPath();
      for (const c of cuts) {
        const hx = lerp(p[0], q[0], Math.max(0, c - gap / len));
        const hy = lerp(p[1], q[1], Math.max(0, c - gap / len));
        const nx = -(q[1] - p[1]) / len;
        const ny = (q[0] - p[0]) / len;
        ctx.moveTo(X(hx), Y(hy));
        ctx.lineTo(X(hx - nx * 0.4), Y(hy - ny * 0.4));
      }
      ctx.lineWidth = 1;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = INK(0.5 * a);
      ctx.stroke();
    });
  };
  const check = (x: number, y: number, a: number) => {
    if (!k.showText()) return;
    ctx.strokeStyle = INK(0.6 * a);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x - 1, y + 3);
    ctx.lineTo(x + 4, y - 3);
    ctx.stroke();
  };
  const drawBuilding = (bi: number, a: number, tt: number, g: number) => {
    const b = BUILDINGS[bi];
    const cs = corners(b);
    const visited = tt >= visitB[bi];
    const poly = new Path2D();
    cs.forEach(([x, y], i) => (i ? poly.lineTo(X(x), Y(y)) : poly.moveTo(X(x), Y(y))));
    poly.closePath();
    ctx.fillStyle = pal.bg;
    ctx.fill(poly);
    ctx.fillStyle = visited ? INK(0.08 * a) : b.item ? ACCENT(0.11 * a) : INK(0.025 * a);
    ctx.fill(poly);
    // 中の間仕切り（入ると見える）
    if (visited && b.rooms && b.rooms > 1) {
      ctx.beginPath();
      for (let r = 1; r < b.rooms; r++) {
        const u = r / b.rooms;
        const p = [lerp(cs[0][0], cs[1][0], u), lerp(cs[0][1], cs[1][1], u)];
        const q = [lerp(cs[3][0], cs[2][0], u), lerp(cs[3][1], cs[2][1], u)];
        ctx.moveTo(X(p[0]), Y(p[1]));
        ctx.lineTo(X(lerp(p[0], q[0], 0.35)), Y(lerp(p[1], q[1], 0.35)));
        ctx.moveTo(X(lerp(p[0], q[0], 0.65)), Y(lerp(p[1], q[1], 0.65)));
        ctx.lineTo(X(q[0]), Y(q[1]));
      }
      ctx.strokeStyle = INK(0.4 * a);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (b.tag === 'goal') {
      // 礼拝堂の奥の半円（後陣）
      const m = [(cs[0][0] + cs[1][0]) / 2, (cs[0][1] + cs[1][1]) / 2];
      ctx.beginPath();
      ctx.arc(X(m[0]), Y(m[1]), b.w * 0.32 * k.cs, Math.PI + b.rot, b.rot);
      ctx.strokeStyle = INK(0.55 * a);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    drawWall(walls[bi], a, b.tag === 'boss' ? ACCENT : INK, 1.8);
    const top = cs.reduce((m, p) => (p[1] < m[1] ? p : m), cs[0]);
    k.label(b.name, X(Math.min(cs[0][0], cs[3][0])) + 2, Y(top[1]) - 3, (visited ? 0.7 : 0.45) * a, { size: 9, color: b.tag === 'boss' ? ACCENT : INK });
    const cx = X(b.c[0]);
    const cy = Y(b.c[1]);
    if (!visited && b.item) k.iconChest(cx, cy, a);
    if (visited) check(X(Math.max(cs[1][0], cs[2][0])) - 7, Y(top[1]) + 7, a);
    if (b.tag === 'boss') k.iconBoss(cx + 10, cy, a, tt >= ev('boss') + 1.0, g);
    if (b.tag === 'goal') k.iconFlag(cx, cy + 4, a);
  };
  const drawYard = (yi: number, a: number, tt: number) => {
    const y = YARDS[yi];
    const path = new Path2D();
    y.pts.forEach(([x, yy], i) => (i ? path.lineTo(X(x), Y(yy)) : path.moveTo(X(x), Y(yy))));
    path.closePath();
    const visited = tt >= visitY[yi];
    if (visited || y.item) {
      ctx.fillStyle = visited ? INK(0.06 * a) : ACCENT(0.1 * a);
      ctx.fill(path);
    }
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = INK(0.42 * a);
    ctx.lineWidth = 1;
    ctx.stroke(path);
    ctx.setLineDash([]);
    ctx.save();
    ctx.clip(path);
    ctx.beginPath();
    const xs = y.pts.map((p) => p[0]);
    const ys = y.pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (y.kind === 'field') {
      for (let yy = y0; yy < y1 + 1; yy += 0.38) {
        ctx.moveTo(X(x0), Y(yy));
        ctx.lineTo(X(x1), Y(yy - 0.3));
      }
      ctx.strokeStyle = INK(0.2 * a);
      ctx.stroke();
    } else if (y.kind === 'grave') {
      for (let gx = x0 + 0.6; gx < x1; gx += 0.9)
        for (let gy = y0 + 0.7; gy < y1; gy += 0.9) {
          ctx.moveTo(X(gx), Y(gy - 0.25));
          ctx.lineTo(X(gx), Y(gy + 0.25));
          ctx.moveTo(X(gx - 0.15), Y(gy - 0.08));
          ctx.lineTo(X(gx + 0.15), Y(gy - 0.08));
        }
      ctx.strokeStyle = INK(0.4 * a);
      ctx.stroke();
    } else if (y.kind === 'logs') {
      for (let gx = x0 + 0.5; gx < x1; gx += 0.6)
        for (let gy = y0 + 0.5; gy < y1; gy += 1.1) {
          ctx.moveTo(X(gx) + k.cs * 0.22, Y(gy));
          ctx.arc(X(gx), Y(gy), k.cs * 0.22, 0, Math.PI * 2);
        }
      ctx.strokeStyle = INK(0.3 * a);
      ctx.stroke();
    } else {
      ctx.moveTo(X(x0), Y(y0 + 1));
      ctx.lineTo(X(x1), Y(y0 + 1.3));
      ctx.moveTo(X(x0), Y(y0 + 1.4));
      ctx.lineTo(X(x1), Y(y0 + 1.7));
      for (let gx = x0; gx < x1; gx += 0.4) {
        ctx.moveTo(X(gx), Y(y0 + 0.9 + (gx - x0) * 0.09));
        ctx.lineTo(X(gx), Y(y0 + 1.8 + (gx - x0) * 0.09));
      }
      ctx.strokeStyle = INK(0.3 * a);
      ctx.stroke();
    }
    ctx.restore();
    if (y.name !== '畑') k.label(y.name, X(x0) + 2, Y(y0) - 3, (visited ? 0.65 : 0.45) * a, { size: 9 });
    if (!visited && y.item) k.iconChest(X((x0 + x1) / 2), Y((y0 + y1) / 2), a);
    if (visited) check(X(x1) - 6, Y(y0) + 7, a);
  };
  const drawFort = (a: number) => {
    drawWall(walls[walls.length - 1], a, INK, 2.6);
    ctx.strokeStyle = INK(0.6 * a);
    ctx.lineWidth = 1.4;
    for (const [x, y] of FORT_WALL) {
      ctx.fillStyle = pal.bg;
      ctx.fillRect(X(x) - 5, Y(y) - 5, 10, 10);
      ctx.strokeRect(X(x) - 5 + 0.5, Y(y) - 5 + 0.5, 10, 10);
    }
  };
  /** 小さな目印：広場の井戸・坑道の口 */
  const drawMarks = (zone: number, a: number) => {
    if (zone === 1) {
      const w = px({ x: 14.4, y: 3.6 });
      ctx.beginPath();
      ctx.arc(w.x, w.y, 4, 0, Math.PI * 2);
      ctx.strokeStyle = INK(0.5 * a);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      k.label('広場', w.x + 8, w.y + 14, 0.5 * a, { size: 9 });
    }
    if (zone === 4) {
      const m = px({ x: 1.6, y: 20 });
      ctx.beginPath();
      ctx.arc(m.x, m.y, k.cs * 0.7, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fillStyle = INK(0.3 * a);
      ctx.fill();
      k.label('坑道', m.x + 4, m.y - 12, 0.5 * a, { size: 9 });
    }
  };

  const drawZones = (tt: number, g: number) => {
    ZONES.forEach((z, i) => {
      const a = clamp01((tt - zoneAt[i]) / 0.5);
      if (a <= 0) return;
      const seen = k.reduceMotion ? 1 : clamp01((tt - visitZone[i]) / 0.6);
      // 入る前は外形だけ薄く、入ると中身が描き込まれる
      const da = lerp(0.35, 1, seen) * a;
      if (i === 3) drawFort(da);
      YARDS.forEach((y, yi) => y.zone === i && drawYard(yi, da, tt));
      BUILDINGS.forEach((b, bi) => b.zone === i && drawBuilding(bi, da, tt, g));
      drawMarks(i, da);
      k.label(z.name, X(z.at[0]), Y(z.at[1]) + 2, (seen > 0 ? 0.8 : 0.5) * a, { size: 11, color: seen > 0 ? ACCENT : INK });
    });
  };

  const drawGates = (tt: number) => {
    const a = clamp01((tt - zoneAt[ZONES.length - 1]) / 0.6);
    if (a <= 0) return;
    // 滑車のロープ
    const A = px(NODES[ZIP[0]]);
    const B = px(NODES[ZIP[1]]);
    const strung = tt >= ev('zipstart');
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.setLineDash(strung ? [] : [2, 5]);
    ctx.strokeStyle = (strung ? ACCENT : INK)((strung ? 0.75 : 0.32) * a);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
    for (const p of [A, B]) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    const m = { x: lerp(A.x, B.x, 0.88), y: lerp(A.y, B.y, 0.88) };
    k.label('滑車（一方通行）', m.x + 8, m.y - 8, 0.55 * a, { size: 9, color: strung ? ACCENT : INK });
    for (const [i, j, e, why, kind] of GATES) {
      const P = NODES[i];
      const Q = NODES[j];
      const c = kind === 'shut' ? px(Q) : px({ x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 });
      const closed = kind === 'open' ? 1 - clamp01((tt - ev(e)) / 0.6) : clamp01((tt - ev(e)) / 0.4);
      const ang = Math.atan2(px(Q).y - px(P).y, px(Q).x - px(P).x) + Math.PI / 2;
      const half = (ROAD * k.cs) / 2 + 2;
      ctx.beginPath();
      ctx.moveTo(c.x - Math.cos(ang) * half, c.y - Math.sin(ang) * half);
      ctx.lineTo(c.x + Math.cos(ang) * half, c.y + Math.sin(ang) * half);
      ctx.strokeStyle = closed > 0 ? ACCENT(0.9 * a * Math.max(0.3, closed)) : INK(0.45 * a);
      ctx.lineWidth = closed > 0.5 ? 2.8 : 1.4;
      ctx.stroke();
      if (kind === 'open' && closed > 0) k.iconLock(c.x + 12, c.y - 12, a * closed);
      const show = kind === 'open' ? tt > playStart && tt < ev(e) : tt >= ev(e);
      if (show) k.label(why, c.x + 8, c.y + 18, 0.5 * a * (kind === 'open' ? closed : 1), { size: 9 });
    }
  };

  /* ---------- 敵 ---------- */
  const drawVillagers = (tt: number) => {
    const arrive = ev('arrive');
    const shut = ev('shut');
    if (tt < visitZone[1] - 0.3) return;
    const a0 = clamp01((tt - visitZone[1] + 0.3) / 0.4);
    VILLAGERS.forEach(([hx, hy, lag], i) => {
      let p = { x: hx + Math.sin(tt * 0.8 + i) * 0.25, y: hy };
      let alert = false;
      let a = a0;
      if (tt >= arrive - 0.3) {
        alert = true;
        const tp = Math.min(tt, shut + 0.2) - lag;
        const target = tp > arrive - 0.6 ? posAt(tp) : { x: hx, y: hy };
        const tx = Math.min(20.4 - (i % 2) * 0.6, target.x);
        const ty = target.y + ((i % 2) - 0.5) * 0.7;
        const kk = easeInOut((tt - (arrive - 0.3)) / 1.1);
        p = { x: lerp(hx, tx, kk), y: lerp(hy, ty, kk) };
        if (tt > shut + 2.4) a = a0 * (1 - clamp01((tt - shut - 2.4) / 1.0));
      }
      if (a <= 0.01) return;
      const q = px(p);
      const me = px(posAt(tt));
      k.enemy(q.x, q.y, a, alert ? Math.atan2(me.y - q.y, me.x - q.x) : undefined, alert ? k.cs * 1.1 : 0, alert && tt < shut + 0.6);
    });
  };
  const drawWarden = (tt: number) => {
    const spawn = ev('warden') - 0.2;
    if (tt < spawn) return;
    const stop = ev('zipstart');
    const a = clamp01((tt - spawn) / 0.4);
    const tp = Math.min(tt - 1.1, stop - 0.9);
    const p = tp < ev('warden') - 0.6 ? { x: 40.6, y: 6.4 } : posAt(tp);
    const ahead = posAt(Math.min(tt, stop) - 1.0);
    const q = px(p);
    ctx.beginPath();
    ctx.arc(q.x, q.y, 7, 0, Math.PI * 2);
    ctx.strokeStyle = ACCENT(0.8 * a);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    k.enemy(q.x, q.y, a, Math.atan2(Y(ahead.y) - q.y, X(ahead.x) - q.x), k.cs * 1.5, tt < ev('zip') + 0.3);
    if (tt > ev('zip') + 0.4) k.label('番人（崖は越えられない）', q.x - 30, q.y + 22, 0.55 * a, { size: 9 });
  };
  const drawLamp = (tt: number) => {
    if (tt < visitZone[4] - 0.5 || tt > ev('sneak') + 6) return;
    const a = clamp01((tt - visitZone[4] + 0.5) / 0.4);
    const th = -0.9 + 1.25 * Math.sin(1.1 * (tt - ev('sneak')));
    const x = X(LAMP.x);
    const y = Y(LAMP.y);
    const room = corners(BUILDINGS.find((b) => b.name === '選鉱場')!);
    const facing = Math.cos(th - Math.atan2(Y(20.5) - y, X(7.5) - x)) > 0.8;
    ctx.save();
    ctx.beginPath();
    room.forEach(([rx, ry], i) => (i ? ctx.lineTo(X(rx), Y(ry)) : ctx.moveTo(X(rx), Y(ry))));
    ctx.closePath();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, k.cs * 4, th - 0.35, th + 0.35);
    ctx.closePath();
    ctx.fillStyle = ACCENT((facing ? 0.2 : 0.09) * a);
    ctx.fill();
    ctx.strokeStyle = ACCENT(0.35 * a);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    k.enemy(x, y, a);
  };

  const render = (tt: number, g: number) => {
    k.fit(W, H);
    drawTerrain(tt);
    drawFog(tt);
    drawZones(tt, g);
    drawGates(tt);
    if (!k.reduceMotion) {
      drawVillagers(tt);
      drawWarden(tt);
      drawLamp(tt);
      const lk = ev('lookout');
      if (tt > lk - 0.3 && tt < lk + 2.6) {
        const la = Math.min(clamp01((tt - lk + 0.3) / 0.3), clamp01((lk + 2.6 - tt) / 0.4));
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(X(42.4), Y(3));
        ctx.lineTo(X(41.3), Y(15.6));
        ctx.strokeStyle = ACCENT(0.6 * la);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const bt = ev('boss');
      if (tt > bt - 0.2 && tt < bt + 1.4) {
        const r = rng(Math.floor(tt * 10));
        const b = px({ x: 23.6, y: 23.8 });
        k.burst(b.x + (r() - 0.5) * 18, b.y + (r() - 0.5) * 14, (tt * 3) % 1, 4);
      }
      if (tt >= playStart) {
        const pl = playerAt(tt);
        k.trail(pl.trail, g, px);
        const q = px(pl.pos);
        k.player(q.x, q.y, g);
        if (pl.note) k.callout(q.x, q.y, pl.note.text, pl.note.a, true);
      }
    }
    k.legend([
      ['歩ける地面', (x, y) => k.swatchBox(x, y, pal.bg, INK(0.5))],
      ['崖・森（歩けない）', (x, y) => {
        const p = new Path2D();
        p.rect(x - 6, y - 5, 12, 10);
        k.hatch(p, INK(0.45), 3);
      }],
      ['建物（入ると部屋割り）', (x, y) => k.swatchBox(x, y, INK(0.04), INK(0.6))],
      ['アイテムが残る', (x, y) => k.swatchBox(x, y, ACCENT(0.25))],
      ['探索済み', (x, y) => k.swatchBox(x, y, INK(0.16))],
      ['柵（畑・墓地）', (x, y) => k.swatchLine(x, y, INK(0.45), 1, [3, 3])],
      ['閉じた門', (x, y) => k.swatchLine(x, y, ACCENT(0.9), 2.6)],
      ['プレイヤーの動線', (x, y) => k.swatchLine(x, y, ACCENT(0.75), 1.5, [3, 4])],
    ]);
    const seen = visitB.filter((v) => tt >= v).length + visitY.filter((v) => tt >= v).length;
    const phase = tt < playStart ? '全体図' : tt < ev('goal') ? '進行（一本道）' : '章の終わり';
    k.titleBlock('VILLAGE — LINEAR CHAPTER', phase, `SPOT ${seen}/${BUILDINGS.length + YARDS.length}`, `${ZONES.length} AREAS · NO WAY BACK`);
  };

  return { end, still: playStart + 0.01, render };
};
