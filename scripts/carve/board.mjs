/**
 * 木彫りの道具箱。1 枚の板（Board）に、帯・かたまり・彫りこみを、下から順に重ねて彫る。
 * 長さは、すべて目もり（u）で書く。彫った高さから、面の向き・くぼみの暗さを求めて、絵に書き出す。
 * 光は当てない。ページの中のシェーダー（src/lib/scene/kratos-wall.ts）が、たいまつの光をその場で当てる
 */
import sharp from 'sharp';

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** なめらかなむら（-1〜1） */
export const noise = (x, y, seed = 0) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const h = (a, b) => { let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(seed + 7, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
  const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return mix(mix(h(i, j), h(i + 1, j), s), mix(h(i, j + 1), h(i + 1, j + 1), s), t);
};

// ---------------------------------------------------------------- 線

/** 通る点 [x, y, 幅] から、なめらかな線を作る。幅は省ける */
export function curve(points, { closed = false, gap = 0.06, wide = 1 } = {}) {
  const p = points.map(([x, y, w = wide]) => [x, y, w]), n = p.length, out = [];
  const at = i => (closed ? p[(i % n + n) % n] : i < 0 ? p[0].map((v, k) => (k === 2 ? v : 2 * v - p[1][k])) : i >= n ? p[n - 1].map((v, k) => (k === 2 ? v : 2 * v - p[n - 2][k])) : p[i]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const knot = (q, r) => Math.max(1e-4, Math.sqrt(Math.hypot(r[0] - q[0], r[1] - q[1])));
    const t1 = knot(a, b), t2 = t1 + knot(b, c), t3 = t2 + knot(c, d);
    const count = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 1.15 / gap));
    for (let k = 0; k < count; k++) {
      const t = t1 + (t2 - t1) * k / count;
      const mixed = [0, 1].map(m => {
        const l = (u, v, s, e) => (u * (e - t) + v * (t - s)) / (e - s);
        const A = l(a[m], b[m], 0, t1), B = l(b[m], c[m], t1, t2), C = l(c[m], d[m], t2, t3);
        return l(l(A, B, 0, t2), l(B, C, t1, t3), t1, t2);
      });
      const f = k / count;
      out.push([mixed[0], mixed[1], mix(b[2], c[2], f * f * (3 - 2 * f))]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return measured(out, closed);
}

/** まっすぐな線をつないだもの。角は、そのまま残す */
export const straight = (points, { closed = false, wide = 1 } = {}) => measured(points.map(([x, y, w = wide]) => [x, y, w]), closed);

/** 線の初めからの長さを付ける */
export function measured(points, closed = false) {
  let s = 0;
  const path = points.map((p, i) => { if (i) s += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]); return { x: p[0], y: p[1], w: p[2], s }; });
  path.closed = closed;
  path.long = s + (closed ? Math.hypot(points[0][0] - points.at(-1)[0], points[0][1] - points.at(-1)[1]) : 0);
  return path;
}
const again = (path, fn) => { const made = measured(path.map(fn), path.closed); return made; };
/** 動かす・回す（ラジアン）・大きさを変える・左右を返す */
export const move = (path, { x = 0, y = 0, turn = 0, size = 1, flip = 1 } = {}) => {
  const c = Math.cos(turn) * size, s = Math.sin(turn) * size;
  return again(path, p => [x + (p.x * flip) * c - p.y * s, y + (p.x * flip) * s + p.y * c, p.w * size]);
};
/** 線の横へずらす。plus は右手側（進む向きの右。y は下向き） */
export const beside = (path, far, wide) => again(path, (p, i, all) => {
  const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const d = typeof far === 'function' ? far(p.s, p.w) : far;
  return [p.x - (b.y - a.y) / l * d, p.y + (b.x - a.x) / l * d, typeof wide === 'function' ? wide(p.s, p.w) : wide ?? p.w];
});
/** 角を丸める。前後 far の間の点を、2 回ならす。両端は動かさない */
export function soft(path, far = 1.2) {
  let p = path.map(q => [q.x, q.y, q.w]);
  for (let pass = 0; pass < 2; pass++) p = p.map((q, i) => {
    const room = path.closed ? far : Math.min(far, path[i].s - path[0].s, path.at(-1).s - path[i].s);
    let n = 0, sum = [0, 0, 0];
    for (const way of [-1, 1]) for (let k = way < 0 ? 1 : 0; k < p.length; k++) {
      const j = i + way * k, at = path.closed ? (j % p.length + p.length) % p.length : j;
      if (at < 0 || at >= p.length || (way * k !== 0 && Math.abs(k * path.long / p.length) > room)) break;
      sum = sum.map((v, m) => v + p[at][m]); n++;
    }
    return n ? sum.map(v => v / n) : q;
  });
  return measured(p, path.closed);
}
export const slice = (path, from, to) => { const cut = path.filter(p => p.s >= from && p.s <= to); cut.closed = false; cut.long = path.long; return cut; };
export const widened = (path, fn) => again(path, p => [p.x, p.y, fn(p.s / path.long, p.w)]);
export const ring = (x, y, r, wide = 1, ry = r) => {
  const n = Math.max(24, Math.ceil(r * 90));
  return measured(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * ry, wide]; }), true);
};
/** 先が、きれいなうずを巻いて終わる線。hand は 1 で右回り。r はうずのはじめの半径、tip は先の細さ */
export function curled(points, r, turns = 1.1, hand = 1, { wide = 1, tip = 0.25, inner = 0.16, gap = 0.06 } = {}) {
  const path = points.length > 1 ? curve(points, { wide, gap }) : null, e = path.at(-1), d = path.at(-3), l = Math.hypot(e.x - d.x, e.y - d.y) || 1;
  const tx = (e.x - d.x) / l, ty = (e.y - d.y) / l, cx = e.x - ty * hand * r, cy = e.y + tx * hand * r, from = Math.atan2(e.y - cy, e.x - cx);
  const n = Math.ceil(turns * Math.PI * 2 * r / gap), more = [];
  for (let k = 1; k <= n; k++) {
    const t = k / n, a = from + hand * turns * Math.PI * 2 * t, q = r * mix(1, inner, t * t * (3 - 2 * t) * 0.55 + t * 0.45);
    more.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, e.w * mix(1, tip, t ** 1.4)]);
  }
  return measured([...path.map(p => [p.x, p.y, p.w]), ...more]);
}

