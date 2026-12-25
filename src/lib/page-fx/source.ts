import { hideName } from '../omote';
import { partsOf, inSight } from './blocks';

/** 1 行の、色分けした断片。name：タグ / word：文章 */
export type Token = readonly ['mark' | 'name' | 'word', string];
export interface SourceLine { depth: number; tokens: Token[] }

const MOST = 170;
/** 1 行に出す文章の長さ */
const LONG = 46;
/** 出しても意味のない入れ物と、見せてはいけないもの（答えの文字・もう描いてある異変・連絡先のアドレス） */
const SKIP = 'script, style, svg, canvas, .sr-only, [aria-hidden="true"], .omote-pencil, .omote-torn, .omote-back';

/** 見えている文章だけをつなぐ（読み上げ用の写しまで拾うと、同じ言葉が 2 回並ぶ） */
function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (node instanceof Element && node.matches(SKIP)) return '';
  return [...node.childNodes].map(textOf).join('');
}

/**
 * いま見えているページの、ほんとうの中身を、ソースコードの形に書き出す。
 * クラスの名前は長いだけで読めないので省き、名前（答え）は、ほかの所と同じように塗りつぶす。
 */
export function sourceOf(root: HTMLElement): SourceLine[] {
  const lines: SourceLine[] = [];
  const open = (element: Element): Token[] => {
    const id = element.id;
    const alt = element instanceof HTMLImageElement ? element.alt : '';
    return [['mark', '<'], ['name', element.localName], ...(id ? [['mark', ` id="${id}"`]] as Token[] : []), ...(alt ? [['mark', ` alt="${hideName(alt).slice(0, LONG)}"`]] as Token[] : []), ['mark', '>']];
  };
  const close = (element: Element): Token[] => [['mark', '</'], ['name', element.localName], ['mark', '>']];
  const walk = (element: Element, depth: number) => {
    if (lines.length >= MOST || element.matches(SKIP)) return;
    const kids = [...element.children].filter(child => !child.matches(SKIP));
    const text = hideName(textOf(element).replace(/\s+/g, ' ').trim());
    if (text.includes('@')) return;
    if (!kids.length || (text.length <= LONG && !element.querySelector('img'))) {
      if (text || element instanceof HTMLImageElement) lines.push({ depth, tokens: [...open(element), ...(text ? [['word', text.length > LONG ? `${text.slice(0, LONG)}…` : text]] as Token[] : []), ...(element instanceof HTMLImageElement ? [] : close(element))] });
      return;
    }
    // 1 つしか入っていない入れ物が何重にも続くので、1 つにまとめる。
    if (kids.length === 1 && element.localName === 'div' && !element.id) return walk(kids[0], depth);
    lines.push({ depth, tokens: open(element) });
    kids.forEach(kid => walk(kid, depth + 1));
    lines.push({ depth, tokens: close(element) });
  };
  partsOf(root).filter(part => inSight(part)).forEach(part => walk(part, 1));
  return lines;
}
