import { useEffect, useEffectEvent, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { MISREADINGS } from '../content/omote/misreadings';
import { director } from '../lib/director';
import { dreadNow } from '../lib/dread';
import { leanCard, nextIllusion, passBy, plantMisread } from '../lib/illusions';
import { atCover, isCalm } from '../lib/omote';

/** 次の見まちがいまで（ミリ秒）。明かりがある間は、忘れたころにする */
const REST_MS = { lit: [26_000, 46_000], dark: [13_000, 25_000] } as const;
/** 画面に入ってから、元の言葉に戻るまで。1 度目は読めて、見直すと違っている長さ */
const GLANCE_MS = [950, 1500] as const;
/** 読まれないまま、これだけ経ったら戻す */
const UNREAD_MS = 45_000;
/** 目を向けている範囲。画面の高さに対する割合 */
const GAZE = [0.12, 0.8] as const;
const CHECK_MS = 100;
/** 傾いたカードを、これだけ送ったら戻す（px） */
const MOVED_PX = 120;

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low);

/**
 * 見まちがいかと思うくらいの変化を、ときどき起こす（種類は lib/illusions.ts）。
 * 明かりがある間は、鍵のかかった項目に触れた人か、名前を探している人（eager）にだけ起こす。動きを減らす設定の人には起こさない。
 * onMisread は、読みまちがいが元に戻ったとき。
 */
export function useIllusions(rootRef: RefObject<HTMLElement | null>, { active, eager, dark, locale, onMisread }: {
  active: boolean; eager: boolean; dark: boolean; locale: Locale; onMisread: () => void;
}) {
  const misread = useEffectEvent(onMisread);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const pointer = { x: -1, y: -1 };
    /** いま起きているものを、なかったことにする */
    let undo = () => {};
    let timer = 0;

    const begin = () => {
      undo();
      undo = () => {};
      if (!director.ready('slight')) return;
      const kind = nextIllusion();
      if (kind === 'pass') {
        const shade = passBy(root, pointer);
        undo = () => shade.remove();
        director.note('slight');
      } else if (kind === 'lean') {
        const lean = leanCard(root, pointer);
        if (!lean) return;
        const from = window.scrollY;
        const watch = new AbortController();
        const stop = () => {
          watch.abort();
          lean.cancel();
        };
        // よく見ようとマウスを重ねると、もう、まっすぐになっている。
        for (const name of ['pointerenter', 'focusin'] as const) lean.card.addEventListener(name, stop, { signal: watch.signal });
        window.addEventListener('scroll', () => { if (Math.abs(window.scrollY - from) > MOVED_PX) stop(); }, { passive: true, signal: watch.signal });
        undo = stop;
        director.note('slight');
      } else {
        const planted = plantMisread(root, MISREADINGS[locale]);
        if (!planted) return;
        const since = performance.now();
        let seen = 0;
        const check = window.setInterval(() => {
          const { top, bottom } = planted.place.getBoundingClientRect();
          const now = performance.now();
          if (!seen && bottom > window.innerHeight * GAZE[0] && top < window.innerHeight * GAZE[1]) seen = now + between(GLANCE_MS);
          if (!(seen && now >= seen) && now - since < UNREAD_MS) return;
          undo();
          if (seen) misread();
        }, CHECK_MS);
        undo = () => {
          window.clearInterval(check);
          planted.restore();
        };
        director.note('slight');
      }
    };
    const wait = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden && !atCover() && (eager || dreadNow() > 0)) begin();
        wait();
      }, between(REST_MS[dark ? 'dark' : 'lit']));
    };
    wait();
    const move = ({ clientX, clientY }: PointerEvent) => Object.assign(pointer, { x: clientX, y: clientY });
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      undo();
    };
  }, [rootRef, active, eager, dark, locale]);
}
