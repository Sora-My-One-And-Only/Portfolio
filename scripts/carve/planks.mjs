/**
 * 板壁の板。丸太の年輪と節（ふし）を立体のまま計算し、それを割って、手斧で削った面に出てくる木目を求める。
 * だから木目は、削り跡のへこみや節のまわりで、ほんとうに曲がる。板の幅は 3 組あり、1 組に、違う板を 3 枚ずつ作る。
 * 並べ方（どの板を、どちら向きに、どこへ置くか）は、ページの側（src/lib/scene/kratos-planks.ts）が決める。
 * 長さは、彫り物と同じ目もり（u）。y は下向き。
 *   node scripts/carve/planks.mjs   src/assets/textures/kratos/ に、planks.avif と planks.json を書き出す
 */
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { blur, clamp, mix, noise, step } from './board.mjs';

/** 板の長さ（裏の横木 3 本ぶん）と、幅の組 */
export const LONG = 72, WIDTHS = [5.4, 7.6, 10.0], KINDS = 3;
/** 1u の画素数と、板と板の間に空けておく画素（縮めたときに、隣の板がにじまないように） */
export const FINE = 26, SPARE = 8;
/** 手斧の跡の深さ。平らに仕上げた板・ふつうの板・荒く削ったままの板が、混ざっている */
const HEWN = [0.30, 0.95, 0.62];
/** 絵の中の、板ごとの左の端と幅（画素） */
export const CUTS = WIDTHS.flatMap(wide => Array(KINDS).fill(Math.round(wide * FINE))).reduce((all, w) => [...all, [(all.at(-1)?.[0] ?? -SPARE) + (all.at(-1)?.[1] ?? 0) + SPARE * 2, w]], []);
export const SHEET_WIDE = Math.ceil((CUTS.at(-1)[0] + CUTS.at(-1)[1] + SPARE) / 8) * 8, SHEET_HIGH = LONG * FINE;

/** 種から、いつも同じ順に出る、0〜1 の数 */
const dice = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const softMin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };

/** 年輪 1 本の幅（u）の平均 */
const RING = 0.40;

/** 手斧の跡。すくった跡が、木目に沿った列になって重なる。となりとの境は、角の立った峰になる */
function hewn(wide, roll) {
  const lanes = [], pitch = 2.0 + roll() * 0.7, count = Math.ceil(wide / pitch) + 2;
  for (let l = 0; l < count; l++) {
    const strokes = [];
    for (let y = -4 - roll() * 3; y < LONG + 5; y += 3.1 + roll() * 2.3) strokes.push({ x: (l - 0.5) * pitch - wide / 2 + (roll() - 0.5) * 0.7, y, deep: roll() * 0.05, lean: (roll() - 0.5) * 0.35, long: 3.2 + roll() * 1.8 });
    lanes.push(strokes);
  }
  return (x, y) => {
    let low = 9;
    const near = Math.floor((x + wide / 2) / pitch + 0.5);
    for (let l = Math.max(0, near - 1); l <= Math.min(count - 1, near + 1); l++) for (const s of lanes[l]) {
      const dy = y - s.y;
      if (dy < -5 || dy > 5) continue;
      // 刃の入った側は急で、抜けた側はゆるい
      const u = (x - s.x - s.lean * dy) / pitch, v = dy / s.long;
      low = softMin(low, 0.40 * u * u + (v < 0 ? 0.62 : 0.24) * v * v - s.deep, 0.016);
    }
    return low;
  };
}

