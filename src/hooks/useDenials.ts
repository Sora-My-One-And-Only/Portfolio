import { useEffect, useEffectEvent, useRef } from 'react';
import { DENIALS, type Denial } from '../content/omote/omens';
import { atCover } from '../lib/omote';
import type { useRabbitVoice } from './useRabbitVoice';

/** 異変から、うさぎが何もなかったように話しかけてくるまで（ミリ秒） */
const AFTER_MS = 3200;
/** ほかの話の途中なら、終わるころにもう一度。何度も重なったら、あきらめる */
const RETRY_MS = 12_000;
const TRIES = 5;
/** 題名がこの数だけ塗られたら、もう一度言う */
const MANY = 4;

/**
 * 異変のあと、うさぎに「何も起きていない」と言わせる。戻り値を呼ぶと、少しして話す（同じことは 1 回だけ）。
 * 表紙では言わない。表紙のうさぎは、異変に触れずに、いつもの話を続ける。
 */
export function useDenials(active: boolean, voice: ReturnType<typeof useRabbitVoice>, stained: number) {
  const told = useRef(new Set<Denial>());
  const timers = useRef(new Set<number>());
  // 話すのは何秒もあとなので、そのときの場面を見て決める。
  const speak = useRef<(denial: Denial) => boolean>(() => false);
  useEffect(() => {
    speak.current = denial => active && !document.hidden && !atCover() && voice.reply(DENIALS[denial], false);
  });

  function later(denial: Denial, ms: number, left: number) {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      if (!speak.current(denial) && left > 1) later(denial, RETRY_MS, left - 1);
    }, ms);
    timers.current.add(timer);
  }
  function deny(denial: Denial) {
    if (told.current.has(denial)) return;
    told.current.add(denial);
    later(denial, AFTER_MS, TRIES);
  }

  const count = useEffectEvent((many: number) => {
    if (many > 0) deny('stain');
    if (many >= MANY) deny('stainAgain');
  });
  useEffect(() => count(stained), [stained]);
  useEffect(() => {
    const waiting = timers.current;
    return () => waiting.forEach(timer => window.clearTimeout(timer));
  }, []);
  return deny;
}
