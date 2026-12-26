/** 字を、刻んだ鋼の絵にする。線の縁から離れるほど高くして、まん中に峰を通し、撮影所のような明かりを映す。3 つの言語のどの字でも、同じように刻める */
export interface Steel { url: string; wide: number; high: number; pad: number; /** 刀が通った線（絵の中の割合） */ cut: [number, number, number, number] | null }
export type Metal = 'steel' | 'gold' | 'dark';
interface Options { /** 1 文字の間隔（em） */ gap?: number; /** 刀が通る所（0〜1。無ければ、切らない） */ cut?: number; metal?: Metal; /** 線を太らせる量（em） */ bold?: number; /** 横に傾ける量 */ lean?: number }

const FAR = 1e20;
/** 1 列分の、いちばん近い縁までの距離の 2 乗 */
function edge(f: Float64Array, d: Float64Array, v: Int32Array, z: Float64Array, n: number) {
  let k = 0; v[0] = 0; z[0] = -FAR; z[1] = FAR;
  for (let q = 1; q < n; q++) { let s: number; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = FAR; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = f[r] + (q - r) * (q - r); }
}
/** 字の内側の、縁までの距離（px）。にじんだ縁の濃さも使うので、ぎざぎざにならない */
function depth(alpha: Uint8ClampedArray, w: number, h: number) {
  const g = new Float64Array(w * h), n = Math.max(w, h), [f, d, z] = [new Float64Array(n), new Float64Array(n), new Float64Array(n + 1)], v = new Int32Array(n);
  for (let i = 0; i < w * h; i++) { const a = alpha[i * 4 + 3] / 255; g[i] = a === 0 ? 0 : a === 1 ? FAR : a > 0.5 ? (a - 0.5) ** 2 : 0; }
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edge(f, d, v, z, h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edge(f, d, v, z, w); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
  const out = new Float32Array(w * h); for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(g[i]); return out;
}
function soften(d: Float32Array, w: number, h: number, times: number) {
  let a: Float32Array = d, b: Float32Array = new Float32Array(d.length);
  for (let t = 0; t < times; t++) { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; b[i] = a[i] ? (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 2 + a[i - w - 1] + a[i - w + 1] + a[i + w - 1] + a[i + w + 1]) / 16 : 0; } [a, b] = [b, a]; }
  return a;
}
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bump = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
/** 映りこむ撮影所：上は冷たい空、下は暗い床。左上に大きな灯り、右に赤い灯り、左下に青緑の灯り */
function studio(rx: number, ry: number, along: number, metal: Metal): [number, number, number] {
  const sky = step(-0.35, 0.9, ry), key = bump(rx, -0.42, 0.30) * bump(ry, 0.62, 0.34), band = bump(ry * 0.8 - rx * 0.6 + 0.10 * Math.sin(along * 5.1) + 0.05 * Math.sin(along * 13.7), 0.22, 0.09), red = bump(rx, 0.90, 0.20) * bump(ry + 0.22 * Math.sin(along * 3.1), -0.12, 0.30), teal = bump(rx, -0.86, 0.18) * bump(ry - 0.25 * Math.sin(along * 2.3 + 1.0), -0.30, 0.28), floor = bump(ry, -0.62, 0.20) * 0.14, dark = 1 - 0.62 * step(0.15, 0.85, rx) * step(0.75, -0.1, ry);
  const light = (0.050 + 0.40 * sky * sky + 1.25 * key + 0.70 * band + floor) * dark, [r, g, b] = metal === 'gold' ? [1.0, 0.66, 0.24] : metal === 'dark' ? [0.42, 0.48, 0.58] : [0.86, 0.93, 1.04];
  return [light * r + red * 0.25, light * g + red * 0.02 + teal * 0.12, light * b + red * 0.04 + teal * 0.15];
}
const film = (x: number) => { const v = Math.max(0, x); return Math.pow(Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)), 1 / 2.2) * 255; };