/** 1 枚の板。高さと明るさ（1 がふつう）を返す */
function plank(wide, seed, w, rough) {
  const h = SHEET_HIGH, n = w * h, z = new Float32Array(n), tone = new Float32Array(n), roll = dice(seed), at = (from, to) => from + (to - from) * roll();
  // 丸太の芯。面のすぐ下にあれば山形の木目に、横へ離れていれば、まっすぐな木目になる
  const flat = roll() < 0.62, pithX = flat ? at(-0.24, 0.24) * wide : at(0.7, 1.2) * wide * (roll() < 0.5 ? -1 : 1), pithZ = flat ? at(1.6, 3.8) : at(0.8, 2.4), taper = at(0.012, 0.034) * (roll() < 0.5 ? -1 : 1);
  // 節。枝は、芯から外へ伸びていた
  const many = 1 + Math.floor(roll() * 3.4), knots = Array.from({ length: many }, (_, i) => ({ x: at(-0.33, 0.33) * wide, y: LONG * (i + at(0.18, 0.82)) / many, r: at(0.45, 1.05) * Math.min(1, wide / 7), dead: roll() < 0.4, rays: Array.from({ length: 1 + Math.floor(roll() * 2.6) }, () => ({ a: roll() * Math.PI * 2, long: at(0.45, 0.95), w: at(0.022, 0.045) })) }));
  const cut = hewn(wide, roll), cup = at(-0.10, 0.22), worn = at(-0.25, 0.25), lines = seed * 17;
  // 割れ。木目に沿って細く長く。板の端からは、必ず何本か入る
  const cracks = Array.from({ length: 1 + Math.floor(roll() * 3) }, () => { const long = at(6, 22), from = at(2, LONG - long - 2); return { x: at(-0.36, 0.36) * wide, from, to: from + long, w: at(0.040, 0.085), seed: roll() * 99 }; });
  for (const end of [0, 1]) for (let i = 0, count = 1 + Math.floor(roll() * 2.6); i < count; i++) { const long = at(1.6, 7); cracks.push({ x: at(-0.42, 0.42) * wide, from: end ? LONG - long : -long, to: end ? LONG + long : long, w: at(0.045, 0.105), seed: roll() * 99 }); }

  // 節をよけて流れる木目。節の近くほど、横へ押しやられる
  const flow = (x, y) => {
    let q = x;
    for (const k of knots) { const dx = x - k.x, dy = (y - k.y) / (k.r * 3.3), g = dx / (k.r * 2.3); q -= dx * 0.76 * Math.exp(-g * g - dy * dy); }
    return q;
  };
  /** 年輪の数（芯から何本目か）。deep は、面の高さ */
  const age = (x, y, deep) => {
    const q = flow(x, y) - pithX - 0.45 * noise(y / 19, 3.1, lines), d = pithZ + deep + taper * (y - LONG / 2) + 0.40 * noise(y / 15, 7.7, lines);
    const r = Math.sqrt(q * q + d * d) * (1 + 0.035 * noise(x / 3.1, y / 13, lines + 1)) + 0.05 * noise(x / 1.1, y / 5.5, lines + 2);
    let t = r / RING;
    // 年によって、よく育った年と、そうでない年がある
    t += 0.70 * noise(t * 0.31, 0.5, lines + 3) + 0.22 * noise(t * 1.13, 4.5, lines + 3);
    let dark = 0;
    for (const k of knots) {
      const dx = x - k.x, dy = (y - k.y) * 0.74, far = Math.sqrt(dx * dx + dy * dy) * (1 + 0.10 * noise(x * 1.3, y * 1.1, lines + 4));
      if (far > k.r * 4) continue;
      k.fine ??= 0.10 + 0.12 * k.r;
      k.t0 ??= Math.hypot(k.x - pithX, pithZ + taper * (k.y - LONG / 2)) / RING - k.r / k.fine;
      t = softMin(t, k.t0 + far / k.fine, 1.7);
      dark = Math.max(dark, step(k.r * 1.15, k.r * 0.80, far) * (0.62 + 0.38 * Math.max(Math.exp(-(((far / k.r - 0.95) / 0.16) ** 2)), step(0.55, 0.0, far / k.r))));
    }
    return [t, dark];
  };

  const S = 1 / FINE, edge = new Float32Array(n);
  for (let j = 0, i = 0; j < h; j++) {
    const y = (j + 0.5) * S;
    // 縁は、まっすぐではない。ところどころ欠けている
    const side = s => { const chip = step(0.55, 0.92, noise(y / 2.3, s * 5.7, lines + 8)); return 0.085 + 0.075 * noise(y / 8, s * 9.3, lines + 5) + 0.020 * noise(y / 1.9, s * 3.3, lines + 6) + 0.17 * chip * (0.6 + 0.4 * noise(y * 1.7, s, lines + 7)); };
    const [left, right] = [side(1), side(2)], tilt = seed % 2 ? 0.012 : -0.010;
    for (let c = 0; c < w; c++, i++) {
      const x = (c + 0.5) * wide / w - wide / 2;
      const top = 0.10 + 0.05 * noise(x / 1.7, 1.5, lines + 9) + tilt * x, foot = 0.10 + 0.05 * noise(x / 1.9, 2.5, lines + 9) - tilt * x;
      const across = Math.min(x + wide / 2 - left, wide / 2 - right - x), along = Math.min(y - top, LONG - foot - y), d = Math.min(across, along);
      edge[i] = d;
      if (d <= 0) { z[i] = -1.1; tone[i] = 0; continue; }
      const m = 2 * x / wide, old = clamp(0.62 + worn + 0.75 * noise(x / 3.6, y / 12, lines + 10)), marks = cut(x, y) * rough * mix(0.30, 1, old);
      let high = marks + cup * m * m + 0.06 * noise(x / 4.2, y / 16, lines + 11);
      const [t, knot] = age(x, y, high), f = t - Math.floor(t);
      // 年輪の、夏に育った固い所は、濃くて、やせずに残る
      const late = step(0.08, 0.90, f) ** 1.4 * (1 - step(0.93, 1.0, f)) * (0.78 + 0.34 * noise(x / 1.6, y / 8, lines + 15)), fibre = 0.6 * noise(x * 11, y / 5.5, lines + 13) + 0.4 * noise(x * 5, y / 9, lines + 16);
      high += 0.038 * late * mix(1, 0.4, old) + 0.06 * knot + 0.006 * fibre;
      // 雨の伝った跡が、縦に長く残っている
      let light = 1.05 - 0.22 * late + 0.17 * noise(x / 2.6, y / 23, lines + 12) + 0.09 * noise(x / 0.7, y / 17, lines + 17) + 0.055 * fibre;
      light *= 1 - 0.46 * knot;
      // 角は、すれて丸い
      const round = 0.34;
      if (d < round) { const q = 1 - d / round; high -= round * 0.9 * (1 - Math.sqrt(Math.max(0, 1 - q * q))); }
      light *= 1 - 0.30 * Math.exp(-d / 0.38);
      z[i] = high; tone[i] = light;
    }
  }
  const spot = (x, y) => [Math.round((x + wide / 2) / wide * w - 0.5), Math.round(y / S - 0.5)];
  // 割れは、木目の流れをたどる
  for (const k of cracks) for (let j = Math.max(0, Math.floor(k.from * FINE)); j < Math.min(h, k.to * FINE); j++) {
    const y = (j + 0.5) * S, s = clamp((y - k.from) / (k.to - k.from)), half = k.w * Math.sin(Math.PI * s) ** 0.8 * (0.66 + 0.34 * noise(y / 1.1, k.seed, 21)) + 0.004, open = clamp(0.62 + 0.62 * noise(y / 3.1, k.seed, 24), 0.12, 1);
    // ところどころで、となりの木目へ乗り移る
    let x = k.x + 0.32 * noise(y / 7, k.seed, 22) + 0.07 * noise(y / 1.6, k.seed, 23) + 0.16 * step(-0.12, 0.12, noise(y / 4.3, k.seed, 25));
    for (const q of knots) { const dy = (y - q.y) / (q.r * 3.0), dx = x - q.x || 0.01; x += Math.sign(dx) * Math.max(0, q.r * 1.5 - Math.abs(dx)) * Math.exp(-dy * dy); }
    const [c0] = spot(x - half * 2.4, y), [c1] = spot(x + half * 2.4, y);
    for (let c = Math.max(0, c0); c <= Math.min(w - 1, c1); c++) {
      const i = j * w + c, d = Math.abs((c + 0.5) * wide / w - wide / 2 - x) / half;
      if (edge[i] <= 0) continue;
      const gap = step(1.35, 0.40, d) * open;
      z[i] -= 0.30 * gap + 0.05 * open * step(2.4, 1.0, d);
      tone[i] *= mix(1, 0.26, gap);
    }
  }
  // 死に節は、まわりにすき間ができ、放射に割れる
  for (const k of knots) {
    const [c0, j0] = spot(k.x - k.r * 1.5, k.y - k.r * 2), [c1, j1] = spot(k.x + k.r * 1.5, k.y + k.r * 2);
    for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++) for (let c = Math.max(0, c0); c <= Math.min(w - 1, c1); c++) {
      const i = j * w + c, dx = (c + 0.5) * wide / w - wide / 2 - k.x, dy = ((j + 0.5) * S - k.y) * 0.74, far = Math.hypot(dx, dy) * (1 + 0.10 * noise((dx + k.x) * 1.3, (dy / 0.74 + k.y) * 1.1, lines + 4)), a = Math.atan2(dy, dx);
      if (edge[i] <= 0) continue;
      const seam = k.dead ? Math.exp(-(((far - k.r) / 0.055) ** 2)) * step(-0.5, 0.5, noise(a * 1.4 + 3, k.y, lines + 14)) : 0;
      let star = 0;
      for (const ray of k.rays) { const u = dx * Math.cos(ray.a) + dy * Math.sin(ray.a), v = dy * Math.cos(ray.a) - dx * Math.sin(ray.a) + 0.035 * noise(u * 5, ray.a * 9, 26), s = u / (k.r * ray.long); if (s > -0.25 && s < 1) star = Math.max(star, step(1.4, 0.4, Math.abs(v) / (ray.w * (1 - Math.max(0, s)) + 0.004))); }
      const open = Math.max(seam, star * 0.85);
      z[i] -= 0.20 * open; tone[i] *= mix(1, 0.30, open);
    }
  }
  return { z, tone, edge };
}