// ---------------------------------------------------------------- 板

export const TUBE = t => Math.sqrt(Math.max(0, 1 - t * t));
/** 平たい帯。ふちだけ丸く落ちる */
export const FLAT = t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 7));
/** 北欧の彫り物らしい帯：平たい面の両わきに、細い溝が 1 本ずつ */
export const BAND = t => FLAT(t) - 0.34 * Math.exp(-(((Math.abs(t) - 0.56) / 0.085) ** 2));

export class Board {
  /** wide・high は u、unit は 1u の画素数。left・top は、板の左上の u */
  constructor(wide, high, unit, left = 0, top = 0) {
    Object.assign(this, { unit, left, top, w: Math.round(wide * unit), h: Math.round(high * unit) });
    const n = this.w * this.h;
    /** 高さ・赤い顔料・金箔・霜の光 */
    for (const name of ['z', 'red', 'gold', 'glow']) this[name] = new Float32Array(n);
    this.o = { h: 0, red: 0, gold: 0, glow: 0 };
  }

  /** 線のまわり reach までの画素について、いちばん近い所までの距離・線の上の位置・どちら側かを求める */
  trace(path, reach, caps = false) {
    const { unit, w, h } = this, X = this.left, Y = this.top;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of path) { const r = p.w / 2 + reach; x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r); }
    x0 = Math.max(0, Math.floor((x0 - X) * unit)); y0 = Math.max(0, Math.floor((y0 - Y) * unit));
    x1 = Math.min(w, Math.ceil((x1 - X) * unit) + 1); y1 = Math.min(h, Math.ceil((y1 - Y) * unit) + 1);
    const bw = x1 - x0, bh = y1 - y0;
    if (bw <= 0 || bh <= 0) return null;
    const n = bw * bh, near = new Float32Array(n).fill(1e9), along = new Float32Array(n), wide = new Float32Array(n), side = new Int8Array(n);
    const last = path.length - (path.closed ? 0 : 1);
    for (let k = 0; k < last; k++) {
      const a = path[k], b = path[(k + 1) % path.length], r = Math.max(a.w, b.w) / 2 + reach;
      const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12, l = Math.sqrt(l2);
      const u0 = Math.max(x0, Math.floor((Math.min(a.x, b.x) - r - X) * unit)), u1 = Math.min(x1, Math.ceil((Math.max(a.x, b.x) + r - X) * unit) + 1);
      const v0 = Math.max(y0, Math.floor((Math.min(a.y, b.y) - r - Y) * unit)), v1 = Math.min(y1, Math.ceil((Math.max(a.y, b.y) + r - Y) * unit) + 1);
      for (let v = v0; v < v1; v++) {
        const py = (v + 0.5) / unit + Y - a.y;
        let i = (v - y0) * bw + (u0 - x0);
        for (let u = u0; u < u1; u++, i++) {
          const px = (u + 0.5) / unit + X - a.x;
          let f = (px * dx + py * dy) / l2;
          f = f < 0 ? 0 : f > 1 ? 1 : f;
          const ex = px - dx * f, ey = py - dy * f, d = ex * ex + ey * ey;
          if (d < near[i]) { near[i] = d; along[i] = a.s + l * f; wide[i] = a.w + (b.w - a.w) * f; side[i] = dx * py - dy * px > 0 ? 1 : -1; }
        }
      }
    }
    // 端を丸めない線は、端より外の画素を、まっすぐに切り落とす
    if (!path.closed && !caps) for (const [tip, next] of [[path[0], path[1]], [path.at(-1), path.at(-2)]]) {
      const tx = next.x - tip.x, ty = next.y - tip.y;
      for (let v = 0, i = 0; v < bh; v++) for (let u = 0; u < bw; u++, i++) if (near[i] < 1e8 && Math.abs(along[i] - tip.s) < wide[i] * 0.3 && ((u + x0 + 0.5) / unit + X - tip.x) * tx + ((v + y0 + 0.5) / unit + Y - tip.y) * ty < 0) near[i] = 1e9;
    }
    return { x0, y0, bw, bh, near, along, wide, side };
  }

  /** 1 画素に、上から重ねる */
  lay(i, height, cover, o) {
    this.z[i] += (height - this.z[i]) * cover;
    this.red[i] += (o.red - this.red[i]) * cover;
    this.gold[i] += (o.gold - this.gold[i]) * cover;
    this.glow[i] += (o.glow - this.glow[i]) * cover;
  }

  /**
   * 帯。high は高さ、level は底の高さ、shape は断面（-1〜1 の横の位置から、0〜1 の高さ）、gap はまわりを彫り下げる幅。
   * skin(s, t, w, o, x, y) で、模様（o.h を足す）と色（o.red・o.gold・o.glow）を付ける。lift(s) は、交わる所の浮き沈み
   */
  ribbon(path, { high = 0.5, level = 0, shape = BAND, gap = 0.22, deep = 0, skin, lift, caps = false, red = 0, gold = 0, glow = 0 } = {}) {
    const got = this.trace(path, gap + 1 / this.unit, caps);
    if (!got) return this;
    const { x0, y0, bw, bh, near, along, wide, side } = got, { o, unit, w } = this;
    for (let v = 0, i = 0; v < bh; v++) for (let u = 0; u < bw; u++, i++) {
      if (near[i] > 1e8) continue;
      const half = wide[i] / 2, d = Math.sqrt(near[i]), edge = half - d, at = (v + y0) * w + u + x0;
      const base = level + (lift ? lift(along[i]) : 0);
      if (edge * unit > -0.5) {
        const t = clamp(side[i] * d / Math.max(half, 1e-4), -1, 1);
        o.h = 0; o.red = red; o.gold = gold; o.glow = glow;
        if (skin) skin(along[i], t, wide[i], o, (u + x0 + 0.5) / unit + this.left, (v + y0 + 0.5) / unit + this.top);
        this.lay(at, base + high * shape(t) + o.h, clamp(edge * unit + 0.5), o);
      } else if (-edge < gap) {
        // まわりは、帯の底まで彫り下げる。隣の高い所から、急に落ちて見える
        const floor = Math.min(this.z[at], base - deep);
        this.z[at] = mix(floor, this.z[at], step(0, 1, -edge / gap));
      }
    }
    return this;
  }

  /** 閉じた線の内がわ。ふちから puff までの間が、丸くふくらむ */
  solid(path, { high = 0.6, level = 0, puff = 1, gap = 0.22, deep = 0, shape = x => Math.sqrt(1 - (1 - x) * (1 - x)), skin, red = 0, gold = 0, glow = 0 } = {}) {
    path.closed = true;
    const thin = path.map(p => ({ ...p, w: 0 })); thin.closed = true;
    const got = this.trace(thin, Math.max(puff, gap) + 1 / this.unit);
    if (!got) return this;
    const { x0, y0, bw, bh, near } = got, { o, unit, w } = this;
    const cuts = [];
    for (let v = 0, i = 0; v < bh; v++) {
      const y = (v + y0 + 0.5) / unit + this.top;
      cuts.length = 0;
      for (let k = 0; k < path.length; k++) {
        const a = path[k], b = path[(k + 1) % path.length];
        if ((a.y <= y) !== (b.y <= y)) cuts.push(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x));
      }
      cuts.sort((a, b) => a - b);
      let c = 0;
      for (let u = 0; u < bw; u++, i++) {
        const x = (u + x0 + 0.5) / unit + this.left;
        while (c < cuts.length && cuts[c] < x) c++;
        const inside = c % 2 === 1, d = near[i] > 1e8 ? Infinity : Math.sqrt(near[i]), edge = inside ? d : -d, at = (v + y0) * w + u + x0;
        if (edge * unit > -0.5) {
          o.h = 0; o.red = red; o.gold = gold; o.glow = glow;
          if (skin) skin(x, y, edge, o);
          this.lay(at, level + high * shape(clamp(edge / puff)) + o.h, clamp(edge * unit + 0.5), o);
        } else if (-edge < gap) {
          this.z[at] = mix(Math.min(this.z[at], level - deep), this.z[at], step(0, 1, -edge / gap));
        }
      }
    }
    return this;
  }

  /** 彫りこみの線。いまの面から、deep だけ下げる */
  incise(path, { deep = 0.16, red = 0, gold = 0, glow = 0, caps = true, sharp: hard = 1 } = {}) {
    const got = this.trace(path, 1 / this.unit, caps);
    if (!got) return this;
    const { x0, y0, bw, bh, near, wide } = got, { unit, w } = this;
    for (let v = 0, i = 0; v < bh; v++) for (let u = 0; u < bw; u++, i++) {
      if (near[i] > 1e8) continue;
      const half = wide[i] / 2, d = Math.sqrt(near[i]), cover = clamp((half - d) * unit + 0.5);
      if (cover <= 0) continue;
      const at = (v + y0) * w + u + x0, t = clamp(d / Math.max(half, 1e-4));
      this.z[at] -= deep * (1 - t ** (1 + hard)) * cover;
      if (red) this.red[at] = Math.max(this.red[at], red * cover);
      if (gold) this.gold[at] = Math.max(this.gold[at], gold * cover);
      if (glow) this.glow[at] = Math.max(this.glow[at], glow * cover);
    }
    return this;
  }

  /** 全部の画素に、同じ手を加える */
  each(fn) {
    const { w, h, unit, left, top } = this;
    for (let v = 0, i = 0; v < h; v++) for (let u = 0; u < w; u++, i++) fn(this, i, (u + 0.5) / unit + left, (v + 0.5) / unit + top);
    return this;
  }
}

