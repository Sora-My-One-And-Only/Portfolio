import { compactGraphics } from '../graphics';

const lite = typeof document === 'undefined' || compactGraphics();
/** 道すじの 1 点。3 つ目は筆圧（1 が太さいっぱい。書かなければ 1） */
export type Dot = readonly [x: number, y: number, press?: number];

export interface Stroke {
  path: readonly Dot[];
  /** いちばん太い所の幅 */
  wide: number;
  /** 角を丸めずに折る（題字の英字） */
  straight?: boolean;
  /** 0 は最後まで濡れたまま、1 は終わりで墨が切れる */
  dry?: number;
  /** どこから乾き始めるか（道のりの割合） */
  from?: number;
  tone?: number;
  seed?: number;
  /** 書き始めと書き終わり。1 枚の絵の中での順番（0〜1） */
  when?: readonly [number, number];
  /** 毛の数。書かなければ、太さから決める */
  hairs?: number;
  /** 墨の色の番号（Inked に渡す色の並び）。書かなければ 0 */
  dye?: number;
  /** 順番を残さず、この色で、じかに書く（遊びの絵のように、毎コマ描き直すとき） */
  paint?: string;
}

const cell = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** なめらかなむら（0〜1） */
export function grain(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (cell(i, j) * (1 - u) + cell(i + 1, j) * u) * (1 - v) + (cell(i, j + 1) * (1 - u) + cell(i + 1, j + 1) * u) * v;
}
export const rise = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/** 筆の通り道を、細かく刻んだもの。side は、その場所での、毛の並ぶ向き（長さ 1 が、幅の半分） */
interface Track { x: number[]; y: number[]; sx: number[]; sy: number[]; press: number[]; at: number[]; length: number }

function flowing({ path, wide }: Stroke): Track {
  const t: Track = { x: [], y: [], sx: [], sy: [], press: [], at: [], length: 0 };
  const get = (i: number) => path[Math.min(path.length - 1, Math.max(0, i))];
  const fine = lite ? Math.max(4, wide * 0.15) : Math.max(1.4, wide * 0.05);
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / fine));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      const mix = (j: 0 | 1 | 2) => { const [p, q, r, s] = [a[j] ?? 1, b[j] ?? 1, c[j] ?? 1, d[j] ?? 1]; return 0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u2 + (3 * q - p - 3 * r + s) * u3); };
      t.x.push(mix(0)); t.y.push(mix(1)); t.press.push(Math.max(0.02, mix(2)));
    }
  }
  t.x.forEach((_, i) => {
    const a = Math.max(0, i - 1), b = Math.min(t.x.length - 1, i + 1), dx = t.x[b] - t.x[a], dy = t.y[b] - t.y[a], l = Math.hypot(dx, dy) || 1;
    t.sx.push(-dy / l); t.sy.push(dx / l);
  });
  return t;
}

/** まっすぐな線を、角でぴたりと折る。両端は、題字と同じ向きの、斜めの切り口にする */
function folded({ path, wide }: Stroke): Track {
  const t: Track = { x: [], y: [], sx: [], sy: [], press: [], at: [], length: 0 };
  const way = path.slice(1).map(([x, y], i) => { const dx = x - path[i][0], dy = y - path[i][1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l] as const; });
  const cut = ([dx, dy]: readonly [number, number]) => {
    const [cx, cy] = Math.abs(dx) > Math.abs(dy) ? [0.34, -1] : [1, -0.26], along = cx * -dy + cy * dx;
    return [cx / along, cy / along];
  };
  const side = path.map((_, i) => {
    if (!i) return cut(way[0]);
    if (i === path.length - 1) return cut(way[i - 1]);
    const [ax, ay] = way[i - 1], [bx, by] = way[i], m = Math.max(0.36, 1 + ax * bx + ay * by);
    return [(-ay - by) / m, (ax + bx) / m];
  });
  way.forEach((_, i) => {
    const [a, b] = [path[i], path[i + 1]], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (lite ? Math.max(4, wide * 0.15) : Math.max(1.2, wide * 0.06))));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const u = k / n, mix = (p: number, q: number) => p + (q - p) * u;
      t.x.push(mix(a[0], b[0])); t.y.push(mix(a[1], b[1])); t.press.push(mix(a[2] ?? 1, b[2] ?? 1));
      t.sx.push(mix(side[i][0], side[i + 1][0])); t.sy.push(mix(side[i][1], side[i + 1][1]));
    }
  });
  return t;
}

