import { useEffect, type RefObject } from 'react';
import { director } from '../lib/director';
import { LATE_MS, SHORT, SHORT_ON, knockFrom, panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';
import { onFreshStart } from '../lib/fresh-start';

/** 静かになってから、次に叩かれるまで（ミリ秒） */
const REST_MS = [22_000, 45_000] as const;
/** ほかの異変のすぐあとなら、少し待ってやり直す */
const RETRY_MS = [6000, 12_000] as const;
/** 遅れてきた 3 回目の強さ。数え残しだと気づくように、はっきり叩く */
const LATE_FORCE = 1.1;

/** 叩かれるもの。最後の問いかけの枠だけは、答えるのを邪魔しないように除く */
const CARDS = ':is(.card-3d-console, [data-shut], [data-knocks]):not([data-prodded], #ending *)';

/** 叩いた回数。ページを開いている間、2 階層目を行き来しても数え続ける */
let rounds = 0;
onFreshStart(() => { rounds = 0; });

/**
 * active の間、いま見ているページのカードのどれかが、ときどき内側から叩かれて跳ねる（調子と動きは lib/knocks.ts）。
 * いつも 3 回だが、SHORT_ON 度目だけは 2 回で止まり、残りの 1 回は、ずっとあとで別のカードから聞こえる。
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
    const wait = ([low, high]: readonly [number, number] = REST_MS) => {
      timer = window.setTimeout(knock, low + Math.random() * (high - low));
    };
    function knock() {
      const card = pick();
      if (!card) {
        // ほかに見えていなければ、次は同じカードでもよい。
        last = undefined;
        return wait(RETRY_MS);
      }
      if (!director.claim('plain')) return wait(RETRY_MS);
      last = card;
      rounds += 1;
      const short = rounds === SHORT_ON;
      const late = rounds === SHORT_ON + 1;
      stop = knockFrom(card, force => soundFX.playThump(late ? LATE_FORCE : force, panOf(card)),
        () => wait(short ? LATE_MS : REST_MS), late ? [0] : short ? SHORT : undefined);
    }
    wait();
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [rootRef, active]);
}
