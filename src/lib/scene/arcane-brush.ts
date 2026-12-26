/** 余白の落書き（arcane-hare.ts など）が使う、墨の筆。紙の線（arcane-pen.ts）と違って、章の部品の画布に、毎コマ引く */
export type P = readonly [number, number];
const { sin, cos, PI, min, max, hypot, atan2 } = Math;
export const TAU = PI * 2;
/** 墨・金泥と、火・水・雷・風の墨（styles/world-arcane.css の色とそろえる） */
export const INK = '#26302f', GOLD = '#b48b42', INKS = ['#a3341f', '#2b5b86', '#5d3f8b', '#2f6b50'] as const;

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** from から to の間で、なめらかに 0〜1 */
export const ramp = (from: number, to: number, x: number) => { const t = min(1, max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
/** 決まった乱数（0〜1） */
export const dice = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** 進み具合に沿った、なめらかなむら（−1〜1） */
const waver = (x: number) => { const i = Math.floor(x), f = x - i; return mix(dice(i), dice(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };

/** 点を、なめらかな曲線でつなぐ */
export function curve(points: readonly P[], fine = 7): P[] {
  const at = (i: number) => points[max(0, min(points.length - 1, i))], out: P[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = i ? 1 : 0; k <= fine; k++) {
      const t = k / fine, axis = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([axis(0), axis(1)]);
    }
  }
  return out;
}
export const arc = (x: number, y: number, r: number, from: number, long: number, fine = 24): P[] => { const n = max(3, Math.ceil(Math.abs(long) / TAU * fine * 2)); return Array.from({ length: n + 1 }, (_, i): P => { const a = from + long * i / n; return [x + cos(a) * r, y + sin(a) * r]; }); };

export interface Bristle {
  /** 線ごとの癖。同じ番号なら、動かしても、同じ荒れ方のまま */
  seed?: number;
  /** かすれの本数。墨の中に、下の紙が細くのぞく */
  hairs?: number;
  /** まわりに抜く、細いすき間。重なった形を、墨 1 色のまま描き分ける */
  gap?: number;
  /** これだけ、ひと回り太くする */
  grow?: number;
  rough?: number;
}
/** 太さの変わる、筆のひと息。width は、進み具合（0〜1）ごとの、太さの半分。縁はわずかに荒れる。color が null なら、その形に紙を抜く */
export function brush(ctx: CanvasRenderingContext2D, points: readonly P[], width: (t: number) => number, color: string | null, { seed = 0, hairs = 0, gap = 0, grow = 0, rough = 0.07 }: Bristle = {}) {
  const last = points.length - 1, sides = points.map((_, i): P => { const a = points[max(0, i - 1)], b = points[min(last, i + 1)], long = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / long, (b[0] - a[0]) / long]; });
  const off = (i: number, by: number): P => [points[i][0] + sides[i][0] * by, points[i][1] + sides[i][1] * by];
  // 太いまま終わる端は、丸くする
  const cap = (i: number, w: number, way: 1 | -1) => { if (w > 0.6) { const a = atan2(sides[i][1], sides[i][0]) + (way > 0 ? 0 : PI); for (let k = 1; k < 6; k++) ctx.lineTo(points[i][0] + cos(a - PI * k / 6) * w, points[i][1] + sin(a - PI * k / 6) * w); } };
  const cut = (alpha: number) => { ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = alpha; ctx.fillStyle = '#000'; };
  const body = (more: number) => {
    ctx.beginPath();
    for (let i = 0; i <= last; i++) ctx.lineTo(...off(i, width(i / last) * (1 + rough * waver(i * 0.55 + seed * 9.1)) + more));
    cap(last, width(1) + more, 1);
    for (let i = last; i >= 0; i--) ctx.lineTo(...off(i, -width(i / last) * (1 + rough * waver(i * 0.55 + seed * 5.3 + 40)) - more));
    cap(0, width(0) + more, -1);
    ctx.closePath();
    ctx.fill();
  };
  if (gap || !color) { ctx.save(); cut(1); body(gap + grow); ctx.restore(); }
  if (!color) return;
  ctx.fillStyle = color;
  body(grow);
  if (!hairs) return;
  ctx.save();
  cut(0.2);
  for (let k = 0; k < hairs; k++) {
    // かすれは、ところどころで切れる
    const at = dice(seed * 3.3 + k) * 1.3 - 0.65, from = dice(seed + k * 7.7) * 0.5, to = min(0.97, from + 0.22 + 0.4 * dice(seed + k * 2.9)), first = Math.round(from * last), end = Math.round(to * last);
    if (end - first < 2) continue;
    const thick = (i: number) => 0.09 * width(i / last) * sin(PI * (i - first) / (end - first)) * (0.7 + 0.5 * waver(i * 0.9 + k * 13));
    ctx.beginPath();
    for (let i = first; i <= end; i++) ctx.lineTo(...off(i, at * width(i / last) + thick(i)));
    for (let i = end; i >= first; i--) ctx.lineTo(...off(i, at * width(i / last) - thick(i)));
    ctx.fill();
  }
  ctx.restore();
}

/** 縁の揺れた、丸いしみの輪郭。wild は、縁の乱れ */
export function blotted(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, wild = 0.16) {
  const many = 44, at = (k: number, i: number) => { const u = (i / many) * k, j = Math.floor(u), f = u - j; return mix(dice(seed + (j % k)), dice(seed + ((j + 1) % k)), f * f * (3 - 2 * f)) - 0.5; };
  const points = Array.from({ length: many }, (_, i): P => { const a = TAU * i / many, far = max(0, r) * (1 + wild * 2 * at(7, i) + wild * at(17, i)); return [x + cos(a) * far, y + sin(a) * far]; });
  ctx.beginPath();
  points.forEach((p, i) => { const q = points[(i + 1) % many]; if (!i) ctx.moveTo((p[0] + points[many - 1][0]) / 2, (p[1] + points[many - 1][1]) / 2); ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
  ctx.closePath();
}
/** 墨のしみを、ひとつ置く。color が null なら、その形に紙を抜く */
export function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string | null, seed = 1, wild = 0.16) {
  if (r <= 0) return;
  ctx.save();
  if (!color) ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = color ?? '#000';
  blotted(ctx, x, y, r, seed, wild);
  ctx.fill();
  ctx.restore();
}