/** 板を全部、1 枚の絵に。面の向き（横・縦）と、明るさ（0.5 がふつう。0 は、板のすき間） */
export function planks() {
  const W = SHEET_WIDE, H = SHEET_HIGH, form = new Uint8Array(W * H * 3);
  for (let i = 0; i < W * H; i++) { form[i * 3] = form[i * 3 + 1] = 128; }
  CUTS.forEach(([left, w], k) => {
    const wide = WIDTHS[Math.floor(k / KINDS)], { z, tone, edge } = plank(wide, 101 + k * 37, w, HEWN[k % KINDS]), n = w * H, shade = new Float32Array(n).fill(1);
    for (const [far, much] of [[0.09, 1.1], [0.30, 0.9], [0.9, 0.7]]) { const soft = blur(z, w, H, far * FINE); for (let i = 0; i < n; i++) shade[i] *= 1 / (1 + Math.max(0, soft[i] - z[i]) / far * much); }
    // 角の立った峰は、さわられて、白っぽくすれている
    const wide_ = blur(z, w, H, 0.35 * FINE);
    let sum = 0, count = 0;
    for (let i = 0; i < n; i++) if (edge[i] > 0.4) { sum += tone[i] * shade[i]; count++; }
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < w; x++, i++) {
      const l = z[x ? i - 1 : i], r = z[x < w - 1 ? i + 1 : i], u = z[y ? i - w : i], d = z[y < H - 1 ? i + w : i];
      let nx = (l - r) * FINE / 2, ny = (d - u) * FINE / 2;
      const q = 1 / Math.sqrt(1 + nx * nx + ny * ny), to = (y * W + left + x) * 3, rub = edge[i] > 0 ? clamp((z[i] - wide_[i]) * 2.6, 0, 0.16) : 0;
      form[to] = Math.round((nx * q * 0.5 + 0.5) * 255); form[to + 1] = Math.round((ny * q * 0.5 + 0.5) * 255);
      form[to + 2] = Math.round(clamp((tone[i] * shade[i] / (sum / count) + rub * (edge[i] > 0 ? 1 : 0)) * 0.5, 0, 0.93) * 255);
    }
  });
  return { w: W, h: H, form };
}