/** 1 筆を何回に分けて描くか。書いていく動きの、細かさになる */
const PIECES = 72;

/**
 * 筆で 1 本の線を引く。毛の 1 本ずつが墨を持ち、先に切れた毛から、かすれていく。
 * 色には「いつ書いたか」（0〜255）を入れる。あとで Inked が、この順番で現す。先に書いた線が、いつも上に残る。
 */
export function brush(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const { wide, straight, dry = 0.7, from = 0.4, tone = 1, seed = 1, when = [0, 1] } = stroke;
  const t = straight ? folded(stroke) : flowing(stroke), n = t.x.length;
  t.x.forEach((x, i) => t.at.push(i ? t.at[i - 1] + Math.hypot(x - t.x[i - 1], t.y[i] - t.y[i - 1]) : 0));
  const length = t.at[n - 1] || 1, half = wide / 2;
  const hairs = lite ? Math.min(stroke.hairs ?? 12, Math.max(3, Math.ceil(wide / 7))) : stroke.hairs ?? Math.max(9, Math.min(240, Math.round(wide / 1.5)));
  const long = wide * 2.4 + 30, short = wide * 0.9 + 12;
  // 毛ごとに、並ぶ場所・持っている墨・着く所と離れる所が違う
  const hair = Array.from({ length: hairs }, (_, i) => {
    const r = cell(i, seed), edge = Math.abs((i + 0.5) / hairs * 2 - 1);
    return {
      u: ((i + 0.5 + (r - 0.5) * 0.9) / hairs) * 2 - 1,
      load: (cell(i, seed + 7) - 0.5) * 0.24 - Math.max(0, edge - 0.86) * 1.1 * Math.min(1, dry * 1.5),
      starts: cell(i, seed + 3) ** 2 * wide * (straight ? 0.05 : 0.16),
      ends: length - cell(i, seed + 5) ** 1.6 * wide * (straight ? 0.55 : 1.25) * dry,
    };
  });
  // 同じ毛では横座標が一定で、縦の区間も何度も続く。粒の補間の両端だけを取り直す。
  const column = (x: number) => {
    const left = Math.floor(x), f = x - left, u = f * f * (3 - 2 * f);
    const edge = (j: number) => cell(left, j) * (1 - u) + cell(left + 1, j) * u;
    let row = -2, a = 0, b = 0;
    return (y: number) => {
      const j = Math.floor(y), f = y - j, v = f * f * (3 - 2 * f);
      if (row !== j) { a = row + 1 === j ? b : edge(j); b = edge(j + 1); row = j; }
      return a * (1 - v) + b * v;
    };
  };
  const grainAt = hair.map(({ u }) => {
    const x = u * hairs * 0.5;
    return [column(x / 3.1 + seed * 13), column(x / 1.2 + seed * 31)];
  });
  const thirstAt = t.at.map((s, k) => dry * (rise(from, 1.06, s / length) * 0.92 + (1 - Math.min(1, t.press[k])) * 0.2));
  const wet = (i: number, k: number) => {
    const { load, starts, ends } = hair[i], s = t.at[k];
    if (s < starts || s > ends) return false;
    const thirst = thirstAt[k];
    if (thirst < 0.03 && load > -0.05) return true;
    return grainAt[i][0](s / long) * 0.62 + grainAt[i][1](s / short) * 0.38 + load > thirst;
  };
  ctx.save();
  if (!stroke.paint) ctx.globalCompositeOperation = 'destination-over';
  ctx.globalAlpha = tone;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  const size = Math.max(2, Math.ceil(n / PIECES));
  for (let a = 0; a < n - 1; a += size) {
    // となりと少し重ねて、継ぎ目を見せない（薄い墨では、重なりが縞に見えるので、重ねない）
    const b = Math.min(n - 1, a + size + (tone < 1 ? 0 : 1)), mid = (a + b) / 2;
    ctx.beginPath();
    for (let i = 0; i < hairs; i++) {
      let down = false;
      for (let k = a; k <= b; k++) {
        if (!wet(i, k)) { down = false; continue; }
        const o = hair[i].u * half * t.press[k], x = t.x[k] + t.sx[k] * o, y = t.y[k] + t.sy[k] * o;
        if (down) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        down = true;
      }
    }
    const time = Math.round((when[0] + (when[1] - when[0]) * mid / n) * 254);
    ctx.strokeStyle = stroke.paint ?? `rgb(${time},${(stroke.dye ?? 0) * 60},0)`;
    ctx.lineWidth = Math.max(0.7, wide / hairs * 2.1 * Math.min(1, 0.35 + 0.65 * t.press[Math.round(mid)]));
    ctx.stroke();
  }
  ctx.restore();
}

