import { K } from '../../scarlet/wide';
import { box, lay as layIn, type Point, type View, viewsIn } from '../views';

export { frame, type Point, seenAt, type View } from '../views';
export interface Socket { rope: string; x: number; y: number; live: boolean }

const HERE = '.world-scarlet';
/** 場面を描く所（data-view）と、線を挿す所（data-socket）を、毎コマ、画面の部品から読む。文章が動けば、絵も線も、一緒に動く。隠してある部品（幅が 0）には、線を出さない */
export function look(high: number) {
  const views = viewsIn(HERE, high), sockets: Socket[] = [], names: View[] = [];
  for (const one of document.querySelectorAll<HTMLElement>(`${HERE} > main [data-socket]`)) { const b = box(one, high); if (b.w && b.y > -high * 0.12 && b.y < high * 1.05) sockets.push({ rope: one.dataset.socket!, x: b.x + b.w / 2, y: b.y + b.h / 2, live: 'live' in one.dataset }); }
  for (const one of document.querySelectorAll<HTMLElement>(`${HERE} > main [data-node]`)) names[+one.dataset.node!] = box(one, high);
  return { views, sockets, names };
}

/** 斜めの格子の、4 つの角。up：下が広い、down：上が広い */
export function corners({ x, y, w, h }: View, shape: 'up' | 'down'): Point[] {
  const s = h * K; return shape === 'up' ? [{ x: x + s, y }, { x: x + w - s, y }, { x: x + w, y: y + h }, { x, y: y + h }] : [{ x, y }, { x: x + w, y }, { x: x + w - s, y: y + h }, { x: x + s, y: y + h }];
}

export const lay = (spots: Parameters<typeof layIn>[1], wide: number, high: number) => layIn(HERE, spots, wide, high);