/**
 * 組みひも。何本もの線（自分自身と交わる線も）が、交わるたびに、上・下・上・下と入れ替わる。
 * 1 本ずつ描いてから、上を通る所だけを描き直す
 */
export function weave(board, paths, options = {}, first = 1) {
  const reach = path => { const rough = path.filter((_, i) => i % 5 === 0); if (!path.closed && rough.at(-1) !== path.at(-1)) rough.push(path.at(-1)); if (path.closed) rough.push({ ...path[0], s: path.long }); return rough; };
  const rough = paths.map(reach), meets = [];
  for (let a = 0; a < paths.length; a++) for (let b = a; b < paths.length; b++) for (let i = 0; i < rough[a].length - 1; i++) for (let j = a === b ? i + 2 : 0; j < rough[b].length - 1; j++) {
    const p = rough[a][i], q = rough[a][i + 1], r = rough[b][j], s = rough[b][j + 1];
    if (Math.abs(p.x - r.x) > 1 || Math.abs(p.y - r.y) > 1) continue;
    const ax = q.x - p.x, ay = q.y - p.y, bx = s.x - r.x, by = s.y - r.y, cross = ax * by - ay * bx;
    if (Math.abs(cross) < 1e-9) continue;
    const f = ((r.x - p.x) * by - (r.y - p.y) * bx) / cross, g = ((r.x - p.x) * ay - (r.y - p.y) * ax) / cross;
    if (f < 0 || f >= 1 || g < 0 || g >= 1) continue;
    meets.push({ a, b, s: mix(p.s, q.s, f), r: mix(r.s, s.s, g), sin: Math.max(0.35, Math.abs(cross) / Math.hypot(ax, ay) / Math.hypot(bx, by)), wide: Math.max(p.w, r.w), over: 0 });
  }
  const visits = paths.map((_, k) => meets.flatMap(m => [...(m.a === k ? [{ m, s: m.s, as: 1 }] : []), ...(m.b === k ? [{ m, s: m.r, as: -1 }] : [])]).sort((x, y) => x.s - y.s));
  for (const list of visits) {
    let next = first;
    for (const { m, as } of list) { if (!m.over) m.over = next * as; next = -m.over * as; }
  }
  const high = options.high ?? 0.5;
  const lifts = visits.map(list => s => list.reduce((sum, { m, s: at, as }) => { const d = (s - at) / (m.wide * 0.9); return sum + (d * d > 6 ? 0 : (m.over * as > 0 ? 0.16 : -0.42) * high * Math.exp(-d * d)); }, 0));
  paths.forEach((path, k) => board.ribbon(path, { ...options, lift: lifts[k] }));
  for (const m of meets) {
    const mine = m.over > 0, k = mine ? m.a : m.b, at = mine ? m.s : m.r, far = (m.wide / 2 + 0.3) / m.sin + 0.15;
    const path = paths[k];
    let part = slice(path, at - far, at + far);
    // 輪のつなぎ目をまたぐときは、2 つに分けて描く
    if (part.length > 2) board.ribbon(part, { ...options, lift: lifts[k] });
    if (path.closed && (at - far < 0 || at + far > path.long)) {
      part = at - far < 0 ? slice(path, path.long + at - far, path.long) : slice(path, 0, at + far - path.long);
      if (part.length > 2) board.ribbon(part, { ...options, lift: lifts[k] });
    }
  }
  return meets;
}

