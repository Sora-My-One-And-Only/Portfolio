import { useEffect, useRef, type FC } from 'react';
import { worlds } from '../../lib/ident/catalog.js';
import { projector } from '../../lib/ident/studio.js';
import type { WorldId } from '../../lib/worlds';

/** 描く間隔（標志の動きと同じ、毎秒 30 コマ） */
const FRAME_MS = 1000 / 30 - 1;
/** 動きを減らす設定の人に見せる形。標志の動きのうち、いちばん整って見える時点 */
const REST = 0.6;
/** 標志が現れるところは、入口と同じ速さ（1 回 2.5 秒の割合）で見せる */
const BRISK = 1 / 2500;
const FORMS_MS = 1300;
/** 整ったあとは、だんだんゆるめて、最後まで動かす。1 回りの長さと、ゆるむまでの間 */
const LOOP_MS = 4200;
const EASES_MS = 420;
const EASED = 1 - Math.exp(-(LOOP_MS - FORMS_MS) / EASES_MS);
/** ゆるんだあとの速さ。1 回りの終わりで、ちょうど 1 になるように決まる */
const GENTLE = (1 - BRISK * (FORMS_MS + EASES_MS * EASED)) / (LOOP_MS - FORMS_MS - EASES_MS * EASED);

/** 1 回りの中の時刻を、標志の時計（0〜1）に直す */
const markPhase = (ms: number) => {
  if (ms <= FORMS_MS) return ms * BRISK;
  const past = ms - FORMS_MS;
  return FORMS_MS * BRISK + GENTLE * past + (BRISK - GENTLE) * EASES_MS * (1 - Math.exp(-past / EASES_MS));
};

/**
 * その世界の標志を 1 つだけ見せる。標志の絵と動きは lib/ident が決めたものを、そのまま使う。
 * 動きは止めずに、ひとりでにくり返す：2 回目からは、いまの自分から、もう一度自分へ切り替わる。飾りなので、押しても何も起きない。
 */
export const WorldMark: FC<{ world: WorldId; day?: boolean; className?: string }> = ({ world, day = false, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    canvas.width = canvas.height = Math.max(480, Math.min(960, Math.round(canvas.clientWidth * (devicePixelRatio || 1) * 1.35)));
    const index = worlds.findIndex(entry => entry.key === world);
    const project = projector(canvas);
    let raf = 0;
    let start = 0;
    let last = 0;
    let visible = true;
    const show = (time: number, from: number) => {
      try {
        project(index, time, from, day);
        return true;
      } catch (error) {
        console.warn('World mark unavailable', error);
        return false;
      }
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      // 組み立てが済む前に描くと、済むまで画面が止まるので、その間は待つ
      if (!project.ready(index)) {
        project.prepare([index]);
        raf = requestAnimationFrame(loop);
        return;
      }
      start ||= now;
      if (now - last >= FRAME_MS) {
        last = now;
        const ms = now - start;
        if (!show(markPhase(ms % LOOP_MS), ms < LOOP_MS ? 0 : index)) return;
      }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) show(REST, 0);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !calm) wake(); });
    view.observe(canvas);
    if (!calm) document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(raf);
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      project.dispose();
    };
  }, [world, day]);

  return <canvas ref={ref} aria-hidden="true" className={`world-mark ${className}`} />;
};