/** 扉の絵と、彫り物を仮の明かりで見るときに使う壁。横は 0〜100 で、真ん中（扉の合わせ目）に継ぎ目が来る。場所から、面の傾きと明るさを返す */
export function boarded() {
  const { w, form } = planks(), order = [7, 4, 6, 1, 5, 8], posts = [];
  for (const side of [0, 1]) {
    const mine = order.map(k => (side ? (k + 1) % KINDS + Math.floor(k / KINDS) * KINDS : k)), all = mine.reduce((sum, k) => sum + WIDTHS[Math.floor(k / KINDS)], 0);
    let x = side * 50;
    for (const k of side ? mine.reverse() : mine) { const wide = WIDTHS[Math.floor(k / KINDS)] * 50 / all; posts.push({ x, wide, k, up: (k * 7) % 4 < 2 }); x += wide; }
  }
  return (x, y) => {
    const post = posts.findLast(p => x >= p.x) ?? posts[0], t = clamp((x - post.x) / post.wide, 0, 0.9999), [left, wide] = CUTS[post.k];
    // 扉には、上から下まで 1 枚の板を使う
    const v = clamp((post.up ? y : 56.25 - y) + 7.5, 0, LONG - 0.1), i = (Math.floor(v * FINE) * w + left + Math.floor(t * wide)) * 3;
    return [(form[i] / 127.5 - 1) * 0.8, (form[i + 1] / 127.5 - 1) * 0.8 * (post.up ? 1 : -1), 0.26 + 0.74 * form[i + 2] / 127.5 * (0.86 + 0.07 * (post.k % 5))];
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { w, h, form } = planks(), OUT = 'src/assets/textures/kratos';
  const { size } = await sharp(form, { raw: { width: w, height: h, channels: 3 } }).avif({ quality: 52, chromaSubsampling: '4:4:4', effort: 6 }).toFile(`${OUT}/planks.avif`);
  await writeFile(`${OUT}/planks.json`, `{ "wide": ${w}, "fine": ${FINE}, "long": ${LONG}, "widths": ${JSON.stringify(WIDTHS)}, "cuts": ${JSON.stringify(CUTS)} }\n`);
  console.log('planks', w, h, Math.round(size / 1024), 'KB');
}
