import { useEffect, type RefObject } from 'react';
import { disturb } from '../lib/disarray';
import { CHAPTERS, isCalm } from '../lib/omote';

/** 次に乱すまでの間（ミリ秒）。明かりがある間は、少し控える */
const REST_MS = { lit: [12_000, 24_000], dark: [5000, 11_000] } as const;
/** 同時に乱しておく所の数。どこを見ても乱れている、にはしない */
const MOST = 2;
/** 目を向けている範囲。画面の高さに対する割合で、ここに入ったら見られたとみなす */
const GAZE = [0.36, 0.62] as const;
/** 見られてから戻るまで。乱れていたことに気づけるだけの間を置く */
const NOTICE_MS = 420;
const CHECK_MS = 120;

/** 章ごとの、前置きと本文の並び */
const UNITS = CHAPTERS.map(id => `#${id} > div > *`).join();

/**
 * active の間（dark なら回数を増やして）、画面に出ていない所の並びをときどき乱しておき、訪問者が目を向けると元に戻す（乱れ方は lib/disarray.ts）。
 * 目を向けたとみなすのは、画面の中ほどまで来たとき・マウスを重ねたとき・キーボードで選んだとき。
 * 別の窓を見ている間は、画面に出ている所も 1 つだけ乱しておき、戻ってきたら直す。動きを減らす設定の人には起こさない。
 */
export function useDisarray(rootRef: RefObject<HTMLElement | null>, active: boolean, dark: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    /** 乱した所と、元に戻す処理 */
    const loose = new Map<HTMLElement, (snap: boolean) => void>();
    const noticed = new Map<HTMLElement, number>();
    let away = false;
    let timer = 0;

    const notice = (unit: HTMLElement) => {
      if (!loose.has(unit) || noticed.has(unit)) return;
      noticed.set(unit, window.setTimeout(() => {
        loose.get(unit)?.(true);
        loose.delete(unit);
        noticed.delete(unit);
      }, NOTICE_MS));
    };
    const mess = (visible: boolean) => {
      if (loose.size >= MOST) return;
      const ready = [...root.querySelectorAll<HTMLElement>(UNITS)].filter((unit) => {
        const { top, bottom, height } = unit.getBoundingClientRect();
        return height > 0 && !loose.has(unit) && (bottom > 0 && top < window.innerHeight) === visible;
      });
      const unit = ready[Math.floor(Math.random() * ready.length)];
      if (unit) loose.set(unit, disturb(unit));
    };
    const [low, high] = REST_MS[dark ? 'dark' : 'lit'];
    const wait = () => {
      timer = window.setTimeout(() => {
        mess(false);
        wait();
      }, low + Math.random() * (high - low));
    };
    wait();

    const watch = window.setInterval(() => {
      if (away) return;
      loose.forEach((_, unit) => {
        const { top, bottom } = unit.getBoundingClientRect();
        if (bottom > window.innerHeight * GAZE[0] && top < window.innerHeight * GAZE[1]) notice(unit);
      });
    }, CHECK_MS);

    const touch = ({ target }: Event) => {
      const unit = target instanceof Element ? target.closest<HTMLElement>(UNITS) : null;
      if (unit) notice(unit);
    };
    const leave = () => {
      away = true;
      mess(true);
    };
    // 窓を選び直さなくても、送ったり動かしたりしていれば、見ているとみなす。
    const back = () => { away = false; };
    const move = (event: PointerEvent) => {
      if (!event.movementX && !event.movementY) return;
      back();
      touch(event);
    };
    window.addEventListener('blur', leave);
    window.addEventListener('focus', back);
    window.addEventListener('scroll', back, { passive: true });
    window.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('focusin', touch);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(watch);
      noticed.forEach(id => window.clearTimeout(id));
      loose.forEach(restore => restore(false));
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', back);
      window.removeEventListener('scroll', back);
      window.removeEventListener('pointermove', move);
      root.removeEventListener('focusin', touch);
    };
  }, [rootRef, active, dark]);
}
