import { useEffect, type RefObject } from 'react';
import { CRYING } from '../lib/audio/ghost-girl';
import { preload } from '../lib/audio/samples';
import { thump } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { CRY_MS, CRY_WAIT_MS, POUNDINGS } from '../lib/pounding';
import { soundFX } from '../lib/sound';

/** 最後の問いを断り続けている間、箱が向こう側から叩かれて揺れ、泣き声がする。何回断ったか（level）で変わる（中身は lib/pounding.ts） */
export function usePounding(cardRef: RefObject<HTMLElement | null>, level: number) {
  useEffect(() => {
    const card = cardRef.current;
    const plan = POUNDINGS[level - 1];
    if (!card || !plan) return;
    // 泣き始めるのは先だが、そのときに途切れないよう読み込んでおく。
    preload([CRYING]);
    const calm = isCalm();
    const quiet = new AbortController();
    let nth = 0;
    let knocking = 0;
    let crying = 0;

    const knock = () => {
      if (!document.hidden) {
        soundFX.playThump(plan.force, Math.random() - 0.5);
        if (!calm) thump(card, plan.force, nth);
      }
      nth += 1;
      // 機械のように聞こえないよう、間を少し揺らす。
      knocking = window.setTimeout(knock, nth % plan.knocks ? plan.beat * (0.9 + Math.random() * 0.2) : plan.rest);
    };
    const cry = () => {
      if (!document.hidden) soundFX.playCry(plan.cry, quiet.signal);
      crying = window.setTimeout(cry, CRY_MS + Math.random() * 1500);
    };
    if (plan.knocks) knocking = window.setTimeout(knock, plan.wait);
    if (plan.cry) crying = window.setTimeout(cry, CRY_WAIT_MS);
    return () => {
      window.clearTimeout(knocking);
      window.clearTimeout(crying);
      quiet.abort();
    };
  }, [cardRef, level]);
}