/** ぼかし（箱を 3 回重ねて、なめらかな山に近づける）。r は画素 */
export function blur(source, w, h, r) {
  let a = Float32Array.from(source), b = new Float32Array(a.length);
  r = Math.max(1, Math.round(r));
  const k = 1 / (2 * r + 1);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = a[row] * r;
      for (let x = 0; x < r; x++) sum += a[row + Math.min(w - 1, x)];
      for (let x = 0; x < w; x++) { sum += a[row + Math.min(w - 1, x + r)]; b[row + x] = sum * k; sum -= a[row + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let sum = b[x] * r;
      for (let y = 0; y < r; y++) sum += b[Math.min(h - 1, y) * w + x];
      for (let y = 0; y < h; y++) { sum += b[Math.min(h - 1, y + r) * w + x]; a[y * w + x] = sum * k; sum -= b[Math.max(0, y - r) * w + x]; }
    }
  }
  return a;
}

/** 彫り終わった板を、面の向き（横・縦）と高さの絵・くぼみの暗さと色の絵にする。高さは LOW〜TOP を 0〜1 に */
export const LOW = -0.8, TOP = 3.6;
export function read(board) {
  const { z, w, h, unit, red, gold, glow } = board, n = w * h;
  const shade = new Float32Array(n).fill(1);
  for (const [far, much] of [[0.10, 1.5], [0.32, 1.15], [1.1, 0.85]]) {
    const soft = blur(z, w, h, far * unit);
    for (let i = 0; i < n; i++) shade[i] *= 1 / (1 + Math.max(0, soft[i] - z[i]) / far * much);
  }
  const form = new Uint8Array(n * 3), coat = new Uint8Array(n * 3);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const l = z[x ? i - 1 : i], r = z[x < w - 1 ? i + 1 : i], u = z[y ? i - w : i], d = z[y < h - 1 ? i + w : i];
    let nx = (l - r) * unit / 2, ny = (d - u) * unit / 2;
    const k = 1 / Math.sqrt(1 + nx * nx + ny * ny);
    form[i * 3] = Math.round((nx * k * 0.5 + 0.5) * 255); form[i * 3 + 1] = Math.round((ny * k * 0.5 + 0.5) * 255);
    form[i * 3 + 2] = Math.round(clamp((z[i] - LOW) / (TOP - LOW)) * 255);
    // 色は 2 つの数で表す：金箔は (1, 0)、霜の光は (0, 1)、赤は (1, 1)
    coat[i * 3] = Math.round(clamp(shade[i]) * 255);
    coat[i * 3 + 1] = Math.round(clamp(gold[i] + red[i]) * 255); coat[i * 3 + 2] = Math.round(clamp(glow[i] + red[i]) * 255);
  }
  return { w, h, form, coat };
}

