import { grain, rise } from './ink';

/** 1 字を描く、升の大きさ（px）。大きく見せるときは、これを広げる */
export const CELL = 232;
const FACE = 0.84;

/** 縦横に 2 回ならす */
function soften(src: Float32Array, n: number, r: number) {
  const tmp = new Float32Array(src.length), span = r * 2 + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < n; y++) { let sum = 0; const row = y * n; for (let x = -r; x < n; x++) { if (x + r < n) sum += src[row + x + r]; if (x - r - 1 >= 0) sum -= src[row + x - r - 1]; if (x >= 0) tmp[row + x] = sum / span; } }
    for (let x = 0; x < n; x++) { let sum = 0; for (let y = -r; y < n; y++) { if (y + r < n) sum += tmp[(y + r) * n + x]; if (y - r - 1 >= 0) sum -= tmp[(y - r - 1) * n + x]; if (y >= 0) src[y * n + x] = sum / span; } }
  }
  return src;
}

/**
 * 書体の 1 字を、筆で書いた跡にする。字の画がどちらへ走っているかを調べ、その向きに沿って毛の筋を引き、墨の切れた所をかすれさせる。
 * 返すのは、色に「いつ書いたか」、濃さに墨の量を入れた絵（ink.ts の Inked が、この順番で現す）。
 */
export function strokeOut(char: string, font: string, { dry = 0.55, seed = 1, when = [0, 1], upright = true }: { dry?: number; seed?: number; when?: readonly [number, number]; upright?: boolean } = {}) {
  const n = CELL, canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `${Math.round(n * FACE)}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(n / 2, n / 2);
  // 縦書きの長音は、横の字を立てて使う
  if (!upright && /[ー〜～–—-]/.test(char)) { ctx.rotate(Math.PI / 2); ctx.scale(1, -1); }
  // 中黒と句読点のほかは、字面の真ん中を、升の真ん中に合わせる
  const m = ctx.measureText(char), lift = /[・·、。]/.test(char) ? 0 : (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(char, 0, lift);
  // 仮名は線が細く、漢字と並べると弱く見えるので、少し太らせる
  if (/[\u3040-\u30ff]/.test(char)) { ctx.lineWidth = n * 0.034; ctx.lineJoin = 'round'; ctx.strokeText(char, 0, lift); }
  const data = ctx.getImageData(0, 0, n, n), px = data.data, shape = new Float32Array(n * n);
  for (let i = 0; i < shape.length; i++) shape[i] = px[i * 4 + 3] / 255;
  // body は縁のにじみ、belly は画の腹（真ん中ほど 1 に近い）
  const body = soften(shape.slice(), n, 2), belly = soften(shape.slice(), n, 5);

  // 縁の傾きを集めて、画の走る向きを出す
  const xx = new Float32Array(n * n), xy = new Float32Array(n * n), yy = new Float32Array(n * n);
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = y * n + x, gx = body[i + 1] - body[i - 1], gy = body[i + n] - body[i - n];
    xx[i] = gx * gx; xy[i] = gx * gy; yy[i] = gy * gy;
  }
  [xx, xy, yy].forEach(field => soften(field, n, 7));

  // 毛の筋：細かなむらを、その向きに沿って引きのばす。向きは、先に全部出しておく（1 歩ごとに計算すると、1 字に 0.1 秒かかる）
  const dust = new Float32Array(n * n), wx = new Float32Array(n * n), wy = new Float32Array(n * n), hair = new Float32Array(n * n);
  let state = seed * 7919 + 1;
  for (let i = 0; i < dust.length; i++) {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    dust[i] = state / 0x7fffffff;
    if (shape[i] < 0.02) continue;
    const a = 0.5 * Math.atan2(2 * xy[i], xx[i] - yy[i]) + Math.PI / 2;
    wx[i] = Math.cos(a); wy[i] = Math.sin(a);
  }
  soften(dust, n, 1);
  let sum = 0, square = 0, count = 0;
  for (let i = 0; i < hair.length; i++) {
    if (body[i] < 0.02) continue;
    let total = dust[i], steps = 1;
    for (let sign = 1; sign > -2; sign -= 2) {
      let cx = i % n, cy = Math.floor(i / n), dx = wx[i] * sign, dy = wy[i] * sign;
      for (let k = 0; k < 13; k++) {
        cx += dx * 2.3; cy += dy * 2.3;
        const xi = Math.round(cx), yi = Math.round(cy);
        if (xi < 1 || yi < 1 || xi >= n - 1 || yi >= n - 1) break;
        const j = yi * n + xi;
        if (shape[j] < 0.3) break;
        total += dust[j]; steps++;
        const same = wx[j] * dx + wy[j] * dy < 0 ? -1 : 1;
        dx = wx[j] * same; dy = wy[j] * same;
      }
    }
    const v = (total / steps - 0.5) * Math.sqrt(steps);
    hair[i] = v; sum += v; square += v * v; count++;
  }
  const mean = sum / (count || 1), spread = Math.sqrt(square / (count || 1) - mean * mean) || 1;

  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, p = i * 4;
    if (body[i] < 0.02) { px[p + 3] = 0; continue; }
    const strand = Math.min(1, Math.max(0, 0.5 + (hair[i] - mean) / spread * 0.21));
    // 字の右下へ行くほど、墨が切れていく。ところどころに、早く乾く所がある。墨は、画の縁から切れて、腹に残る（逆だと、縁だけの抜け殻に見える）
    const across = (x * 0.42 + y * 0.58) / n, thirst = dry * (rise(0.3, 1.0, across + (grain(x / 34 + seed * 9, y / 34) - 0.5) * 0.62));
    const edge = rise(0.34, 0.62, body[i] * (0.80 + strand * 0.42)), ink = thirst < 0.03 ? 1 : rise(thirst - 0.10, thirst + 0.12, strand + 0.10 + (belly[i] - 0.62) * 0.95);
    px[p + 3] = Math.round(255 * edge * ink);
    const local = Math.min(1, Math.max(0, across * 0.86 + (1 - body[i]) * 0.1 + (1 - strand) * 0.06));
    px[p] = Math.round(254 * (when[0] + (when[1] - when[0]) * local));
    px[p + 1] = px[p + 2] = 0;
  }
  ctx.putImageData(data, 0, 0);
  return canvas;
}
