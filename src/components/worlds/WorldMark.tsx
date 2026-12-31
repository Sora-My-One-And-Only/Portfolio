import { useEffect, useRef, type FC } from 'react';
import { worlds } from '../../lib/ident/catalog.js';
import { finest } from '../../lib/ident/device.js';
import { load } from '../../lib/ident/editions.js';
import { projector, restOf } from '../../lib/ident/studio.js';
import type { Place } from '../../lib/worlds';
import { watchView } from '../../lib/in-view';

/** 描く間隔（標志の動きと同じ、毎秒 30 コマ） */
const FRAME_MS = 1000 / 30 - 1;
/** 標志が現れるところは、入口と同じ速さ（1 回 2.5 秒の割合）で見せる */
const BRISK = 1 / 2500;
/** 整ったあとは、だんだんゆるめて、そのまま動かし続ける。ゆるんだあとの速さと、ゆるむまでの間 */
const GENTLE = 1 / 6000;
const EASES_MS = 600;
/** 描く間が空いたとき（ほかのタブを見ていた・画面の外にあった）に、一度に進めてよい長さ */
const STEP_MS = 90;

/** 整ってから ms たつまでに、標志の時計が進む長さ */
const livedFor = (ms: number) => GENTLE * ms + (BRISK - GENTLE) * EASES_MS * (1 - Math.exp(-ms / EASES_MS));

/**
 * その世界の標志を 1 つだけ見せる。標志の絵と動きは lib/ident が決めたものを、そのまま使う。
 * 現れるのは、はじめの 1 回だけ。整ったあとは、その形のまま、とぎれずに動き続ける（現れるところを、くり返さない）。飾りなので、押しても何も起きない。
 */
export const WorldMark: FC<{
  world: Place;
  day?: boolean;
  className?: string;
  /** 飛んでくるうさぎが、この標志になる（lib/passage/landing.ts）。整った姿で始め、降りる（false になる）まで、そのまま待つ */
  awaits?: boolean;
}> = ({ world, day = false, className = '', awaits = false }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  // 昼夜を切り替えても、組み立て直して、もう一度現れたりしないよう、描くたびに読む
  const latest = useRef({ day, awaits });
  latest.current = { day, awaits };

  useEffect(() => {
    const canvas = ref.current!;
    canvas.width = canvas.height = Math.max(480, Math.min(finest(), Math.round(canvas.clientWidth * (devicePixelRatio || 1) * 1.35)));
    const index = worlds.findIndex(entry => entry.key === world);
    const project = projector(canvas);
    let raf = 0;
    let clock = 0;
    const whole = latest.current.awaits;
    let last = 0;
    let visible = true;
    /** 標志が現れ終わるところ。標志の束（lib/ident/editions.js）が届くまでは、わからない */
    let rest = 0;
    load().then(() => { rest = restOf(index); if (whole) clock = rest / BRISK; }, (error: unknown) => { console.warn('World mark unavailable', error); });
    const show = (time: number, idle = 0) => {
      try {
        project(index, time, 0, latest.current.day, idle);
        canvas.dataset.drawn = 'true';
        return true;
      } catch (error) {
        console.warn('World mark unavailable', error);
        return false;
      }
    };
    /** 組み立てと、絵の読みこみが済んだか。済む前に描くと、済むまで画面が止まるので、その間は待つ */
    const built = () => {
      if (!rest) return false;
      if (!project.ready(index)) project.prepare([index]);
      return project.ready(index);
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!built()) {
        raf = requestAnimationFrame(loop);
        return;
      }
      if (now - last >= FRAME_MS) {
        if (last && !latest.current.awaits) clock += Math.min(STEP_MS, now - last);
        last = now;
        if (!show(Math.min(rest, clock * BRISK), livedFor(Math.max(0, clock - rest / BRISK)))) return;
      }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    /** 動きを減らす設定では、整った姿を 1 度だけ描く */
    const stand = () => {
      if (built()) show(rest);
      else raf = requestAnimationFrame(stand);
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) stand();
    const view = watchView(entry => { visible = entry.isIntersecting; if (visible && !calm) wake(); });
    view.observe(canvas);
    if (!calm) document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(raf);
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      project.dispose();
    };
  }, [world]);

  return <canvas ref={ref} aria-hidden="true" className={`world-mark ${className}`} />;
};
