import { useEffect, useEffectEvent, useRef, useState, type FC, type RefObject } from 'react';
import { runScene, type Runner, type SceneSpec } from '../../lib/scene/runner';

/**
 * 世界のページのうしろに、ずっと留まる景色。スクロールに合わせて奥へ進む。
 * still は、作品や記事のページを開いている間の、止まっている場所（章の番号）。トップページでは null。
 * onPulse は、合図（走査）が出るたびに呼ばれる。
 * 描けない端末では何も描かず、世界の地の色だけを見せる（html の data-scene が off になる）
 */
export const SceneBackdrop: FC<{ spec: SceneSpec; still: number | null; runner?: RefObject<Runner | null>; onPulse?: () => void }> = ({ spec, still, runner, onPulse }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const place = useRef(still);
  const [ready, setReady] = useState(false);
  place.current = still;
  const pulsed = useEffectEvent(() => onPulse?.());

  useEffect(() => {
    const root = document.documentElement;
    const fail = (error: unknown) => {
      root.dataset.scene = 'off';
      setReady(false);
      console.warn('Scene unavailable', error);
    };
    const made = runScene(ref.current!, spec, () => place.current, fail, () => setReady(true), () => pulsed());
    if (runner) runner.current = made;
    return () => {
      made.stop();
      if (runner) runner.current = null;
      delete root.dataset.scene;
    };
  }, [spec, runner]);

  return <canvas ref={ref} aria-hidden="true" className="world-scene" style={{ opacity: ready ? 1 : 0 }} />;
};
