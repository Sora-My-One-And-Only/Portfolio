import { compactGraphics } from '../graphics';
import { backgroundJob } from '../background-job';
import { fibres, type Grain } from './fibres';

/** 1 字を描く、升の大きさ（px）。大きく見せるときは、これを広げる */
export const CELL = compactGraphics() ? 112 : 232;
const FACE = 0.84;

const prepare = backgroundJob<{ data: ImageData; options: Grain }, ImageData>(
  () => new Worker(new URL('./kanji.worker.ts', import.meta.url), { type: 'module' }),
);

// 絵は drawImage で転写するだけ。書体やかすれ方、書き順の違う字は共有しない。
// 1 字 210 KiB。最大 24 字を残し、書体が新しく届いたら描き直す。
const letters = new Map<string, Promise<HTMLCanvasElement>>();
if (typeof document !== 'undefined') document.fonts?.addEventListener('loadingdone', () => letters.clear());

export function strokeOut(char: string, font: string, options: Grain & { upright?: boolean } = {}) {
  const key = JSON.stringify([char, font, options]);
  let glyph = letters.get(key);
  if (glyph) letters.delete(key);
  else {
    glyph = write(char, font, options);
    glyph.catch(() => { if (letters.get(key) === glyph) letters.delete(key); });
    if (letters.size >= 24) letters.delete(letters.keys().next().value!);
  }
  letters.set(key, glyph);
  return glyph;
}

/**
 * 書体の 1 字を、筆で書いた跡にする。字の画がどちらへ走っているかを調べ、その向きに沿って毛の筋を引き、墨の切れた所をかすれさせる。
 * 返すのは、色に「いつ書いたか」、濃さに墨の量を入れた絵（ink.ts の Inked が、この順番で現す）。
 */
async function write(char: string, font: string, { upright = true, ...options }: Grain & { upright?: boolean } = {}) {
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
  const data = ctx.getImageData(0, 0, n, n);
  const ink = await prepare({ data, options });
  ctx.putImageData(ink ?? fibres(data, options), 0, 0);
  return canvas;
}
