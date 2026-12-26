import type { Side } from './pair-ground';
import type { Point } from './ribbon';

/**
 * 幕のうしろの、子どもが描いた絵。両親が、ありえないほど長い腕で、真ん中の子（標志のうさぎ）を抱きしめている。
 * 左半分と右半分を、2 本のクレヨンが同時に描き、最後に、手と手が、標志の下で出会う。
 * 標志と題名の場所（Room）から割り付けるので、どの窓でも、字のうしろに隠れない
 */

type Ink = readonly [number, number, number];
export interface Stroke {
  /** 左のクレヨンか、右のクレヨンか */
  hand: 0 | 1;
  ink: Ink;
  /** 線の太さの半分 */
  half: number;
  points: Point[];
  /** early は、幕の裾がめくれたときには、もう描いてある。last は、手と手が出会ったあとに描く */
  when?: 'early' | 'last';
}

/** 絵を描ける所。長さは、画面の点（真ん中が 0、高さの半分が 1） */
export interface Room {
  aspect: number;
  /** ヘッダーの下の端 */
  brim: number;
  /** 標志の画布の、真ん中の高さと、1 辺 */
  middle: number; mark: number;
  /** 題名の札 */
  plate: { half: number; top: number; foot: number };
  /** うさぎ（人形）の、内側の端。束ねた幕の、上のほうの幅 */
  doll: number; drape: number;
  /** 地面の高さ */
  ground: number;
}

const MUSTARD: Ink = [0.95, 0.65, 0.12], OCHRE: Ink = [0.80, 0.46, 0.05], BLUE: Ink = [0.13, 0.44, 0.78], SKY: Ink = [0.40, 0.72, 0.90], NAVY: Ink = [0.16, 0.29, 0.52];
const RED: Ink = [0.87, 0.20, 0.16], WINE: Ink = [0.66, 0.10, 0.10], ORANGE: Ink = [0.96, 0.45, 0.12], TEAL: Ink = [0.08, 0.46, 0.50], GOLD: Ink = [0.98, 0.76, 0.14], PINK: Ink = [0.94, 0.45, 0.56];
const GRASS: Ink = [0.36, 0.64, 0.22], LEAF: Ink = [0.18, 0.48, 0.20], BARK: Ink = [0.36, 0.20, 0.13];

/** 角を丸める */
function smooth(points: Point[], rounds = 3): Point[] {
  for (let n = 0; n < rounds; n++) {
    const next: Point[] = [points[0]];
    for (let k = 1; k < points.length; k++) {
      const [[ax, ay], [bx, by]] = [points[k - 1], points[k]];
      next.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    next.push(points.at(-1)!);
    points = next;
  }
  return points;
}
/** ひと筆で描いた丸。閉じる所が、少し重なる */
const ring = (x: number, y: number, rx: number, ry = rx, start = 1.9, turns = 1.08): Point[] => Array.from({ length: 34 }, (_, k) => {
  const a = start + k / 33 * turns * Math.PI * 2, r = 1 + 0.05 * Math.sin(k * 0.55 + x * 40);
  return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)];
});
/** 形の中を、行ったり来たりして塗る。inside は、中にあるか。reach は、真ん中から端までの長さ */
function scribble(x: number, y: number, reach: number, angle: number, gap: number, inside: (x: number, y: number) => boolean): Point[] {
  const [c, s] = [Math.cos(angle), Math.sin(angle)], out: Point[] = [];
  for (let d = -reach, turn = 0; d <= reach; d += gap, turn++) {
    const ends: number[] = [];
    for (let t = -reach; t <= reach; t += reach / 40) if (inside(t * c - d * s, t * s + d * c)) ends.push(t);
    if (!ends.length) continue;
    const pair = [ends[0], ends.at(-1)!];
    if (turn % 2) pair.reverse();
    for (const t of pair) { const u = t * (0.94 + 0.10 * Math.sin(d * 97 + t * 13)); out.push([x + u * c - d * s, y + u * s + d * c]); }
  }
  return smooth(out, 2);
}
const oval = (rx: number, ry: number) => (x: number, y: number) => (x / rx) ** 2 + (y / ry) ** 2 < 1;
/** ハートの、片側ずつ。上のくぼみから、下の先まで */
const halfHeart = (x: number, y: number, size: number, side: Side): Point[] => smooth([[0, 0.45], [0.14, 0.80], [0.42, 0.95], [0.74, 0.80], [0.82, 0.42], [0.55, -0.05], [0, -0.62]].map(([u, v]) => [x + side * u * size, y + v * size]));

