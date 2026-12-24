import { useEffect } from 'react';
import { BREATHING, breathOf } from '../lib/audio/breathing';
import type { OmoteHum } from '../lib/audio/omote-hum';
import { preload } from '../lib/audio/samples';
import { oddDepth } from '../lib/odd-depth';
import { atCover } from '../lib/omote';

/** これだけスクロールが止まっていたら、息が落ち着き始める（ミリ秒）。読んでいる人の耳元で、いつまでも続けない */
const REST_AFTER = 12000;
/** 1 息ごとに、いまの深さへ近づく割合。一気に下りても、少しずつ荒くなる */
const CATCH_UP = 0.35;
/** 落ち着くときと、また動き出したときの、1 息ごとの増減 */
const SETTLE = 0.62;
const RETURN = 0.3;
/** 鳴らしていない間に、見に行く間隔（ミリ秒） */
const LOOK_MS = 900;

/**
 * 曲がおかしくなり始める所（lib/odd-depth.ts）から聞こえ始め、奥へ進むほど急ぐ、訪問者自身の息。
 * 立ち止まると静まって消え、また進むと戻る。表紙と、別のタブを見ている間は鳴らさない。
 */
export function useBreathing(hum: OmoteHum, on: boolean, searching: boolean) {
  useEffect(() => {
    if (!on) return;
    let timer = 0;
    let movedAt = performance.now();
    let haste = 0;
    let presence = 0;
    let loaded = false;
    const next = () => {
      const depth = atCover() || document.hidden ? 0 : oddDepth(searching ? 'searching' : 'plain');
      if (!loaded && !atCover()) {
        loaded = true;
        preload([BREATHING]);
      }
      const resting = !depth || performance.now() - movedAt > REST_AFTER;
      presence = resting ? presence * SETTLE : Math.min(1, presence + RETURN);
      haste += (depth * presence - haste) * CATCH_UP;
      const breath = breathOf(haste, Math.random() * 2 - 1);
      const heard = depth > 0 && presence > 0.12;
      if (heard) hum.breathe({ ...breath, level: breath.level * presence });
      timer = window.setTimeout(next, heard ? breath.period * 1000 : LOOK_MS);
    };
    const move = () => { movedAt = performance.now(); };
    window.addEventListener('scroll', move, { passive: true });
    timer = window.setTimeout(next, LOOK_MS);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', move);
    };
  }, [hum, on, searching]);
}