/** 墨・金・紙の色。CSS の --c-ink・--gh-gold・--c-bg と同じ */
export const INK = [21, 19, 15] as const, GOLD = [205, 146, 30] as const;

export interface InkMap {
  out: ImageData; order: Uint32Array; alpha: Uint8Array;
  starts: Uint32Array; left: Uint32Array; right: Uint32Array;
}

/** 書いた順番の付いた絵。to(0.5) で半分まで書いた所、to(1) で書き終わり。戻すこともできる。変わった点だけを塗るので、軽い */
export class Inked {
  private readonly out: ImageData;
  private readonly order: Uint32Array;
  private readonly alpha: Uint8Array;
  private readonly starts: Uint32Array;
  private readonly left: Uint32Array;
  private readonly right: Uint32Array;
  private refresh = true;
  private shown = 0;

  constructor(sheet: CanvasRenderingContext2D | InkMap, private readonly face: CanvasRenderingContext2D, dyes: readonly (readonly number[])[] = [INK]) {
    if ('order' in sheet) {
      this.out = sheet.out; this.order = sheet.order; this.alpha = sheet.alpha;
      this.starts = sheet.starts; this.left = sheet.left; this.right = sheet.right;
      return;
    }
    const { width, height } = sheet.canvas, from = sheet.getImageData(0, 0, width, height).data;
    this.out = face.createImageData(width, height);
    this.starts = new Uint32Array(257);
    this.left = new Uint32Array(256);
    this.right = new Uint32Array(256);
    const total = width * height, to = this.out.data;
    for (let i = 0; i < total; i++) if (from[i * 4 + 3]) this.starts[from[i * 4] + 1]++;
    for (let t = 0; t < 256; t++) this.starts[t + 1] += this.starts[t];
    this.left.fill(width);
    const next = this.starts.slice(), count = this.starts[256];
    this.order = new Uint32Array(count);
    this.alpha = new Uint8Array(count);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (!from[p + 3]) continue;
      const dye = dyes[Math.min(dyes.length - 1, Math.round(from[p + 1] / 60))];
      to[p] = dye[0]; to[p + 1] = dye[1]; to[p + 2] = dye[2];
      const time = from[p], x = i % width, k = next[time]++;
      this.left[time] = Math.min(this.left[time], x);
      this.right[time] = Math.max(this.right[time], x);
      this.order[k] = i;
      this.alpha[k] = from[p + 3];
    }
  }

  /** Worker が作った順番を、筆跡を走査し直さずに渡す。 */
  prepared(): InkMap {
    const { out, order, alpha, starts, left, right } = this;
    return { out, order, alpha, starts, left, right };
  }

  /** 色だけを替える。形も順番もそのまま使い回すので、書き直すより、ずっと軽い */
  tint(dye: readonly number[]) {
    this.refresh = true;
    const { data } = this.out;
    for (const i of this.order) { const p = i * 4; data[p] = dye[0]; data[p + 1] = dye[1]; data[p + 2] = dye[2]; }
  }

  to(share: number) {
    const goal = Math.round(Math.min(1, Math.max(0, share)) * 256), { out, order, alpha, starts } = this;
    if (goal === this.shown) return;
    const add = goal > this.shown;
    const lo = Math.min(goal, this.shown), hi = Math.max(goal, this.shown);
    this.shown = goal;
    const { width, height } = out;
    let left = width, right = 0, top = height, bottom = 0;
    // 同じ時刻の点は左上から順に並んでいる。初回と色替え以外は変化した範囲だけを転写する。
    for (let t = lo; t < hi; t++) {
      const a = starts[t], b = starts[t + 1];
      if (a === b) continue;
      left = Math.min(left, this.left[t]);
      right = Math.max(right, this.right[t]);
      top = Math.min(top, Math.floor(order[a] / width));
      bottom = Math.max(bottom, Math.floor(order[b - 1] / width));
      for (let k = a; k < b; k++) out.data[order[k] * 4 + 3] = add ? alpha[k] : 0;
    }
    if (this.refresh) { this.face.putImageData(out, 0, 0); this.refresh = false; }
    else if (left <= right) this.face.putImageData(out, 0, 0, left, top, right - left + 1, bottom - top + 1);
  }
}
