import { useEffect, type RefObject } from 'react';
import { knockFrom, panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';

/** 静かになってから、次に叩かれるまで（ミリ秒） */
const REST_MS = [30_000, 65_000] as const;
/** 叩き終わったあと、別のカードが叩き返してくる割合と、それまでの間 */
const REPLY_CHANCE = 0.15;
const REPLY_MS = 900;

/** 叩かれるもの。最後の問いかけの枠だけは、答えるのを邪魔しないように除く */
const CARDS = ':is(.card-3d-console, [data-shut], [data-knocks]):not([data-prodded], #ending *)';

/**
 * active の間、いま見ているページのカードのどれかが、ときどき内側から叩かれて跳ねる（調子と動きは lib/knocks.ts）。
 * 画面に半分以上見えているものだけを選ぶ。2 階層目を開いている間は、その中のカードだけにする。動きを減らす設定の人には起こさない。
 */
export function useCardKnocks(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || isCalm()) return;
    let timer = 0;
    let last: HTMLElement | undefined;
    let stop = () => {};

    const pick = () => {
      if (document.hidden) return;
      const page = rootRef.current?.querySelector('.omote-sheet') ?? rootRef.current;
      const cards = [...page?.querySelectorAll<HTMLElement>(CARDS) ?? []].filter((card) => {
        const { top, bottom, height } = card.getBoundingClientRect();
        // 並びが乱れている間（lib/disarray.ts）は、位置の指定がぶつかるので除く。
        return card !== last && !card.style.translate && height > 0
          && Math.min(bottom, window.innerHeight) - Math.max(top, 0) > height / 2;
      });
      return cards[Math.floor(Math.random() * cards.length)];
    };
    const knock = (replying: boolean) => {
      const card = pick();
      // 直前と同じカードは続けない。ほかに見えていなければ、次は同じカードでもよい。
      last = card;
      if (!card) return wait();
      stop = knockFrom(card, force => soundFX.playThump(force, panOf(card)), () => {
        if (!replying && Math.random() < REPLY_CHANCE) timer = window.setTimeout(() => knock(true), REPLY_MS);
        else wait();
      });
    };
    const wait = () => {
      timer = window.setTimeout(() => knock(false), REST_MS[0] + Math.random() * (REST_MS[1] - REST_MS[0]));
    };
    wait();
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [rootRef, active]);
}
