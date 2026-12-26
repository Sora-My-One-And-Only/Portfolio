import { CanvasTexture, Color, SRGBColorSpace, type WebGLRenderer } from 'three';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import { PROJECTS_DATA } from '../../../content/works';
import { assetUrl } from '../../asset-url';
import { picture } from '../load';

/** 絵 1 枚と、その、だいたいの色（部屋が、この色に染まる） */
export interface Shot { map: CanvasTexture; tone: Color }
/** 空の絵を先に作っておき、届いたものから、中身を入れる（届くまでは、消えた画面のまま） */
function blank(wide: number, high: number, sharp: number): Shot & { fill(url: string): Promise<void> } {
  const canvas = document.createElement('canvas'), pen = (canvas.width = wide, canvas.height = high, canvas.getContext('2d')!), map = new CanvasTexture(canvas), tone = new Color('#26323c'); map.colorSpace = SRGBColorSpace; map.anisotropy = sharp; pen.fillStyle = '#141b22'; pen.fillRect(0, 0, wide, high);
  return {
    map, tone,
    async fill(url) {
      const image = await picture(url); pen.imageSmoothingQuality = 'high'; pen.drawImage(image, 0, 0, wide, high); map.needsUpdate = true;
      // だいたいの色は、届いた絵から直に取る。描いた画布から読み戻すと、GPU にたまった仕事がぜんぶ済むまで、長いと 1 秒近く画面が止まる
      const dot = document.createElement('canvas'), ink = (dot.width = 12, dot.height = 4, dot.getContext('2d', { willReadFrequently: true })!); ink.imageSmoothingQuality = 'high'; ink.drawImage(image, 0, 0, 12, 4); image.close(); const { data } = ink.getImageData(0, 0, 12, 4), sum = [0, 0, 0]; for (let i = 0; i < data.length; i++) if (i % 4 < 3) sum[i % 4] += data[i] / 48 / 255; tone.setRGB(sum[0], sum[1], sum[2], SRGBColorSpace);
    },
  };
}
/** 作品 5 枚と、記事 12 枚。いま見ているものの近くから、順に開く */
export function shots(renderer: WebGLRenderer, small: boolean, sharp: number, gone: () => boolean) {
  const works = PROJECTS_DATA.map(() => blank(small ? 960 : 1280, small ? 540 : 720, sharp)), feeds = GAME_ANALYSES.map(() => blank(small ? 960 : 1440, small ? 310 : 465, sharp));
  return {
    works: works as Shot[], feeds: feeds as Shot[],
    async load(rest: () => Promise<void>) { for (const [one, url] of [...works.map((one, i) => [one, PROJECTS_DATA[i].image] as const), ...feeds.map((one, i) => [one, assetUrl(GAME_ANALYSES[i].cover)] as const)]) { if (gone()) return; try { await one.fill(url); } catch { continue; } if (gone()) return; renderer.initTexture(one.map); await rest(); } },
    drop() { for (const one of [...works, ...feeds]) one.map.dispose(); },
  };
}
