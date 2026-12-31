import { useEffect, useEffectEvent, useRef, useState, type FC, type RefObject } from 'react';
import { runScene, type Runner, type SceneSpec, type Staged } from '../../lib/scene/runner';

/** 途中で描けなくなったら、間を延ばしながら作り直す（ミリ秒）。続けてこれだけ失敗したら、景色なしで見せる */
const RETRY_MS = [500, 2500, 8000];
/** これだけ続けて描けたら、失敗の数を忘れる */
const STEADY_MS = 20_000;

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
  /** 作り直すときは、キャンバスごと替える（取り上げられたキャンバスには、二度と描けない） */
  const [life, setLife] = useState(0);
  const failures = useRef(0);
  place.current = still;
  const pulsed = useEffectEvent(() => onPulse?.());

  useEffect(() => {
    const root = document.documentElement;
    let [retry, steady, over] = [0, 0, false];
    const fail = (error: unknown) => {
      // 同じ景色の失敗は 1 度だけ数える。去ったあとに届いた失敗で、次の景色を止めない
      if (over) return;
      over = true;
      setReady(false);
      window.clearTimeout(steady);
      const wait = RETRY_MS[failures.current++];
      // はじめから WebGL が使えない端末では、待っても変わらない
      if (wait === undefined || (life === 0 && error instanceof Error && /webgl/i.test(error.message))) {
        root.dataset.scene = 'off';
        console.warn('Scene unavailable', error);
        return;
      }
      delete root.dataset.scene;
      retry = window.setTimeout(() => setLife(n => n + 1), wait);
    };
    const [canvas, stay] = [ref.current!, () => place.current];
    const show = () => {
      root.dataset.scene = 'on';
      setReady(true);
      steady = window.setTimeout(() => { failures.current = 0; }, STEADY_MS);
    };
    const made = 'run' in spec ? spec.run(canvas, stay, fail, show) : runScene(canvas, spec, stay, fail, show, () => pulsed());
    if (runner) runner.current = made;
    return () => {
      over = true;
      window.clearTimeout(retry);
      window.clearTimeout(steady);
      made.stop();
      if (runner) runner.current = null;
      delete root.dataset.scene;
    };
  }, [spec, runner, life]);

  return <canvas key={life} ref={ref} aria-hidden="true" className="world-scene" style={{ opacity: ready ? 1 : 0 }} />;
};
