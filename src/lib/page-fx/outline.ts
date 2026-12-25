const SVG = 'http://www.w3.org/2000/svg';
const ID = 'omote-outline';
/** 線を引き直す間隔（ミリ秒）。毎コマだと砂嵐に見える */
const BOIL_MS = 170;

const node = (name: string, attributes: Record<string, string | number>, ...children: Element[]) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
};

/**
 * ほんもののページを、写真も文字もそのまま、手で引いた線だけの絵にするフィルター。data-outlined を付けた要素にかかる（styles/omote-page-fx.css）。
 * 明るさの境目だけを拾い、線がふるえるように、ときどき引き直す。
 */
export function createOutline(host: HTMLElement) {
  const style = getComputedStyle(host);
  const [paper, ink] = [style.getPropertyValue('--c-bg').trim(), style.getPropertyValue('--c-ink').trim()];
  const shake = node('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.018 0.024', numOctaves: 2, seed: 1, result: 'hand' });
  const svg = node('svg', { width: 0, height: 0, style: 'position:absolute' }, node('filter', {
    id: ID, x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB',
  },
  // 透けた所は黒として扱われ、文字のまわりに線が出ない。先に、地の色の紙へ載せる。
  node('feFlood', { 'flood-color': paper, result: 'paper' }),
  node('feMerge', { result: 'flat' }, node('feMergeNode', { in: 'paper' }), node('feMergeNode', { in: 'SourceGraphic' })),
  // 写真のざらつきまで線にしない。
  node('feGaussianBlur', { in: 'flat', stdDeviation: 0.7 }),
  node('feColorMatrix', { values: '.3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 0 1' }),
  node('feConvolveMatrix', { order: 3, kernelMatrix: '-1 -1 -1 -1 8 -1 -1 -1 -1', divisor: 1, edgeMode: 'duplicate', preserveAlpha: 'true' }),
  node('feColorMatrix', { values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 0 0 0 -.22', result: 'edge' }),
  node('feFlood', { 'flood-color': ink }),
  node('feComposite', { in2: 'edge', operator: 'in', result: 'lines' }),
  shake,
  node('feDisplacementMap', { in: 'lines', in2: 'hand', scale: 5, xChannelSelector: 'R', yChannelSelector: 'G' })));
  host.append(svg);
  const timer = window.setInterval(() => shake.setAttribute('seed', String(1 + Math.floor(Math.random() * 900))), BOIL_MS);
  return () => {
    window.clearInterval(timer);
    svg.remove();
  };
}
