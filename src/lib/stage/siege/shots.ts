import { CanvasTexture, Color, SRGBColorSpace, type WebGLRenderer } from 'three';
import { assetUrl } from '../../asset-url';
import { picture } from '../load';
import { FRONT_WORKS, frontArticles } from '../../../content/front-page';

const ARTICLES = frontArticles('siege');

/** 絵 1 枚と、その、だいたいの色（部屋が、この色に染まる） */
export interface Shot { map: CanvasTexture<HTMLCanvasElement | OffscreenCanvas>; tone: Color }
/** 空の絵を先に作っておき、届いたものから、中身を入れる（届くまでは、消えた画面のまま） */
function blank(wide: number, high: number, sharp: number): Shot & { fill(url: string): Promise<void> } {
  const canvas = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), pen = (canvas.width = wide, canvas.height = high, canvas.getContext('2d')!), map = new CanvasTexture(canvas), tone = new Color('#26323c'); map.colorSpace = SRGBColorSpace; map.anisotropy = sharp; pen.fillStyle = '#141b22'; pen.fillRect(0, 0, wide, high);
  return {
    map, tone,
    async fill(url) {
      const image = await picture(url); pen.imageSmoothingQuality = 'high'; pen.drawImage(image, 0, 0, wide, high); map.needsUpdate = true;
      // だいたいの色は、届いた絵から直に取る。描いた画布から読み戻すと、GPU にたまった仕事がぜんぶ済むまで、長いと 1 秒近く画面が止まる
      const dot = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), ink = (dot.width = 12, dot.height = 4, dot.getContext('2d', { willReadFrequently: true })!); ink.imageSmoothingQuality = 'high'; ink.drawImage(image, 0, 0, 12, 4); image.close(); const { data } = ink.getImageData(0, 0, 12, 4), sum = [0, 0, 0]; for (let i = 0; i < data.length; i++) if (i % 4 < 3) sum[i % 4] += data[i] / 48 / 255; tone.setRGB(sum[0], sum[1], sum[2], SRGBColorSpace);
    },
  };
}
/** 作品の絵と、記事の絵。いま見ているものの近くから、順に開く */
export function shots(renderer: WebGLRenderer, small: boolean, sharp: number, gone: () => boolean) {
  const works = FRONT_WORKS.map(() => blank(small ? 960 : 1280, small ? 540 : 720, sharp)), feeds = ARTICLES.map(() => blank(small ? 960 : 1440, small ? 310 : 465, sharp));
  return {
    works: works as Shot[], feeds: feeds as Shot[],
    async load(rest: () => Promise<void>) { for (const [one, url] of [...works.map((one, i) => [one, FRONT_WORKS[i].image] as const), ...feeds.map((one, i) => [one, assetUrl(ARTICLES[i].cover)] as const)]) { if (gone()) return; try { await one.fill(url); } catch { continue; } if (gone()) return; renderer.initTexture(one.map); await rest(); } },
    drop() { for (const one of [...works, ...feeds]) one.map.dispose(); },
  };
}
