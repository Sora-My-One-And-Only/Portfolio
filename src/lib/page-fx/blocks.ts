import { splitPieces } from '../melt';

/** 画面に出ているもの 1 つ。絵・枠・文字の 1 行 */
export interface Block { kind: 'picture' | 'box' | 'line'; x: number; y: number; width: number; height: number }

/** 相手にする範囲。2 階層目が開いていれば、下に隠れた 1 階層目には触れない。表紙は、うさぎと左目の文字があるので外す */
export function partsOf(root: HTMLElement) {
  const sheet = root.querySelector<HTMLElement>('.omote-sheet');
  if (sheet) return [sheet];
  const header = root.querySelector<HTMLElement>(':scope > [data-melts] > *');
  return [...(header ? [header] : []), ...root.querySelectorAll<HTMLElement>('main > div > section, :scope > footer')];
}

/** 上下に margin（画面の高さに対する倍率）だけ余らせた範囲に、かかっているか */
export function inSight(element: Element, margin = 0) {
  const { top, bottom, width, height } = element.getBoundingClientRect();
  const spare = window.innerHeight * margin;
  return width > 1 && height > 1 && bottom > -spare && top < window.innerHeight + spare;
}

/** まとめて隠したり、線だけにしたりする単位（カードは丸ごと、見出しや段落は 1 つずつ） */
export const unitsOf = (root: HTMLElement, margin = 0) =>
  partsOf(root).filter(part => inSight(part, margin)).flatMap(part => splitPieces(part).pieces).filter(piece => inSight(piece, margin));

const isFramed = (element: HTMLElement) => {
  const { borderTopWidth, borderLeftWidth } = getComputedStyle(element);
  return parseFloat(borderTopWidth) > 0 && parseFloat(borderLeftWidth) > 0;
};

/** unit の中身を、下描きに描く形へ分ける */
export function blocksOf(unit: HTMLElement): Block[] {
  const found: Block[] = [];
  const add = (kind: Block['kind'], { left: x, top: y, width, height }: DOMRect) => { if (width > 6 && height > 3) found.push({ kind, x, y, width, height }); };
  const walk = (element: Element) => {
    if (element.matches('.sr-only, canvas, .omote-pencil, .omote-torn, .omote-prod, .omote-far')) return;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return;
    if (element instanceof HTMLImageElement) return add('picture', box);
    if (element instanceof SVGElement) return box.width > 40 ? add('picture', box) : undefined;
    if (element instanceof HTMLElement && isFramed(element)) add('box', box);
    for (const node of element.childNodes) {
      if (node instanceof Element) walk(node);
      else if (node instanceof Text && node.data.trim()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) add('line', line);
      }
    }
  };
  walk(unit);
  return found;
}
