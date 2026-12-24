import { useEffect, useEffectEvent, type RefObject } from 'react';
import { director } from '../lib/director';
import { onFreshStart } from '../lib/fresh-start';
import { panOf, thump } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { ring, scrawl } from '../lib/pencil';
import { createBoard } from '../lib/pencil-board';
import { createBag } from '../lib/shuffle';
import { soundFX } from '../lib/sound';
import { createTear } from '../lib/tear';

/** 反応した見出し。どれも、ページを開いている間に 1 回だけ */
const poked = new Set<string>();
onFreshStart(() => poked.clear());

type Poke = (title: HTMLElement, x: number, y: number) => void;
/** 押した所に、だれかが印を付けて、しばらくして消していく */
const circled: Poke = title => {
  const board = createBoard(title, 26);
  const { offsetWidth, offsetHeight } = title;
  // 見出しの箱は横いっぱいなので、文字のある幅だけを囲む。
  const text = document.createRange();
  text.selectNodeContents(document.createTreeWalker(title, NodeFilter.SHOW_TEXT).nextNode() ?? title);
  const width = Math.min(offsetWidth, text.getBoundingClientRect().width);
  soundFX.playPencil(900, 0.6, panOf(title));
  const fade = board.draw([{ points: ring(width / 2, offsetHeight / 2, width / 2 + 14, offsetHeight / 2 + 8, 1.9), ms: 900, colour: 'red', width: 2.4 }]);
  fade(1800, 6500);
  window.setTimeout(() => board.remove(), 8600);
};
const crossed: Poke = (title, x) => {
  const board = createBoard(title, 26);
  const width = Math.min(title.offsetWidth * 0.5, 200);
  soundFX.playPencil(620, 0.8, panOf(title));
  const fade = board.draw([{ points: scrawl({ x: Math.max(0, x - width / 2), y: title.offsetHeight * 0.2, width, height: title.offsetHeight * 0.6 }, 9), ms: 620, width: 2.8 }]);
  fade(1400, 5200);
  window.setTimeout(() => board.remove(), 7000);
};
const ripped: Poke = (title, _, y) => {
  const tear = createTear(title, 6);
  soundFX.playCrackle(0.5, panOf(title));
  tear.burst(y / title.offsetHeight, 46, 900, tear.remove);
};
/** 内側から、同じ所を叩き返される */
const answered: Poke = title => [900, 1250, 1600].forEach((at, i) => window.setTimeout(() => {
  soundFX.playThump(0.5 + i * 0.12, panOf(title));
  thump(title, 0.7, i);
}, at));
const next = createBag<Poke>([circled, ripped, answered, crossed]);

/** 章の見出しを押すと、章ごとに違う反応が 1 回だけある。異変に触れた人か、名前を探している人にだけ（ready） */
export function useHeadingPokes(rootRef: RefObject<HTMLElement | null>, active: boolean, ready: () => boolean) {
  const isReady = useEffectEvent(ready);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const onClick = ({ target, clientX, clientY }: MouseEvent) => {
      const title = target instanceof Element ? target.closest<HTMLElement>('.omote-chapter-head h2') : null;
      const id = title?.closest('section')?.id;
      if (!title || !id || poked.has(id) || !isReady()) return;
      poked.add(id);
      director.note('slight');
      const { left, top } = title.getBoundingClientRect();
      next()(title, clientX - left, clientY - top);
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [rootRef, active]);
}
