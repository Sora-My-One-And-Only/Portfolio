import { useEffect, useRef, type FC, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { createDecay } from '../../lib/decay-shader';
import { pulseNow } from '../../lib/heart-clock';
import { isCalm } from '../../lib/omote';

/** 細部まで描いても粗さと区別がつかないので、画面より小さく描いて引き伸ばす（重くなるのを防ぐ） */
const SCALE = 0.7;
const FRAME_MS = 1000 / 30;

/**
 * 問い詰められている間、画面の端から広がる暗がりと汚れ（描き方は lib/decay-shader.ts）。
 * 読んだり押したりの邪魔はしない。ヘッダーまで覆えるよう、body の直下に出す。
 */
export const Decay: FC<{
  /** 0〜1 */
  rage: number;
  /** 汚さずに残す場所 */
  focusRef: RefObject<HTMLElement | null>;
}> = ({ rage, focusRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(rage);
  const shock = useRef(0);

  useEffect(() => {
    target.current = rage;
    shock.current = isCalm() ? 0 : 1;
  }, [rage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const decay = canvas && createDecay(canvas);
    if (!canvas || !decay) return;
    const calm = isCalm();
    let frame = 0;
    let before = performance.now();
    let now = 0;
    let shown = 0;

    const tick = (at: number) => {
      frame = requestAnimationFrame(tick);
      const passed = Math.min(0.1, (at - before) / 1000);
      if (passed * 1000 < FRAME_MS - 2) return;
      before = at;
      now += passed;
      // 一気には広がらず、質問を読んでいる間もじわじわ進む。
      shown += (target.current - shown) * (calm ? 1 : 1 - Math.exp(-passed * 1.1));
      shock.current = Math.max(0, shock.current - passed / 0.32);

      // 画面より縦に長い（styles/omote-veil.css）ので、箱の大きさから決める。
      const width = Math.round(canvas.clientWidth * SCALE);
      const height = Math.round(canvas.clientHeight * SCALE);
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      const box = focusRef.current?.getBoundingClientRect();
      decay.draw({
        size: [width, height],
        focus: box ? [(box.left + box.width / 2) * SCALE, height - (box.top + box.height / 2) * SCALE] : [width / 2, height / 2],
        clear: box ? [box.width * 0.5 * SCALE, Math.max(60, box.height * 0.5) * SCALE] : [width / 3, height / 6],
        time: calm ? 0 : now, rage: shown, shock: shock.current ** 2,
        beat: calm ? 0.4 : pulseNow(at),
        dark: document.documentElement.classList.contains('dark') ? 1 : 0,
      });
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      decay.dispose();
    };
  }, [focusRef]);

  return createPortal(<canvas ref={canvasRef} className="omote-decay" aria-hidden="true" />, document.body);
};
