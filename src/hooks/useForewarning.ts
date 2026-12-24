import { useEffect, useEffectEvent } from 'react';
import { FOREWARNING } from '../content/omote/forewarning';
import { director } from '../lib/director';
import { BUZZ_AFTER, BUZZ_GAP_MS, WAIT_FOR_THIRD_MS, WARN_AFTER, buzz } from '../lib/forewarning';
import { FLICKERS } from '../lib/lamp';
import { atCover, isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';
import type { useRabbitVoice } from './useRabbitVoice';
import { onFreshStart } from '../lib/fresh-start';

/** 割れたあとの、もう無いはずの明かりの音の大きさ */
const DEAD_LEVEL = 0.2;
/** 話せなかったときや、ほかの異変のすぐあとは、少し待ってやり直す */
const RETRY_MS = 7000;

/** どこまで進んだか。2 階層目に入ったり出たりしても、続きから始める。ページを開いている間に 1 回だけ */
let state: 'before' | 'warned' | 'over' = 'before';
onFreshStart(() => { state = 'before'; });

/** 名前を探している人（active）に、うさぎが「明かりが三回鳴ったら」と言っておき、あとで二回だけ鳴らす（中身は lib/forewarning.ts） */
export function useForewarning(active: boolean, voice: ReturnType<typeof useRabbitVoice>) {
  const tell = useEffectEvent(() => voice.reply(FOREWARNING, false, true));
  useEffect(() => {
    if (!active || state === 'over' || isCalm()) return;
    let timer = 0;
    const later = ([low, high]: readonly [number, number], act: () => void) => {
      timer = window.setTimeout(act, low + Math.random() * (high - low));
    };
    const retry = (act: () => void) => later([RETRY_MS, RETRY_MS], act);
    const ring = () => { if (!buzz()) void soundFX.playLamp(FLICKERS.double.sound, DEAD_LEVEL); };
    const ringTwice = () => {
      if (document.hidden || atCover() || !director.claim('plain')) return retry(ringTwice);
      state = 'over';
      director.hush(WAIT_FOR_THIRD_MS);
      ring();
      timer = window.setTimeout(ring, BUZZ_GAP_MS);
    };
    const warn = () => {
      if (document.hidden || atCover() || !tell()) return retry(warn);
      state = 'warned';
      later(BUZZ_AFTER, ringTwice);
    };
    if (state === 'before') later(WARN_AFTER, warn);
    else later(BUZZ_AFTER, ringTwice);
    return () => window.clearTimeout(timer);
  }, [active]);
}
