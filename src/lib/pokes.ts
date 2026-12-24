import { MILESTONES, POKES, type PokeMood } from '../content/omote/pokes';
import type { Locale } from '../content/interface-copy';
import { createBag } from './shuffle';

/**
 * 表紙のうさぎを押したときの、形の変わり方と返事の選び方。
 * はじめの数回は、ぬいぐるみらしい動きだけにする。続けて押すほど、ありえない形が混ざっていく。
 * 左目の S は、うさぎと一緒に動くだけで、ここでは出したり消したりしない（hooks/useRabbitGlitch.ts）。
 */
interface Shape {
  frames: Keyframe[];
  ms: number;
  origin?: string;
  /** 何コマに分けるか。なければ、なめらかに動かす */
  steps?: number;
  /** 水に映ったように、輪郭をゆがめる強さ（components/omote/PokeWarp.tsx） */
  warp?: number;
  /** 後ろから、同じ姿がいくつ出てくるか */
  twins?: number;
}

const HOLD = (transform: string, from: number, to: number): Keyframe[] => [{ transform, offset: from }, { transform, offset: to }];
const REST: Keyframe = { transform: 'none' };

export const SHAPES = {
  // ---- ぬいぐるみらしく ----
  jump: { ms: 620, origin: '50% 100%', frames: [REST, { transform: 'scale(1.12, 0.84)', offset: 0.16 }, { transform: 'translateY(-26%) scale(0.94, 1.08)', offset: 0.44 }, { transform: 'translateY(0) scale(1.1, 0.88)', offset: 0.72 }, REST] },
  squash: { ms: 560, origin: '50% 100%', frames: [REST, { transform: 'scale(1.3, 0.55)', offset: 0.22 }, { transform: 'scale(0.9, 1.14)', offset: 0.5 }, { transform: 'scale(1.05, 0.95)', offset: 0.74 }, REST] },
  wobble: { ms: 900, origin: '50% 100%', frames: [REST, ...[-15, 12, -8, 5, -2].map((turn, i) => ({ transform: `rotate(${turn}deg)`, offset: 0.14 + i * 0.16 })), REST] },
  lean: { ms: 1900, origin: '50% 90%', frames: [REST, ...HOLD('rotate(19deg) translateY(2%)', 0.24, 0.8), REST] },
  shiver: { ms: 620, frames: Array.from({ length: 15 }, (_, i) => (i === 14 ? REST : { transform: `translate(${i % 2 ? 2.4 : -2.4}%, ${i % 3 ? 0.6 : -0.6}%)` })) },
  spin: { ms: 760, frames: [REST, { transform: 'rotate(380deg) scale(0.92)', offset: 0.76 }, { transform: 'rotate(360deg)' }] },
  // ---- どこかおかしい ----
  stretch: { ms: 1500, origin: '50% 100%', frames: [REST, ...HOLD('scale(0.7, 1.75)', 0.6, 0.78), { transform: 'scale(1.16, 0.8)', offset: 0.88 }, REST] },
  thin: { ms: 1500, frames: [REST, ...HOLD('scaleX(0.035)', 0.26, 0.72), REST] },
  flip: { ms: 2300, frames: [REST, ...HOLD('rotate(180deg)', 0.05, 0.92), REST] },
  slide: { ms: 1300, steps: 9, frames: [REST, { transform: 'translateX(70vw)', offset: 0.42 }, { transform: 'translateX(-70vw)', offset: 0.43 }, REST] },
  ripple: { ms: 1700, warp: 46, frames: [REST, REST] },
  twins: { ms: 1500, twins: 4, frames: [REST, { transform: 'scale(0.96)', offset: 0.5 }, REST] },
  // ---- 見なかったことにしたい ----
  melt: { ms: 2600, origin: '50% 0%', warp: 30, frames: [REST, ...HOLD('scale(1.1, 1.62) skewX(3deg)', 0.72, 0.84), REST] },
  drop: { ms: 1900, frames: [REST, { transform: 'translateY(130vh) rotate(26deg)', offset: 0.34 }, { transform: 'translateY(-130vh)', offset: 0.35 }, { transform: 'translateY(-130vh)', offset: 0.62 }, { transform: 'translateY(4%) scale(1.08, 0.9)', offset: 0.88 }, REST] },
  grow: { ms: 2500, frames: [REST, ...HOLD('scale(2.3) translateY(4%)', 0.86, 0.93), REST] },
  snap: { ms: 1500, steps: 14, warp: 90, origin: '50% 62%', frames: [REST, { transform: 'rotate(-64deg) scale(1.1, 0.8)', offset: 0.2 }, { transform: 'rotate(96deg) scale(0.8, 1.3)', offset: 0.45 }, { transform: 'rotate(171deg)', offset: 0.7 }, { transform: 'rotate(171deg)', offset: 0.9 }, REST] },
} satisfies Record<string, Shape>;
export type ShapeId = keyof typeof SHAPES;

export const shapeOf = (id: ShapeId): Shape => SHAPES[id];

const SHAPES_IN: Record<PokeMood, ShapeId[]> = {
  soft: ['jump', 'squash', 'wobble', 'lean', 'shiver', 'spin'],
  odd: ['stretch', 'thin', 'flip', 'slide', 'ripple', 'twins'],
  dark: ['melt', 'drop', 'grow', 'snap'],
};

/** count は、ページを開いてから押した回数。plain は、まだ何も起きていない表紙か（いちばん怖いものは、まだ見せない） */
export function moodAt(count: number, plain: boolean, random = Math.random): PokeMood {
  if (count <= (plain ? 5 : 3)) return 'soft';
  const roll = random();
  if (!plain && count >= 10 && roll < 0.38) return 'dark';
  return roll < 0.78 ? 'odd' : 'soft';
}

const bags = <T,>(lists: Record<PokeMood, readonly T[]>) => ({ soft: createBag(lists.soft), odd: createBag(lists.odd), dark: createBag(lists.dark) });
const nextShape = bags(SHAPES_IN);
const nextLines = bags(POKES);

/** 2 回に 1 回ほどは、何も言わない。押すたびに話すと、話が進まなくなる */
const SPEAKS = 0.55;

/** 押されたときの形と返事を選ぶ。ever は、前に来たときの分も合わせた回数。busy なら、いま話していることを最後まで言わせる */
export function answerPoke(count: number, ever: number, plain: boolean, busy: boolean): { shape: ShapeId; lines: Record<Locale, string[]> | null } {
  const mood = moodAt(count, plain);
  const shape = nextShape[mood]();
  if (MILESTONES[ever]) return { shape, lines: MILESTONES[ever] };
  return { shape, lines: !busy && (count === 1 || Math.random() < SPEAKS) ? nextLines[mood]() : null };
}