/** size は、画面の px。dpr の分だけ細かく作る */
export async function forge(text: string, font: string, size: number, { gap = 0, cut, metal = 'steel', bold = 0, lean = 0 }: Options = {}): Promise<Steel> {
  const dpr = Math.min(2, Math.max(1, devicePixelRatio || 1)), s = size * dpr, face = font.replace('SIZE', `${s}px`); try { await document.fonts.load(font.replace('SIZE', '40px'), text); } catch { /* 書体が届かなくても、代わりの書体で刻む */ }
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; pen.font = face; const chars = [...text], at: number[] = []; let x = 0; chars.forEach((_, i) => { at.push(pen.measureText(chars.slice(0, i).join('')).width + i * gap * s); }); x = pen.measureText(text).width + (chars.length - 1) * gap * s;
  const pad = Math.ceil(s * 0.30), w = Math.ceil(x) + pad * 2, h = Math.ceil(s * 1.22) + pad * 2, slip = s * 0.055, open = Math.max(1.2, s * 0.018); pen.canvas.width = w; pen.canvas.height = h;
  // 刀の線：左下から右上へ。線の右は、線に沿ってずれる
  const tilt = [Math.cos(-1.12), Math.sin(-1.12)], mid = cut === undefined ? null : [pad + x * cut, h / 2], side = [-tilt[1], tilt[0]];
  const write = (part: -1 | 0 | 1) => { pen.save(); if (part && mid) { const [cx, cy] = [mid[0] + side[0] * part * open, mid[1] + side[1] * part * open], far = w + h; pen.beginPath(); pen.moveTo(cx - tilt[0] * far, cy - tilt[1] * far); pen.lineTo(cx + tilt[0] * far, cy + tilt[1] * far); pen.lineTo(cx + tilt[0] * far + side[0] * part * far, cy + tilt[1] * far + side[1] * part * far); pen.lineTo(cx - tilt[0] * far + side[0] * part * far, cy - tilt[1] * far + side[1] * part * far); pen.closePath(); pen.clip(); if (part > 0) pen.translate(-tilt[0] * slip, -tilt[1] * slip); }
    pen.font = face; pen.textBaseline = 'middle'; pen.fillStyle = pen.strokeStyle = '#fff'; pen.lineWidth = bold * s; pen.lineJoin = 'miter'; pen.miterLimit = 3; pen.transform(1, 0, -lean, 1, lean * h / 2, 0); chars.forEach((c, i) => { pen.fillText(c, pad + at[i], h / 2); if (bold) pen.strokeText(c, pad + at[i], h / 2); }); pen.restore(); };
  if (mid) { write(-1); write(1); } else write(0);
  const from = pen.getImageData(0, 0, w, h), raw = depth(from.data, w, h), d = soften(raw, w, h, 2), out = pen.createImageData(w, h), px = out.data;
  for (let y = 1; y < h - 1; y++) for (let u = 1; u < w - 1; u++) {
    const i = y * w + u, a = from.data[i * 4 + 3]; if (!a) continue; const gx = (d[i + 1] - d[i - 1]) / 2, gy = (d[i + w] - d[i - w]) / 2, steep = 1.05, n = 1 / Math.hypot(gx * steep, gy * steep, 1), nx = -gx * steep * n, ny = gy * steep * n, nz = n;
    const [rx, ry] = [2 * nz * nx, 2 * nz * ny], along = (u * 0.8 - y * 0.6) / s; let [r, g, b] = studio(rx, ry, along, metal); const rim = step(2.2 * dpr, 0.4, raw[i]) * step(-0.1, 0.8, ny - nx * 0.5); r += rim * 0.55; g += rim * 0.60; b += rim * 0.68;
    if (mid) { const far = (u - mid[0]) * side[0] + (y - mid[1]) * side[1]; if (far > 0) { const heat = Math.exp(-far / (s * 0.16)), l = (r + g + b) / 3; [r, g, b] = [l * 1.30 + 0.045 + heat * 0.60, l * l * 0.55 + heat * 0.13, l * l * 0.60 + 0.008 + heat * 0.05]; } else { const heat = Math.exp(far / (s * 0.10)); r += heat * 0.55; g += heat * 0.10; b += heat * 0.05; } }
    px[i * 4] = film(r); px[i * 4 + 1] = film(g); px[i * 4 + 2] = film(b); px[i * 4 + 3] = a;
  }
  // 字のうしろに、細い墨の縁と、落ちる影を敷く（どんな背景でも読めるように）
  const face_ = document.createElement('canvas'); face_.width = w; face_.height = h; face_.getContext('2d')!.putImageData(out, 0, 0); pen.clearRect(0, 0, w, h); pen.save(); pen.shadowColor = 'rgba(2,4,9,.95)'; pen.shadowBlur = 2.4 * dpr; pen.drawImage(face_, 0, 0); pen.shadowBlur = s * 0.14; pen.shadowOffsetY = s * 0.05; pen.shadowColor = 'rgba(2,4,9,.75)'; pen.drawImage(face_, 0, 0); pen.restore(); pen.drawImage(face_, 0, 0);
  // 裏で縮める。その場で縮める toDataURL だと、題名の数だけ、画面が止まる
  const file = await new Promise<Blob | null>(done => { pen.canvas.toBlob(done, 'image/webp', 0.92); }), url = file ? URL.createObjectURL(file) : pen.canvas.toDataURL(), long = h * 0.62; return { url, wide: w / dpr, high: h / dpr, pad: pad / dpr, cut: mid ? [(mid[0] - tilt[0] * long) / w, (mid[1] - tilt[1] * long) / h, (mid[0] + tilt[0] * long) / w, (mid[1] + tilt[1] * long) / h] : null };
}
