import { useEffect } from 'react';
import type { OmoteHum } from '../lib/audio/omote-hum';
import { atCover } from '../lib/omote';
import { createBag } from '../lib/shuffle';

/**
 * 低い音の奥で、ときどき起きること。run：誰かが走っていく / stir：床のきしみ・物が落ちる音など / call：遠くの声。
 * 別々に数えると重なって騒がしくなるので、1 本の順番から 1 つずつ起こす。間隔は秒で、忘れたころに聞こえるように毎回変える。
 */
const EVENTS = ['stir', 'call', 'stir', 'run', 'call'] as const;
const FIRST = [20, 40] as const;
const NEXT = [55, 120] as const;
/** 表紙では、うさぎとの話を邪魔しないよう何も鳴らさず、本文へ進むのを待つ */
const RETRY = [10, 20] as const;

const wait = ([low, high]: readonly [number, number]) => (low + Math.random() * (high - low)) * 1000;

export function useOmoteEvents(hum: OmoteHum, on: boolean) {
  useEffect(() => {
    if (!on) return;
    const next = createBag(EVENTS);
    let timer = 0;
    const later = (range: readonly [number, number]) => {
      timer = window.setTimeout(() => {
        if (atCover()) return later(RETRY);
        hum[next()]();
        later(NEXT);
      }, wait(range));
    };
    later(FIRST);
    return () => window.clearTimeout(timer);
  }, [hum, on]);
}
