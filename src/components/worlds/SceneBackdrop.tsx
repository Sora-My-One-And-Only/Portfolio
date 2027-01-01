import { compactGraphics } from '../../lib/graphics';
import { useEffect, useEffectEvent, useRef, useState, type FC, type RefObject } from 'react';
import { RETRY_MS, STEADY_MS } from '../../lib/lost-canvas';
import { runScene, type Runner, type SceneSpec, type Staged } from '../../lib/scene/runner';

/**
 * 世界のページのうしろに、ずっと留まる景色。スクロールに合わせて奥へ進む。
 * still は、作品や記事のページを開いている間の、止まっている場所（章の番号）。トップページでは null。
 * onPulse は、合図（走査）が出るたびに呼ばれる。
 * 描けない端末では何も描かず、世界の地の色だけを見せる（html の data-scene が off になる）。
 * 途中で描けなくなっても（端末が描く機能を取り上げた・絵が届かなかったなど）、作り直す。1 度の失敗で、ずっと真っ暗なままにしない。
 * data-scene は、描けている間だけ on。まだ届いていない間は付かないので、景色の明るさを当てにした文字は、CSS で仮の地を敷く（styles/world.css の --bare）
 */
export const SceneBackdrop: FC<{ spec: SceneSpec | Staged; still: number | null; runner?: RefObject<Runner | null>; onPulse?: () => void }> = ({ spec, still, runner, onPulse }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const place = useRef(still);
  const [ready, setReady] = useState(false);
  const thread = 'run' in spec && (spec.thread?.preferred || compactGraphics()) && typeof Worker !== 'undefined'
    && typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function'
    && location.protocol !== 'file:' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? spec.thread : undefined;
  const [local, setLocal] = useState(() => !!thread?.wide && matchMedia(thread.wide).matches);
  const parallel = !local && thread;
  /** 作り直すときは、キャンバスごと替える（取り上げられたキャンバスには、二度と描けない） */
  const [life, setLife] = useState(0);
  const failures = useRef(0);
  place.current = still;
  const pulsed = useEffectEvent(() => onPulse?.());

  useEffect(() => {
    if (!thread?.wide) return;
    const query = matchMedia(thread.wide);
    const change = () => setLocal(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, [thread]);

  useEffect(() => {
    const root = document.documentElement;
    let [active, retry, steady] = [true, 0, 0];
    const fail = (error: unknown) => {
      if (!active) return;
      active = false;
      setReady(false);
      window.clearTimeout(steady);
      delete root.dataset.scene;
      if (parallel) {
        console.warn('Retrying scene locally', error);
        setLocal(true);
        return;
      }
      const wait = RETRY_MS[failures.current++];
      // はじめから WebGL が使えない端末では、待っても変わらない
      if (wait === undefined || (life === 0 && error instanceof Error && /webgl/i.test(error.message))) {
        root.dataset.scene = 'off';
        console.warn('Scene unavailable', error);
        return;
      }
      retry = window.setTimeout(() => setLife(n => n + 1), wait);
    };
    const [canvas, stay] = [ref.current!, () => place.current];
    const show = () => {
      if (!active) return;
      root.dataset.scene = 'on';
      setReady(true);
      steady = window.setTimeout(() => { failures.current = 0; }, STEADY_MS);
    };
    // 初期化時に同期的に失敗する GPU でも、本文やナビゲーションを残す。
    let made: Runner | null = null;
    try {
      made = parallel ? parallel.run(canvas, stay, fail, show) : 'run' in spec ? spec.run(canvas, stay, fail, show) : runScene(canvas, spec, stay, fail, show, () => pulsed());
    } catch (error) {
      fail(error);
    }
    if (runner) runner.current = made;
    return () => {
      active = false;
      window.clearTimeout(retry);
      window.clearTimeout(steady);
      made?.stop();
      if (runner) runner.current = null;
      delete root.dataset.scene;
    };
  }, [spec, runner, parallel, life]);

  return <canvas key={parallel ? 'thread' : life} ref={ref} aria-hidden="true" className="world-scene" style={{ opacity: ready ? 1 : 0 }} />;
};