export function family(room: Room): Stroke[] {
  const { aspect, brim, middle, mark, plate, doll, drape, ground } = room, slim = ground > plate.foot + (plate.top - plate.foot) * 0.9;
  const crown = middle + 0.433 * mark, sole = middle - 0.414 * mark, letters = 0.28 * mark;
  // 親の立つ所：うさぎの人形と、題名の札の間。札より上に立つ狭い画面では、真ん中まで寄れる
  const inner = slim ? 0.045 : plate.half + 0.05, at = (doll + inner) / 2;
  const tall = Math.min(0.333, (doll - inner) / 0.5, at - 0.10 < letters ? (sole - 0.03 - ground) / 1.5 : 1);
  const hug = Math.min(Math.max(0.47 * mark, at + 0.16), aspect - 0.06), peak = Math.min(brim - 0.05, crown + 0.2), meet = (sole + plate.top) / 2 - 0.01;
  const pen = tall * 0.036, out: Stroke[] = [];

  for (const side of [-1, 1] as const) {
    const hand = side < 0 ? 0 : 1, a = side < 0;
    const draw = (ink: Ink, half: number, points: Point[], when?: Stroke['when']) => out.push({ hand, ink, half, points, when });
    /** 親の体の中の場所（足もとが 0、頭のてっぺんが 1）。inward が正なら、子のほう */
    const body = (inward: number, up: number): Point => [side * (at - inward * tall), ground + up * tall];
    const line = (...points: [number, number][]) => smooth(points.map(([u, v]) => body(u, v)));

    // 草。幕に隠れる所は描かない
    const blades = (from: number, to: number, ink: Ink) => {
      const n = Math.max(3, Math.round(Math.abs(to - from) / 0.030));
      return draw(ink, 0.0095, smooth(Array.from({ length: n }, (_, k) => [side * (from + (to - from) * k / (n - 1)), ground - 0.004 + (k % 2 ? 0.030 + 0.014 * Math.sin(k * 2.7) : -0.022)] as Point), 1), Math.max(from, to) < 0.62 && !slim ? 'early' : undefined);
    };
    const edge = aspect - drape * 0.35;
    if (slim) blades(edge, 0, GRASS);
    else { blades(0.58, 0, LEAF); blades(edge, 0.40, GRASS); }

    // 左の上は、半分だけのお日さま。右の上は、雲
    const wide = aspect > 1.15, corner = wide ? aspect - drape * 0.92 : aspect - 0.10, high = wide ? 0.68 : Math.min(0.72, brim - 0.14), big = wide ? 0.095 : 0.062;
    if (a) {
      draw(GOLD, big * 0.13, scribble(-corner, high, big, 0.7, big * 0.24, oval(big, big)));
      draw(ORANGE, big * 0.10, ring(-corner, high, big));
      for (let k = 0; k < 7; k++) { const t = -1.75 + k * 0.58; draw(GOLD, big * 0.11, [1.28, 1.52, 1.82 + 0.16 * (k % 2)].map(r => [-corner + Math.cos(t) * big * r, high + Math.sin(t) * big * r])); }
    } else {
      draw(SKY, big * 0.12, scribble(corner, high, big * 1.5, 0.12, big * 0.25, (x, y) => oval(big, big * 0.62)(x, y - big * 0.12) || oval(big * 1.45, big * 0.40)(x, y + big * 0.2)));
      draw(BLUE, big * 0.09, smooth([[-1.5, -0.55], [-1.75, -0.1], [-1.2, 0.18], [-0.95, 0.55], [-0.3, 0.95], [0.35, 0.72], [0.7, 0.35], [1.3, 0.35], [1.6, -0.2], [1.2, -0.6], [-1.5, -0.58]].map(([u, v]) => [corner + u * big, high + v * big])));
    }

    // 親：脚・服・頭・耳・顔
    for (const foot of [-1, 1]) draw(a ? NAVY : WINE, pen * 1.25, line([foot * 0.08, 0.26], [foot * 0.09, 0.10], [foot * 0.09, 0.02], [foot * 0.17, 0.0]));
    const [mx, my] = body(0, 0.38);
    draw(a ? BLUE : TEAL, pen * 1.1, scribble(mx, my, 0.24 * tall, 0.35 * side, 0.052 * tall, a ? (x, y) => Math.abs(y) < 0.145 * tall && Math.abs(x) < 0.145 * tall : (x, y) => Math.abs(y) < 0.155 * tall && Math.abs(x) < 0.155 * tall - y * 0.52));
    const [hx, hy] = body(0, 0.74);
    draw(a ? MUSTARD : RED, pen * 1.15, scribble(hx, hy, 0.25 * tall, 0.9 * side, 0.054 * tall, oval(0.215 * tall, 0.195 * tall)));
    draw(a ? OCHRE : WINE, pen * 0.8, ring(hx, hy, 0.228 * tall, 0.208 * tall));
    if (a) {
      // 毛糸の耳。外側の 1 本は、途中で折れて、垂れている
      draw(BLUE, pen * 2.3, line([-0.11, 0.93], [-0.15, 1.16], [-0.27, 1.30], [-0.41, 1.22], [-0.44, 1.0]));
      draw(BLUE, pen * 2.3, line([0.10, 0.94], [0.12, 1.18], [0.15, 1.45]));
      for (const [u, v, du, dv] of [[-0.13, 1.06, 0.07, 0.01], [-0.21, 1.24, 0.05, -0.06], [-0.34, 1.27, 0.0, 0.08], [-0.43, 1.11, 0.07, 0.0], [0.11, 1.07, 0.07, 0.01], [0.125, 1.21, 0.07, 0.01], [0.14, 1.35, 0.07, 0.01]]) draw(SKY, pen * 0.8, [body(u - du, v - dv), body(u, v), body(u + du, v + dv)]);
    } else {
      // にんじんの耳
      for (const [u, lean] of [[-0.11, -0.09], [0.11, 0.05]]) {
        draw(ORANGE, pen * 2.5, line([u, 0.93], [u + lean * 0.6, 1.12], [u + lean, 1.30]));
        for (const t of [-0.09, 0, 0.09]) draw(LEAF, pen * 0.95, line([u + lean, 1.31], [u + lean + t * 0.7, 1.40], [u + lean + t * 1.3, 1.47]));
      }
    }
    for (const eye of [-0.092, 0.092]) {
      const size = 0.036;
      for (const way of [-1, 1]) draw(BARK, pen * 0.62, [body(eye - size, 0.775 - way * size), body(eye, 0.775), body(eye + size, 0.775 + way * size)]);
    }
    draw(BARK, pen * 0.6, line([-0.10, 0.675], [-0.05, 0.625], [0.05, 0.625], [0.10, 0.675]));

    // 腕：外側の 1 本は、標志のまわりを、ぐるりと上まで。内側の 1 本は、標志の下の真ん中へ
    const arm = a ? MUSTARD : RED, thick = Math.max(pen * 1.5, 0.0105), [sx, sy] = body(-0.10, 0.47), rise = peak - sy;
    draw(arm, thick, smooth([[sx, sy], [side * (at + (hug - at) * 0.62), sy + rise * 0.08], [side * hug, sy + rise * 0.30], [side * hug * 1.0, sy + rise * 0.62], [side * hug * 0.90, sy + rise * 0.90], [side * hug * 0.62, peak], [side * hug * 0.34, peak - 0.03], [side * 0.03, crown - 0.05]], 4));
    const [ix, iy] = body(0.10, 0.46);
    draw(arm, thick, smooth([[ix, iy], [(ix + side * 0.03) * 0.62, iy - 0.018], [side * 0.09, meet - 0.004], [side * 0.052, meet]], 4));
    // 手のひら
    draw(a ? OCHRE : WINE, thick * 0.55, ring(side * 0.054, meet, 0.019));

    // 花
    for (const [u, ink] of [[slim ? -0.42 : -0.52, PINK], [0.50, a ? RED : GOLD]] as const) {
      const [fx, fy] = body(u, 0.22 + 0.06 * side * Math.sign(u));
      if (Math.abs(fx) < plate.half + 0.02 && !slim) continue;
      draw(LEAF, pen * 0.75, smooth([[fx - 0.004, ground], [fx + 0.005, (ground + fy) / 2], [fx, fy]]));
      draw(ink, pen * 0.95, smooth(Array.from({ length: 21 }, (_, k) => { const t = k / 20 * Math.PI * 2, r = 0.075 * tall * (0.62 + 0.5 * Math.abs(Math.sin(t * 2.5))); return [fx + Math.cos(t) * r, fy + Math.sin(t) * r] as Point; }), 1));
    }

    // 手と手が出会ったら、その間に、半分ずつのハートを 1 つ。それから、まわりにも
    draw(a ? PINK : RED, 0.0075, halfHeart(0, meet - 0.004, 0.034, side), 'last');
    if (wide) for (const [dx, y, size] of [[0.115, 0.30, 0.036], [0.10, -0.02, 0.026]]) for (const half of [-1, 1] as const) draw(dx > 0.11 ? RED : PINK, size * 0.2, halfHeart(side * (hug + dx), y, size, half), 'last');
  }
  return out;
}
