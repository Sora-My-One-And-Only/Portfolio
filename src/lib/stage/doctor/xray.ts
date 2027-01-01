import { assetUrl } from '../../asset-url';
import { RAMPS } from './plate';
import { frontArticles } from '../../../content/front-page';

const ARTICLES = frontArticles('doctor');

const INKS = [...RAMPS.day].map((_, i, all) => [1, 3, 5].map(at => parseInt(all[i].slice(at, at + 2), 16))), DEEP = [16, 26, 74];
/** 記事の絵を、小さな放射線の写真にする（明暗を裏返して、青い 7 段に分ける）。主役（focus）のあたりを切り取る */
export function xrays() {
  const images = new Map<number, ImageBitmap>(), made = new Map<string, HTMLCanvasElement>(); let gone = false;
  const load = async (i: number) => { try { const image = await createImageBitmap(await (await fetch(assetUrl(ARTICLES[i].cover))).blob(), { resizeWidth: 480, resizeQuality: 'medium' }); if (gone) image.close(); else images.set(i, image); } catch { /* 読めない写真は、何も写っていないフィルムのまま */ } };
  void (async () => { for (let i = 0; i < ARTICLES.length && !gone; i++) await load(i); })();
  return {
    get(i: number, w: number, h: number): HTMLCanvasElement | null {
      const image = images.get(i), key = `${i}/${w}x${h}`; if (!image || w < 4 || h < 4) return null; const old = made.get(key); if (old) return old;
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const pen = canvas.getContext('2d', { willReadFrequently: true })!, k = Math.max(w / image.width, h / image.height), [fx, fy] = (ARTICLES[i].focus ?? '50% 50%').split(' ').map(v => parseFloat(v) / 100); pen.imageSmoothingQuality = 'high'; pen.drawImage(image, (w - image.width * k) * (Number.isFinite(fx) ? fx : 0.5), (h - image.height * k) * (Number.isFinite(fy) ? fy : 0.5), image.width * k, image.height * k);
      const data = pen.getImageData(0, 0, w, h), px = data.data, lum = new Float32Array(w * h); let [low, top] = [1, 0]; for (let j = 0; j < lum.length; j++) { lum[j] = (px[j * 4] * 0.3 + px[j * 4 + 1] * 0.59 + px[j * 4 + 2] * 0.11) / 255; low = Math.min(low, lum[j]); top = Math.max(top, lum[j]); }
      for (let j = 0; j < lum.length; j++) { const v = 1 - (lum[j] - low) / Math.max(0.05, top - low), t = Math.round(v ** 1.25 * 7), c = t ? INKS[t] : DEEP; px.set(c, j * 4); } pen.putImageData(data, 0, 0); made.set(key, canvas); return canvas;
    },
    drop() { gone = true; images.forEach(one => one.close()); images.clear(); made.clear(); },
  };
}
export type Xrays = ReturnType<typeof xrays>;
