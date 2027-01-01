import { compactGraphics } from '../../lib/graphics';
import { useEffect, useRef, useState, type FC } from 'react';
import { worlds } from '../../lib/ident/catalog.js';
import { finest, modest } from '../../lib/ident/device.js';
import { loadMark } from '../../lib/ident/single.js';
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
  const [local, setLocal] = useState(false);
  // 昼夜を切り替えても、組み立て直して、もう一度現れたりしないよう、描くたびに読む
  const latest = useRef({ day, awaits });
  latest.current = { day, awaits };

  useEffect(() => {
    const canvas = ref.current!;
    const lite = compactGraphics();
    canvas.width = canvas.height = lite
      ? Math.max(256, Math.min(408, Math.round(canvas.clientWidth * 1.35)))
      : Math.max(480, Math.min(finest(), Math.round(canvas.clientWidth * (devicePixelRatio || 1) * 1.35)));
    const index = worlds.findIndex(entry => entry.key === world);
    // ワーカーの返事を待つ間は次の絵を積まない。失敗した画布は作り直して通常の描画へ。
    let worker: Worker | undefined;
    let busy = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!local && lite && !calm && modest() && location.protocol !== 'file:' &&
        typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof canvas.transferControlToOffscreen === 'function') {
      try { worker = new Worker(new URL('../../lib/ident/mark.worker.js', import.meta.url), { type: 'module' }); }
      catch { setLocal(true); return; }
    }
    const project = worker ? null : projector(canvas);
    let raf = 0;
    let clock = 0;
    const whole = latest.current.awaits;
    let last = 0;
    let visible = true;
    /** 標志が現れ終わるところ。標志の束（lib/ident/editions.js）が届くまでは、わからない */
    let rest = 0;
    let closed = false;
    const show = (time: number, idle = 0) => {
      try {
        if (worker) {
          if (!busy) { busy = true; worker.postMessage({ time, idle }); }
        } else {
          project!(index, time, 0, latest.current.day, idle);
          canvas.dataset.drawn = 'true';
        }
        return true;
      } catch (error) {
        console.warn('World mark unavailable', error);
        return false;
      }
    };
    /** 組み立てと、絵の読みこみが済んだか。済む前に描くと、済むまで画面が止まるので、その間は待つ */
    const built = () => {
      if (!rest) return false;
      if (!project) return true;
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
    const wake = () => { if (rest && visible && !closed && !raf) raf = requestAnimationFrame(loop); };
    /** 動きを減らす設定では、整った姿を 1 度だけ描く */
    const stand = () => {
      if (built()) show(rest);
      else raf = requestAnimationFrame(stand);
    };
    if (worker) {
      const retry = () => { if (!closed) setLocal(true); };
      worker.onmessage = ({ data }) => {
        if (closed) return;
        if (data.rest) { rest = data.rest; if (whole) clock = rest / BRISK; wake(); }
        else if (data.drawn) { busy = false; canvas.dataset.drawn = 'true'; }
        else retry();
      };
      worker.onerror = event => { event.preventDefault(); retry(); };
      worker.onmessageerror = retry;
      try {
        const surface = canvas.transferControlToOffscreen();
        worker.postMessage({ world, day: latest.current.day, surface }, [surface]);
      } catch { worker.terminate(); retry(); return; }
    }
    // 読み込み中や失敗したときに毎コマ空振りしない。閉じたあとの返事も捨てる。
    if (!worker) loadMark(world).then(() => {
      if (closed) return;
      rest = restOf(index);
      if (whole) clock = rest / BRISK;
      if (calm) raf = requestAnimationFrame(stand);
      else wake();
    }, (error: unknown) => { if (!closed) console.warn('World mark unavailable', error); });
    const view = watchView(entry => { visible = entry.isIntersecting; if (visible && !calm) wake(); });
    view.observe(canvas);
    if (!calm) document.addEventListener('visibilitychange', wake);
    return () => {
      closed = true;
      cancelAnimationFrame(raf);
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      worker?.terminate();
      project?.dispose();
    };
  }, [world, local]);

  return <canvas key={world + (local ? 'local' : 'auto')} ref={ref} aria-hidden="true" className={`world-mark ${className}`} />;
};
