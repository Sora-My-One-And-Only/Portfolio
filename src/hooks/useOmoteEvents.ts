import { useEffect } from 'react';
import type { OmoteHum } from '../lib/audio/omote-hum';
import { director } from '../lib/director';
import { oddDepth } from '../lib/odd-depth';
import { atCover } from '../lib/omote';
import { createBag } from '../lib/shuffle';

/**
 * 低い音の奥で、ときどき起きること。run：誰かが走っていく / stir：床のきしみ・物が落ちる音など / call：遠くの声 / laugh：後ろの笑い声。
 * 女の子の短い言葉は、ここでは鳴らさない（訪問者が何かしたときだけ話す。hooks/useGirlVoice.ts）。
 * 別々に数えると重なって騒がしくなるので、1 本の順番から 1 つずつ起こす。間隔は秒で、忘れたころに聞こえるように毎回変える。
 * 明かりがある間は、曲がおかしくなり始める所（lib/odd-depth.ts）より上では起こさない。作品を見に来た人の邪魔にならないよう、割れたあとよりずっと間を空ける。
 */
const LIT = { kinds: ['stir', 'laugh', 'stir', 'call', 'run'], first: [45, 80], next: [100, 190] } as const;
const DARK = { kinds: ['stir', 'call', 'stir', 'run'], first: [20, 40], next: [55, 120] } as const;
/** 表紙では、うさぎとの話を邪魔しないよう何も鳴らさず、本文へ進むのを待つ。ほかの異変のすぐあとも待つ（lib/director.ts） */
const RETRY = [10, 20] as const;

const wait = ([low, high]: readonly [number, number]) => (low + Math.random() * (high - low)) * 1000;

export function useOmoteEvents(hum: OmoteHum, on: boolean, haunted: boolean, searching: boolean) {
  useEffect(() => {
    if (!on) return;
    const { kinds, first, next: gap } = haunted ? DARK : LIT;
    const next = createBag<typeof kinds[number]>(kinds);
    let timer = 0;
    const later = (range: readonly [number, number]) => {
      timer = window.setTimeout(() => {
        const early = !haunted && !oddDepth(searching ? 'searching' : 'plain');
        if (atCover() || early || !director.claim('plain')) return later(RETRY);
        hum[next()]();
        later(gap);
      }, wait(range));
    };
    later(first);
    return () => window.clearTimeout(timer);
  }, [hum, on, haunted, searching]);
}
