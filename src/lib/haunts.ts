import type { HAUNT_WORDS } from '../content/omote/haunts';
import type { Locale } from '../content/interface-copy';
import { createMelt } from './melt';

type Words = (typeof HAUNT_WORDS)[Locale];
/** 途中で切り上げるときに呼ぶ。最後まで終わったあとに呼んでもよい */
type Stop = () => void;

interface Haunt {
  /** この変化が起きる所。無ければ、この項目では起こさない */
  spots: (item: HTMLElement) => HTMLElement[];
  start: (spot: HTMLElement, words: Words, brief: boolean) => Stop;
  /** 明かりがある間は起こさない。触れて塗られた黒塗りは、塗られたまま動かさない */
  darkOnly?: boolean;
}

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const all = (item: HTMLElement, selector: string) =>
  [...item.querySelectorAll<HTMLElement>(selector)].filter(spot => spot.offsetWidth > 24);

/** spot に別の言葉を ms の間だけ重ねる（見せ方は styles/omote-haunt.css） */
function show(spot: HTMLElement, text: string, ms: number): Stop {
  const stop = () => {
    window.clearTimeout(timer);
    delete spot.dataset.said;
  };
  const timer = window.setTimeout(stop, ms);
  spot.dataset.said = text;
  spot.style.setProperty('--said-for', `${ms}ms`);
  return stop;
}

/** 気づくかどうかの、ゆっくりした垂れ方（t は秒）。最後に全部が溶けるとき（meltAt）より、ずっと遅い */
const ooze = (t: number) => ({ drop: (27 * t * t) / (t + 7), faded: 0 });

/** 途中まで溶けて、しばらくそのままでいてから、何もなかったように這い上がって戻る */
function sag(spot: HTMLElement, depth: number): Stop {
  const [down, hold, up] = [depth, 0.7, 1.1];
  const melt = createMelt(spot);
  const from = performance.now();
  let frame = 0;
  const tick = (at: number) => {
    const t = (at - from) / 1000;
    if (t > down + hold + up) {
      melt.remove();
      return;
    }
    melt.draw(ooze(t < down ? t : t < down + hold ? depth : depth * (1 - (t - down - hold) / up)));
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    melt.remove();
  };
}

/** 明かりがある間は、言葉がすり替わるのを、見間違いかと思うくらい一瞬にする */
const GLIMPSE_MS = 420;

/** 文の幅の見積もり（文字の大きさに対する倍率）。英字は、日本語や中国語のほぼ半分 */
export const emsOf = (text: string) => [...text].reduce((sum, letter) => sum + (letter > '\u2e80' ? 1 : 0.52), 0);

/** 黒塗りの下（または札）に、words のどれかを見せる。黒塗りからはみ出す言葉は選ばない。brief なら一瞬だけ */
export function say(spot: HTMLElement, words: readonly string[], brief = false): Stop {
  if (spot.matches('.omote-lock')) return show(spot, pick(words), brief ? GLIMPSE_MS : 2800);
  const size = parseFloat(getComputedStyle(spot).fontSize);
  const fitting = words.filter(text => emsOf(text) * size <= spot.offsetWidth);
  return show(spot, pick(fitting.length ? fitting.slice(-4) : words.slice(0, 1)), brief ? GLIMPSE_MS : 2200);
}

const play = (spot: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): Stop => {
  const animation = spot.animate(frames, options);
  return () => animation.cancel();
};

export const HAUNTS = {
  /** 黒塗りがまぶたのように開いて、下に書いてある言葉が見える */
  word: {
    darkOnly: true,
    spots: item => all(item, '.omote-ink'),
    start: (spot, { under }) => say(spot, under),
  },
  /** 黒塗りが溶けて垂れる */
  drip: { darkOnly: true, spots: item => all(item, '.omote-ink'), start: spot => sag(spot, 4.6) },
  /** 札の言葉が変わる */
  lock: { spots: item => all(item, '.omote-lock'), start: (spot, { lock }, brief) => say(spot, lock, brief) },
  /** 絵の中のものが、暗くなりながら近づいてきて、急に元へ戻る */
  near: {
    spots: item => all(item, 'img'),
    start: spot => play(spot, [
      { transform: 'scale(1)', filter: 'brightness(1)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
      { transform: 'scale(1.7)', filter: 'brightness(0.22) contrast(1.3)', offset: 0.86 },
      { transform: 'scale(1.74)', filter: 'brightness(0.2) contrast(1.3)' },
    ], { duration: 4200 }),
  },
  /** 絵が溶けかけて、戻る */
  sag: { spots: item => all(item, 'img'), start: spot => sag(spot, 5.6) },
  /** モザイクの下を、何かが這っていって、引き返す */
  crawl: {
    spots: item => all(item, '[data-mosaic]'),
    start(spot) {
      const cells = [...spot.children] as HTMLElement[];
      const cols = cells.length / 2;
      const stops = cells.map((cell, i) => {
        const col = i % cols;
        const lit = { opacity: 1, background: 'var(--c-accent)', transform: `translateY(${i < cols ? -3 : 3}px)` };
        const still = { opacity: getComputedStyle(cell).opacity, background: 'var(--c-ink)', transform: 'none' };
        const crossing = (delay: number) => play(cell, [still, lit, still], { duration: 420, delay, easing: 'ease-in-out' });
        const out = crossing(col * 95);
        const back = crossing(cols * 95 + 700 + (cols - col) * 38);
        return () => { out(); back(); };
      });
      return () => stops.forEach(stop => stop());
    },
  },
} satisfies Record<string, Haunt>;

export type HauntId = keyof typeof HAUNTS;

/** item で起こせる変化から 1 つ選んで起こす。直前と同じ変化（last）は続けない。brief なら、言葉は一瞬だけすり替わる */
export function haunt(item: HTMLElement, words: Words, brief: boolean, last?: HauntId) {
  const ready = (Object.keys(HAUNTS) as HauntId[])
    .filter(id => id !== last && !(brief && (HAUNTS[id] as Haunt).darkOnly))
    .map(id => ({ id, spots: HAUNTS[id].spots(item) }))
    .filter(({ spots }) => spots.length);
  if (!ready.length) return { id: last, stop: () => {} };
  const { id, spots } = pick(ready);
  return { id, stop: HAUNTS[id].start(pick(spots), words, brief) };
}