/** 仕上がりを見るための、仮の明かりを当てた絵 */
export async function look(board, file, { torch = [50, 28], wide = 1600, wood = [0.30, 0.25, 0.21], glow = 1, size = 34, cold = 1, grain, quality = 88 } = {}) {
  const { w, h, form, coat } = read(board), out = new Uint8Array(w * h * 3), { unit, left, top } = board;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    // 板の木目（あれば）を、彫った面に重ねる
    const [gx, gy, tone] = grain ? grain(x / unit + left, y / unit + top) : [0, 0, 0.88 + 0.16 * noise(x / unit * 5, y / unit * 0.35, 3) + 0.06 * noise(x / unit * 17, y / unit * 0.9, 5)];
    const nx = clamp(form[i * 3] / 127.5 - 1 + gx, -0.98, 0.98), ny = clamp(form[i * 3 + 1] / 127.5 - 1 + gy, -0.98, 0.98), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), ao = coat[i * 3] / 255, a = coat[i * 3 + 1] / 255, b = coat[i * 3 + 2] / 255;
    const red = Math.min(a, b), gold = a - red, lit = b - red;
    const lx = torch[0] - (x / unit + left), ly = -(torch[1] - (y / unit + top)), lz = 7, l = Math.hypot(lx, ly, lz);
    const near = Math.max(0, (nx * lx + ny * ly + nz * lz) / l), fall = 1 / (1 + (l / size * 2) ** 2);
    const sky = cold * Math.max(0, nx * -0.52 + ny * 0.62 + nz * 0.42), hz = lz / l + 1, hl = Math.hypot(lx / l, ly / l, hz), shine = Math.max(0, (nx * lx / l + ny * ly / l + nz * hz) / hl) ** 26;
    for (let c = 0; c < 3; c++) {
      let base = wood[c] * tone;
      base = mix(base, [0.36, 0.060, 0.035][c], red * 0.92); base = mix(base, [0.62, 0.38, 0.105][c], gold * 0.92); base = mix(base, [0.20, 0.30, 0.36][c], lit * 0.8);
      let v = base * ao * ([0.12, 0.17, 0.24][c] + sky * [0.34, 0.46, 0.60][c] + near * fall * [4.6, 2.5, 1.05][c]);
      v += gold * ao * shine * fall * [2.6, 1.6, 0.6][c] + lit * glow * [0.10, 0.42, 0.62][c];
      out[i * 3 + c] = Math.round(clamp((v * (1 + v * 0.12) / (1 + v)) ** 0.4545) * 255);
    }
  }
  await sharp(out, { raw: { width: w, height: h, channels: 3 } }).resize({ width: Math.min(w, wide) }).toFormat(file.endsWith('.webp') ? 'webp' : 'jpeg', { quality }).toFile(file);
}
