import { remPx } from './rem';

/** 溶けたものが、いちばん遠くまで流れる距離（px） */
export const MELT_DROP = 520;
/** 溶け始めてから、流れきって、垂れた筋だけになるまで（秒） */
export const MELT_SECONDS = 14;
/** 流れきっても残っている分。上へ戻ってみた人が、溶けて垂れている所を見られるように、最後まで消さない */
const REMAINS = 0.64;
/** 全部が溶ける直前に、残っていた筋も消えていく時間（秒） */
const LET_GO_SECONDS = 5;
/** 溶ける様子を描き直す間隔。ゆっくりした動きなので、これで十分なめらかに見える */
export const FRAME_MS = 1000 / 30;
/** お礼の言葉を読み終えて、何も起きないと思うまで、溶けずに待つ時間（秒） */
export const READ_SECONDS = 4.5;
/** いちばん上が溶け始めてから、断った人が見ている画面のすぐ上が溶け始めるまで */
const CLIMB_SECONDS = 13;
/** 断った人が見ている画面と、ヘッダーが溶け始める時刻。上がほとんど溶けてから、最後に回す */
export const NEAR_SECONDS = 29;
/** 隣どうしが 1 枚の絵のように見えないよう、始まりをほんの少しだけずらす */
export const JITTER_SECONDS = 0.5;
/** 跡形もなくなる時刻 */
export const MELT_END = NEAR_SECONDS + JITTER_SECONDS + MELT_SECONDS;
/** 溶け始める時刻。height はページのどこにあるか（0 = いちばん上、1 = 断った人の画面の上端）。画面の中と、それより下は 1 以上 */
export const meltFrom = (height: number) => (height < 1 ? READ_SECONDS + CLIMB_SECONDS * Math.max(0, height) : NEAR_SECONDS);

/** 落ちる速さの上限（px／秒）と、そこへ近づくまでの重さ */
const SPEED = 52;
const WEIGHT = 3.5;
/** 形が残ったまま垂れてから、薄れ始めるまで（秒） */
const FADE_FROM = 5;
/** これより背の高いまとまりは、中身を 1 つずつ溶かす（rem。大きな画面では、カードも大きくなる） */
const TALL = 480 / 16;

const SVG = 'http://www.w3.org/2000/svg';
const LAYER_ID = 'omote-melt';

/** 溶け具合。流れた距離（px）と、消えた割合（0〜1） */
export interface MeltState { drop: number; faded: number }

/** 溶け始めてから seconds 秒後の溶け具合。粘りのある液体らしく、ゆっくり動きだす。now は、全体が溶け始めてからの時刻 */
export function meltAt(seconds: number, now = 0): MeltState {
  const t = Math.max(0, seconds);
  const thinned = REMAINS * Math.min(1, Math.max(0, (t - FADE_FROM) / (MELT_SECONDS - FADE_FROM)));
  const released = t ? Math.min(1, Math.max(0, 1 - (MELT_END - now) / LET_GO_SECONDS)) : 0;
  return {
    drop: Math.min(MELT_DROP, (SPEED * t * t) / (t + WEIGHT)),
    faded: thinned + (1 - thinned) * released,
  };
}

/** 背景が次の章の上まで流れると、色の付いた膜がかぶさって見えるもの。背景は薄れさせ、中身だけを溶かす */
const BACKDROP = 'section, header';

/** それだけで目に見える箱か（背景・枠線・飾りの線・画像・文字・アイコンのどれかを持つ） */
function isPainted(element: HTMLElement) {
  const { backgroundColor, borderTopWidth, borderBottomWidth } = getComputedStyle(element);
  return element instanceof HTMLImageElement
    || backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(borderTopWidth) + parseFloat(borderBottomWidth) > 0
    || [...element.childNodes].some(node => (node instanceof Text ? node.data.trim() : node instanceof SVGElement));
}
const hasRule = (element: HTMLElement) => ['::before', '::after'].some(part => !/^(none|normal)$/.test(getComputedStyle(element, part).content));

/**
 * root の中を、1 つずつ溶かすまとまり（pieces）に分ける。カード・見出し・ボタンは、ばらさずに丸ごと溶かす。
 * shells は、中身のほうを溶かしたあとに残る、外側の枠や背景。
 */
