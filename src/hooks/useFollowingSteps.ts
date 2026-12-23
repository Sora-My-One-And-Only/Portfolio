import { useEffect, useEffectEvent } from 'react';
import type { Denial } from '../content/omote/omens';
import { dreadNow } from '../lib/dread';
import { claimOmen } from '../lib/omens';
import { atCover, isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';

/** 続けてこれだけ送ったら、足音がつき始める（px） */
const RUN_UP = 700;
/** 1 歩で進む長さ（px）と、次の 1 歩までの最短の間（ミリ秒） */
const STRIDE = 170;
const PACE_MS = 210;
/** 送るのが止まった、とみなすまで */
const STOP_MS = 260;
/** 少なくともこれだけ歩いてから止まった人にだけ、続きを聞かせる */
const ENOUGH = 4;
/** 止まったあとに続く足音。[止まってからの時刻, どれだけ近いか]。最後の 1 歩だけ、間を空けて、すぐそばで */
const AFTERWARDS = [[430, 0.45], [860, 0.6], [1290, 0.75], [2700, 1]] as const;

/** ページを送るのに合わせて、後ろで足音がする。止まっても、足音だけが何歩か近づいてくる。1 回だけ起きる */
export function useFollowingSteps(active: boolean, eager: boolean, deny: (denial: Denial) => void) {
  const denied = useEffectEvent(deny);
  useEffect(() => {
    if (!active || isCalm()) return;
    const timers: number[] = [];
    let latest = window.scrollY;
    let run = 0;
    let steps = 0;
    let walked = 0;
    let stepAt = 0;
    let following = false;
    let stop = 0;
    const settle = () => {
      run = 0;
      if (!following) return;
      following = false;
      if (steps < ENOUGH) return;
      window.removeEventListener('scroll', onScroll);
      AFTERWARDS.forEach(([ms, near]) => timers.push(window.setTimeout(() => soundFX.playStep(near), ms)));
      timers.push(window.setTimeout(() => denied('steps'), AFTERWARDS.at(-1)![0]));
    };
    function onScroll() {
      const moved = Math.abs(window.scrollY - latest);
      latest = window.scrollY;
      run += moved;
      window.clearTimeout(stop);
      stop = window.setTimeout(settle, STOP_MS);
      if (!following) {
        if (run < RUN_UP || atCover() || !(eager || dreadNow() > 0) || !claimOmen('steps')) return;
        following = true;
      }
      walked += moved;
      const now = performance.now();
      if (walked < STRIDE || now - stepAt < PACE_MS) return;
      walked = 0;
      stepAt = now;
      steps += 1;
      soundFX.playStep(0.25);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(stop);
      window.removeEventListener('scroll', onScroll);
      timers.forEach(timer => window.clearTimeout(timer));
    };
  }, [active, eager]);
}
