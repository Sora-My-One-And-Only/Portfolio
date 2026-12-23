import { createBag } from './shuffle';

/**
 * 「いま、見まちがえた？」と思わせる変化。故障のような動きも音も付けず、見直したときには、もう元に戻っている。
 * misread：見えていない所の言葉を 1 つ、よく似た言葉に替えておく / lean：カードが、気づかないほどゆっくり傾く /
 * pass：目の端を、何かが通る
 */
export type Illusion = 'misread' | 'lean' | 'pass';
export const nextIllusion = createBag<Illusion>(['misread', 'lean', 'pass']);

type Word = readonly [string, string];

/** 連絡先・リンク・題名・鍵のかかった項目と、読み上げのための文には、手を加えない */
const PLACES = '#about, #works, #analysis';
const KEEP = 'a, h1, h2, input, textarea, [data-shut], .sr-only, [aria-hidden="true"]';
/** 見えていない所のうち、もうすぐ読まれそうな範囲。画面の高さに対する倍率 */
const SOON = 1.6;

/** 文の中の言葉を 1 つだけ、よく似た言葉に替える。替えられる言葉がなければ undefined */
export function misreadIn(text: string, words: readonly Word[], pick = Math.random): string | undefined {
  const hits = words.flatMap(([word, wrong]) => {
    // 英語は、別の単語の一部を替えてしまわないようにする。
    const at = /^[a-z]/.test(word) ? text.search(new RegExp(`\\b${word}\\b`)) : text.indexOf(word);
    return at < 0 ? [] : [text.slice(0, at) + wrong + text.slice(at + word.length)];
  });
  return hits[Math.floor(pick() * hits.length)];
}

export interface Misread { place: HTMLElement; restore: () => void }

/** 画面のすぐ外にある文を 1 つ、読みまちがいに替えておく */
export function plantMisread(root: HTMLElement, words: readonly Word[]): Misread | undefined {
  const { innerHeight } = window;
  const ready: [Text, HTMLElement, string][] = [];
  for (const chapter of root.querySelectorAll<HTMLElement>(PLACES)) {
    const walker = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const place = node.parentElement;
      const wrong = place && !place.closest(KEEP) && misreadIn(node.data, words);
      if (!wrong) continue;
      const { top, bottom, height } = place.getBoundingClientRect();
      const near = bottom > -innerHeight * SOON && top < innerHeight * (1 + SOON);
      if (height > 0 && near && (bottom < 0 || top > innerHeight)) ready.push([node, place, wrong]);
    }
  }
  const chosen = ready[Math.floor(Math.random() * ready.length)];
  if (!chosen) return;
  const [node, place, wrong] = chosen;
  const right = node.data;
  const { height } = place.getBoundingClientRect();
  // その間に React が文を書き換えていたら（言語の切り替えなど）、新しい文を残す。
  const restore = () => { if (node.data === wrong) node.data = right; };
  node.data = wrong;
  if (Math.abs(place.getBoundingClientRect().height - height) > 1) {
    // 行が増えると、下の並びまで動いて、替えたことがわかってしまう。
    restore();
    return;
  }
  return { place, restore };
}

/** 傾ききるまで（ミリ秒）と、その角度。見ている間に動いたとは気づかず、傾いて見えるかどうかも迷うくらいにする */
const LEAN_MS = 15_000;
const LEAN_DEGREES = 0.9;

/** 見えているカードを 1 つ、ゆっくり傾ける。戻り値の cancel を呼ぶと、はじめから傾いていなかったように戻る */
export function leanCard(root: HTMLElement, pointer: { x: number; y: number }) {
  const cards = [...root.querySelectorAll<HTMLElement>('.card-3d-console')].filter((card) => {
    const { top, bottom, left, right, height } = card.getBoundingClientRect();
    const pointed = pointer.x >= left && pointer.x <= right && pointer.y >= top && pointer.y <= bottom;
    return height > 0 && !pointed && Math.min(bottom, window.innerHeight) - Math.max(top, 0) > height * 0.6;
  });
  const card = cards[Math.floor(Math.random() * cards.length)];
  if (!card) return;
  const turn = Math.random() < 0.5 ? LEAN_DEGREES : -LEAN_DEGREES;
  const tilt = card.animate([{ rotate: '0deg' }, { rotate: `${turn}deg` }], { duration: LEAN_MS, easing: 'ease-in-out', fill: 'forwards' });
  return { card, cancel: () => tilt.cancel() };
}

/** マウスから遠いほうの端に、人の背丈ほどの影をよぎらせる。見た目は styles/omote-illusions.css */
export function passBy(root: HTMLElement, pointer: { x: number }) {
  const shade = document.createElement('div');
  shade.className = 'omote-passer';
  shade.dataset.side = pointer.x > window.innerWidth / 2 ? 'left' : 'right';
  shade.setAttribute('aria-hidden', 'true');
  shade.addEventListener('animationend', () => shade.remove());
  root.append(shade);
  return shade;
}
