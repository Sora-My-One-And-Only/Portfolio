import { clamp } from './kit';
import { inSight, partsOf } from './blocks';

const SVG = 'http://www.w3.org/2000/svg';
/** 高さの地図の細かさ（画面の何分の 1 か）。引きのばすので、粗くてよい */
const COARSE = 4;
/** 画面の外へも、この割合だけ余らせる。送られたときに、かけた範囲の端で中身が切れないようにする */
const SPARE = 0.5;

const node = (name: string, attributes: Record<string, string | number>, ...children: Element[]) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
};

/**
 * 文字も写真も枠も、裏から押されたように、ほんとうに盛り上げる。
 * high(x, y) は画面の座標での高さ（0〜1）。1 枚の地図を、画面に見えている章とヘッダーが、同じ場所でつながるように分け合う。
 */
export function createBulge(host: HTMLElement, root: HTMLElement, high: (x: number, y: number) => number) {
  const [wide, tall] = [window.innerWidth, window.innerHeight];
  const map = document.createElement('canvas');
  [map.width, map.height] = [Math.ceil(wide / COARSE), Math.ceil(tall / COARSE)];
  const pen = map.getContext('2d')!;
  const sheet = pen.createImageData(map.width, map.height);
  for (let j = 0; j < map.height; j++) for (let i = 0; i < map.width; i++) {
    const [x, y, at] = [i * COARSE, j * COARSE, (j * map.width + i) * 4];
    // 盛り上がりの斜面で、文字が左右へ広がる（こちらへ近づいたように見える）。
    const slope = high(x + 14, y) - high(x - 14, y);
    sheet.data[at] = 128 + clamp(Math.abs(slope) * 1.6) * Math.sign(slope) * 90;
    sheet.data[at + 1] = 128 + clamp(high(x, y)) * 127;
    sheet.data[at + 2] = 128;
    sheet.data[at + 3] = 255;
  }
  pen.putImageData(sheet, 0, 0);
  const picture = map.toDataURL();

  const svg = node('svg', { width: 0, height: 0, style: 'position:absolute' });
  host.append(svg);
  const parts = partsOf(root).filter(part => inSight(part));
  const slides = parts.map((part, i) => {
    const { left, top } = part.getBoundingClientRect();
    const slide = node('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G' });
    svg.append(node('filter', {
      id: `omote-bulge-${i}`, filterUnits: 'userSpaceOnUse', x: -left, y: -top - tall * SPARE, width: wide, height: tall * (1 + SPARE * 2), 'color-interpolation-filters': 'sRGB',
    },
    // 地図の外は「動かない」にそろえる（透けたままだと、端の中身が大きくずれる）。
    node('feFlood', { 'flood-color': 'rgb(128,128,128)', result: 'still' }),
    node('feImage', { href: picture, x: -left, y: -top, width: wide, height: tall, preserveAspectRatio: 'none', result: 'land' }),
    node('feMerge', { result: 'map' }, node('feMergeNode', { in: 'still' }), node('feMergeNode', { in: 'land' })),
    slide));
    part.dataset.bulged = '';
    part.style.setProperty('--bulge', `url(#omote-bulge-${i})`);
    return slide;
  });
  return {
    /** いちばん高い所が、px だけ持ち上がって見える */
    lift(px: number) { slides.forEach(slide => slide.setAttribute('scale', (px * 2).toFixed(1))); },
    remove() {
      parts.forEach(part => { delete part.dataset.bulged; part.style.removeProperty('--bulge'); });
      svg.remove();
    },
  };
}
