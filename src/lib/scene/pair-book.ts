import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { EASE } from './pair-curtain';
import type { Figure } from './pair-dolls';
import { carried, crestAt, onScreen } from './pair-ground';
import type { Moment } from './runner';

/**
 * 連絡先の丘のうしろに隠れた、説教好きの本。指すと、めがねの上からこちらを見て、押すと飛び出し、
 * 頼んでもいない「仲よくする方法」を、押すたびに 1 章ずつ読み上げる（言葉は content/world-words/pair.ts）
 */

/** 読み上げる章の数 */
export const LECTURES = 6;
/** 立っている章の場所・丘の番号・沈む深さ（m）・読んでいる秒数・言い終えて、帰るまでの秒数 */
const HOME = 4.55, HILL = 1, DEEP = { rest: 0.31, peek: 0.24, over: 0.13 }, READS = 1.9, STAYS = 12, HOP = 0.4;
/** 口の動き。1 つが 0.13 秒 */
const MOUTH = ['half', 'wide', 'half', 'shut', 'wide', 'half', 'wide', 'wide', 'shut', 'half', 'wide', 'half', 'shut', 'wide', 'half'];

export function bookAct() {
  const hits = poked('book', 'hop', 'talk');
  let out = false, was = false, hopped = -1e6, spoke = -1e6, told = 0, deep = DEEP.rest;
  let pin: readonly [number, number] | null = null, mouth: readonly [number, number] | null = null;
  tell('book', '');
  return {
    pins: () => ({ book: pin, say: mouth }),
    step(now: number, delta: number, moment: Moment): Figure[] {
      const { aspect, chapter } = moment, presses = hits();
      pin = mouth = null;
      if (chapter < 3.6 || chapter > 4.98) {
        out = was = false;
        tell('book', '');
        return [];
      }
      // 左へ寄って、右に吹き出しの場所を空ける。次の章が上がってくる前に、読むのをやめて帰る
      const m = 2 * Math.min(0.30, 0.13 + aspect * 0.12), x = -aspect * (aspect < 1.15 ? 0.56 : 0.50) + carried(HILL, -1, moment, HOME), leaves = chapter > (aspect < 0.8 ? 4.92 : 4.8);
      if (presses && !leaves) {
        was = out; out = true;
        hopped = spoke = now;
        // 1 つめから順に。最後まで読んだら、はじめに戻る
        tell('book', `${++told} ${(told - 1) % LECTURES}`);
        soundFX.playEgg('hop', { pan: -0.2, rate: 0.86 });
        soundFX.playEgg('talk', { pan: -0.2, wait: 0.24 });
      }
      const over = isPointed('book');
      if (out && (leaves || (now - spoke > STAYS && !over))) { was = true; out = false; hopped = now; tell('book', ''); }
      const goal = over ? DEEP.over : calm || (now + 1.2) % 6.4 < 2.4 ? DEEP.peek : DEEP.rest;
      deep += (goal - deep) * (calm ? 1 : 1 - Math.exp(-delta * 7));
      const crest = crestAt(x, HILL, -1, moment) - 0.012, t = calm ? 1 : Math.min(1, (now - hopped) / HOP), levels = (up: boolean) => (up ? crest : crest - deep * m);
      const y = levels(was) + (levels(out) - levels(was)) * EASE.smooth(t) + Math.sin(Math.PI * t) * (was === out ? 0.10 : 0.34) * m;
      const age = now - spoke, reads = out && t === 1 && age < READS && !calm, landed = now - hopped - HOP;
      const cell = !out ? 'shut' : t < 1 ? 'half' : reads ? MOUTH[Math.floor(age / 0.13) % MOUTH.length] : age < READS + 2.6 || over ? 'point' : 'shut';
      const plop = calm || landed < 0 || landed > 1.5 ? 0 : Math.exp(-landed * 7) * Math.cos(landed * 18), nod = calm ? 0 : reads ? 0.035 * Math.sin(now * 9) : 0.014 * Math.sin(now * 1.5);
      const hidden = !out && (t === 1 || t > 0.6) || (out && !was && t < 0.42), pose = { size: m / 2, turn: nod, squash: [1 + 0.09 * plop, 1 - 0.11 * plop + (reads ? 0.02 * Math.sin(now * 24) : 0)] as const };
      const [px, py] = onScreen(x, y, aspect), figures: Figure[] = [];
      if (!hidden) {
        figures.push({ sprite: { cell: 'shade', at: onScreen(x + 0.02 * m, crest + 0.004, aspect), size: m / 2 * 1.25, alpha: 0.5 * Math.max(0.2, 1 - (y - crest) / m * 2) } });
        figures.push({ sprite: { ...pose, cell: `book-${cell}`, at: [px + 0.007 / aspect, py - 0.008], alpha: 0.24, tint: [0.08, 0.03, 0.03] } });
      }
      figures.push({ sprite: { ...pose, cell: `book-${cell}`, at: [px, py] }, ...(hidden && { den: [HILL, -1] as const }) });
      if (t < 1 || reads || plop || (out && !calm) || Math.abs(goal - deep) > 0.004) keepDrawing();
      if (leaves) return figures;
      pin = onScreen(x, hidden ? crest + (0.5 - deep) * m / 2 : y + 0.24 * m, aspect);
      mouth = onScreen(x + 0.40 * m, crest + 0.27 * m, aspect);
      return figures;
    },
  };
}
export type Book = ReturnType<typeof bookAct>;