export function splitPieces(root: HTMLElement) {
  const pieces: HTMLElement[] = [];
  const shells: HTMLElement[] = [];
  const walk = (element: HTMLElement) => {
    const { width, height } = element.getBoundingClientRect();
    // ヘッダーを包む箱は、中身が画面に固定されていて高さが無い。
    // 細い罫線は残さず溶かし、読み上げ用の 1px の文字だけを除く。
    if (element !== root && (!width || !height || (width < 2 && height < 2))) return;
    const children = [...element.children].filter(child => child instanceof HTMLElement);
    const painted = isPainted(element);
    // 何もない余白。溶けるものがないのに、広い範囲へフィルターをかけると重くなる。
    if (element.matches('div:empty') && !painted && !hasRule(element)) return;
    const whole = hasRule(element) || ((painted || element instanceof HTMLButtonElement) && height <= TALL * remPx());
    if (!children.length || (whole && !element.matches(BACKDROP))) {
      pieces.push(element);
      return;
    }
    if (painted) shells.push(element);
    children.forEach(walk);
  };
  walk(root);
  return { pieces, shells };
}

const node = (name: string, attributes: Record<string, string | number>, ...children: Element[]) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
};
let made = 0;

/**
 * element を、写真も文字もそのまま溶かすフィルター。縦に長い乱数の筋に沿って、列ごとに違う速さで下へずらす。
 * strands を渡すと、形をあまり崩さずに、文字や絵の下から糸を引いて垂れる（近くを落ちていくかけら用。lib/debris.ts）。
 * draw で渡した溶け具合の姿になり、remove で元の姿に戻る。
 */
export function createMelt(element: HTMLElement, strands = false) {
  let layer = document.getElementById(LAYER_ID);
  if (!layer) {
    const svg = node('svg', { id: LAYER_ID, width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
    document.body.append(svg);
    layer = svg as unknown as HTMLElement;
  }
  const id = `${LAYER_ID}-${made += 1}`;
  const height = element.offsetHeight || 1;
  // 0.5 が「動かない」、0 が「いちばん遠くまで」。大半の列はゆっくり、ところどころの細い列だけが先に垂れる。
  const speeds = node('feFuncG', { type: 'table', tableValues: '0.34 0.34 0.34 0.33 0.29 0.25 0.18 0.08 0 0 0' });
  const slide = node('feDisplacementMap', { in: 'SourceGraphic', in2: 'speeds', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G' });
  // 細い文字が点々に切れて見えないよう、流れる向きにだけ、にじませる。
  const smear = node('feGaussianBlur', { stdDeviation: '0 0', result: 'slid' });
  const fade = node('feColorMatrix', { in: 'noise', result: 'left' });
  // 糸：形を縦に引きのばしたものを、細い列の所だけ残す。
  const pull = node('feMorphology', { in: 'slid', operator: 'dilate', radius: '0 0' });
  const hang = node('feOffset', { dy: 0, result: 'pulled' });
  const threads = strands ? [pull, hang,
    node('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.09 0.004', numOctaves: 1, seed: Math.floor(Math.random() * 999) }),
    node('feColorMatrix', { values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -7.9', result: 'thin' }),
    node('feComposite', { in: 'pulled', in2: 'thin', operator: 'in', result: 'threads' }),
    node('feMerge', { result: 'slid' }, node('feMergeNode', { in: 'threads' }), node('feMergeNode', { in: 'slid' }))] : [];
  layer.append(node('filter', {
    id, x: 0, y: 0, width: 1, height: (height + MELT_DROP) / height, 'color-interpolation-filters': 'sRGB',
  },
  node('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.034 0.0016', numOctaves: 2, seed: Math.floor(Math.random() * 999), result: 'noise' }),
  // 横には動かさないので、横の値は真ん中（0.5）にそろえる。
  node('feColorMatrix', { in: 'noise', values: '0 0 0 0 0.5  1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 1' }),
  node('feComponentTransfer', { result: 'speeds' }, speeds),
  slide, smear, ...threads, fade,
  node('feComposite', { in: 'slid', in2: 'left', operator: 'in' })));

  return {
    draw({ drop, faded }: MeltState) {
      slide.setAttribute('scale', (drop * 2).toFixed(1));
      smear.setAttribute('stdDeviation', `0 ${(Math.min(1, drop / 120) * 1.6).toFixed(2)}`);
      if (strands) {
        pull.setAttribute('radius', `0 ${(drop * 0.28).toFixed(1)}`);
        hang.setAttribute('dy', (drop * 0.28).toFixed(1));
      }
      // 列ごとに、少しずつ時間をずらして消す（乱数はおよそ 0.2〜0.8 に収まる）。
      fade.setAttribute('values', `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 7 0 0 ${(-7 * (0.02 + faded * 0.88)).toFixed(3)}`);
      if (!element.style.filter) element.style.filter = `url(#${id})`;
    },
    remove() {
      document.getElementById(id)?.remove();
      element.style.filter = '';
    },
  };
}
