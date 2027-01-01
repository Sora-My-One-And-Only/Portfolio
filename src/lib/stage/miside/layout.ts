import { plan } from '../../miside/link';
import { letters, type Sewn } from './letters';
import type { Looks } from './looks';
import type { Rooms } from './rooms';
import { FAR, PANE, type Spot } from './tones';

/** カメラの高さと、見ている真ん中の高さ（m） */
export const EYE = 1.25, MID = 1.2;
/** 日よけの、壁からの遠さ（m）。world-miside-wide.css の .mi-blind のすべる速さと、必ずそろえる */
const HANG = 0.34;
const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
interface Box { x: number; y: number; w: number; h: number }
/** 1 m が何 px か・見ている真ん中（m）・表紙の戸口の場所（m）・お礼の章の電話の場所と幅（px） */
export interface Plan { unit: number; mid: number; door: number; phone: { x: number; y: number; w: number } }
/** 部品の場所を、枠の左上から測る。枠が、部屋と一緒に動いている途中でも、止まっているときの値になる */
const within = (one: Element, root: HTMLElement): Box => { const a = one.getBoundingClientRect(), b = root.getBoundingClientRect(), k = b.width ? root.offsetWidth / b.width : 1; return { x: (a.left - b.left) * k, y: (a.top - b.top) * k, w: a.width * k, h: a.height * k }; };

/** 画面の部品の場所を読んで、壁に縫った題名・写真・カセット・日よけを、同じ所に組む */
export function layouts(set: Rooms, looks: Looks) {
  const tailor = letters(looks), pen = document.createElement('canvas').getContext('2d')!; let sewn = new Map<string, Sewn>(), hidden: Element[] = [];
  const clear = (keep?: Map<string, Sewn>) => { sewn.forEach((one, name) => { if (!keep?.has(name)) one.drop(); }); hidden.forEach(one => one.removeAttribute('data-sewn')); sewn = keep ?? new Map(); hidden = []; set.titles.length = 0; };
  return {
    take(wide: boolean, W: number, H: number, scale: number): Plan {
      if (!wide) { clear(); set.fit(1, 0); looks.me.calm.value = [9, 9, 9, 9]; set.cord.hang([], set.plain); /* 札のないカセットは、腰かけの前に立てかけておく */ set.stack([], { x: 0.26, y: 0.112, w: 0.30, h: 0.20 }, 0.70); set.roll.hang({ x: -PANE.x, y: 1.62, w: 2.62, h: 1.82 }, { x: -PANE.x, y: 1.90, w: 2.46, h: 2.46 * 620 / 1920 }, 0.15, set.plain); return { unit: 1, mid: 0, door: 0, phone: { x: W / 2, y: H / 2, w: W * 0.9 } }; }
      const { unit, size, mid } = plan(W, H), text = -2.78 + 3.515 * size, root = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .mi-in`);
      set.fit(size, mid); looks.me.calm.value = [text - 0.06, 0.14, 2.88, 2.62];
      /** 画面の四角を、壁から z（m）だけ手前の面の上の場所に直す（そこに置くと、画面の同じ所に見える） */
      const spot = ({ x, y, w, h }: Box, z: number): Spot => { const k = (FAR - z) / FAR; return { x: mid + (x + w / 2 - W / 2) / unit * k, y: EYE + (MID - (y + h / 2 - H / 2) / unit - EYE) * k, w: w / unit * k, h: h / unit * k }; };
      const all = (i: number, name: string, z: number) => { const home = root(i); return home ? [...home.querySelectorAll(`[data-${name}]`)].map(one => spot(within(one, home), z)).filter(one => one.w > 0.02) : []; };
      // 題名：字の形に綿を詰めて、壁に縫い付ける。もとの字は、見えなくするだけで、読み上げには残す。字も大きさも同じものは、縫い直さない（書体が届いたあとの測り直しで、もう一度、画面が止まっていた）
      const made = new Map<string, Sewn>(), titles: [number, Sewn, Element][] = [];
      for (let i = 1; i < 5; i++) {
        const home = root(i), title = home?.querySelector<HTMLElement>('.mi-title'), word = title?.firstElementChild; if (!home || !title || !word || !word.textContent) continue; const { fontSize, fontWeight, fontFamily } = getComputedStyle(title), px = parseFloat(fontSize), at = within(word, home), font = `${fontWeight} SIZEpx ${fontFamily}`.replace('SIZEpx', 'SIZE'); if (at.w < 4) continue;
        pen.font = `${fontWeight} ${px}px ${fontFamily}`; const base = at.y + pen.measureText(word.textContent).fontBoundingBoxAscent, tall = px / unit, fine = Math.min(640, unit * scale * 1.2), name = `${i} ${word.textContent} ${font} ${tall.toFixed(4)} ${fine.toFixed(2)}`, one = sewn.get(name) ?? tailor.sew(word.textContent, font, tall, fine), where = spot({ x: at.x, y: base, w: 0, h: 0 }, 0.03); one.all.position.set(where.x, where.y, 0); made.set(name, one); titles.push([i, one, title]);
      }
      clear(made); for (const [i, one, title] of titles) { set.plain.add(one.all); set.titles[i] = one.all; title.setAttribute('data-sewn', ''); hidden.push(title); }
      set.cord.hang(all(1, 'photo', 0.045), set.plain); set.stack(all(3, 'cart', 0.076), all(3, 'blank', 0.10)[0] ?? null); set.roll.hang(all(3, 'sheet', HANG)[0] ?? null, all(3, 'art', HANG + 0.003)[0] ?? null, HANG, set.plain);
      const last = root(5), slot = last?.querySelector('[data-phone]'), seat = last && slot ? within(slot, last) : null; return { unit, mid, door: Math.min(W / H * 1.225 - 0.98, 1.62), phone: seat?.w ? { x: seat.x + seat.w / 2, y: seat.y + seat.h / 2, w: seat.w } : { x: W * 0.33, y: H * 0.5, w: W * 0.5 } };
    },
    drop: () => clear(),
  };
}
