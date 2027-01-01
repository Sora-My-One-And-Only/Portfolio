import { backgroundJob } from '../background-job';
import { compactGraphics } from '../graphics';
import { type Face, polish } from './polish';

const prepare = backgroundJob<Face, ImageData>(() => new Worker(new URL('./polish.worker.ts', import.meta.url), { type: 'module' }));

/** 字を、刻んだ鋼の絵にする。線の縁から離れるほど高くして、まん中に峰を通し、撮影所のような明かりを映す。3 つの言語のどの字でも、同じように刻める */
export interface Steel { url: string; wide: number; high: number; pad: number; /** 刀が通った線（絵の中の割合） */ cut: [number, number, number, number] | null }
export type Metal = 'steel' | 'gold' | 'dark';
interface Options { /** 1 文字の間隔（em） */ gap?: number; /** 刀が通る所（0〜1。無ければ、切らない） */ cut?: number; metal?: Metal; /** 線を太らせる量（em） */ bold?: number; /** 横に傾ける量 */ lean?: number }

/** size は、画面の px。dpr の分だけ細かく作る */
export async function forge(text: string, font: string, size: number, { gap = 0, cut, metal = 'steel', bold = 0, lean = 0 }: Options = {}): Promise<Steel> {
  const dpr = compactGraphics() ? 1 : Math.min(2, Math.max(1, devicePixelRatio || 1)), s = size * dpr, face = font.replace('SIZE', `${s}px`); try { await document.fonts.load(font.replace('SIZE', '40px'), text); } catch { /* 書体が届かなくても、代わりの書体で刻む */ }
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; pen.font = face; const chars = [...text], at: number[] = []; let x = 0; chars.forEach((_, i) => { at.push(pen.measureText(chars.slice(0, i).join('')).width + i * gap * s); }); x = pen.measureText(text).width + (chars.length - 1) * gap * s;
  const pad = Math.ceil(s * 0.30), w = Math.ceil(x) + pad * 2, h = Math.ceil(s * 1.22) + pad * 2, slip = s * 0.055, open = Math.max(1.2, s * 0.018); pen.canvas.width = w; pen.canvas.height = h;
  // 刀の線：左下から右上へ。線の右は、線に沿ってずれる
  const tilt = [Math.cos(-1.12), Math.sin(-1.12)], mid = cut === undefined ? null : [pad + x * cut, h / 2], side = [-tilt[1], tilt[0]];
  const write = (part: -1 | 0 | 1) => { pen.save(); if (part && mid) { const [cx, cy] = [mid[0] + side[0] * part * open, mid[1] + side[1] * part * open], far = w + h; pen.beginPath(); pen.moveTo(cx - tilt[0] * far, cy - tilt[1] * far); pen.lineTo(cx + tilt[0] * far, cy + tilt[1] * far); pen.lineTo(cx + tilt[0] * far + side[0] * part * far, cy + tilt[1] * far + side[1] * part * far); pen.lineTo(cx - tilt[0] * far + side[0] * part * far, cy - tilt[1] * far + side[1] * part * far); pen.closePath(); pen.clip(); if (part > 0) pen.translate(-tilt[0] * slip, -tilt[1] * slip); }
    pen.font = face; pen.textBaseline = 'middle'; pen.fillStyle = pen.strokeStyle = '#fff'; pen.lineWidth = bold * s; pen.lineJoin = 'miter'; pen.miterLimit = 3; pen.transform(1, 0, -lean, 1, lean * h / 2, 0); chars.forEach((c, i) => { pen.fillText(c, pad + at[i], h / 2); if (bold) pen.strokeText(c, pad + at[i], h / 2); }); pen.restore(); };
  if (mid) { write(-1); write(1); } else write(0);
  const plate = { from: pen.getImageData(0, 0, w, h), side, mid, s, dpr, metal };
  const out = await prepare(plate) ?? polish(plate);
  // 字のうしろに、細い墨の縁と、落ちる影を敷く（どんな背景でも読めるように）
  const face_ = document.createElement('canvas'); face_.width = w; face_.height = h; face_.getContext('2d')!.putImageData(out, 0, 0); pen.clearRect(0, 0, w, h); pen.save(); pen.shadowColor = 'rgba(2,4,9,.95)'; pen.shadowBlur = 2.4 * dpr; pen.drawImage(face_, 0, 0); pen.shadowBlur = s * 0.14; pen.shadowOffsetY = s * 0.05; pen.shadowColor = 'rgba(2,4,9,.75)'; pen.drawImage(face_, 0, 0); pen.restore(); pen.drawImage(face_, 0, 0);
  // 裏で縮める。その場で縮める toDataURL だと、題名の数だけ、画面が止まる
  const file = await new Promise<Blob | null>(done => { pen.canvas.toBlob(done, 'image/webp', 0.92); }), url = file ? URL.createObjectURL(file) : pen.canvas.toDataURL(), long = h * 0.62; return { url, wide: w / dpr, high: h / dpr, pad: pad / dpr, cut: mid ? [(mid[0] - tilt[0] * long) / w, (mid[1] - tilt[1] * long) / h, (mid[0] + tilt[0] * long) / w, (mid[1] + tilt[1] * long) / h] : null };
}
