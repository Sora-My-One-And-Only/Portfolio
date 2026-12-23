import { useEffect, useEffectEvent, useState, useRef, type FC } from 'react';
import { createDripPainter } from '../../lib/drip-shader';
import { Drips as Rain, FIRST_DROP, dropGap } from '../../lib/drips';
import { NEAR_SECONDS } from '../../lib/melt';
import { atCover, isCalm } from '../../lib/omote';
import { soundFX } from '../../lib/sound';

/** これより細かく描いても、違いが分からない */
const MOST_SCALE = 1.5;

/**
 * 本文が溶けている間、画面そのものに落ちてきて張り付く、しずく（動きは lib/drips.ts、描き方は lib/drip-shader.ts）。
 * はじめは水のように透け、溶けた文字が混ざって、だんだん黒くなる。溶け終わるか、表紙に着くと、増えるのをやめて流れ落ちる。
 */
export const Drips: FC<{ pouring: boolean; /** 答え直すまでの間。false になったら、すぐ消す */ wet: boolean }> = ({ pouring, wet }) => {
  const [running, setRunning] = useState(false);
  if (pouring && !running) setRunning(true);
  if (!wet && running) setRunning(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stillPouring = useEffectEvent(() => pouring);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!running || !canvas || isCalm()) return;
    const painter = createDripPainter(canvas);
    if (!painter) return;
    const rain = new Rain();
    let frame = 0;
    let before = performance.now();
    let now = 0;

    const tick = (at: number) => {
      // 別のタブを見ている間の分を、戻ったときにまとめて降らせない。
      const passed = Math.min(0.05, (at - before) / 1000);
      // 溶ける速さ（hooks/useMelting.ts）とそろえるため、時刻のほうは、落としたコマの分も進める。
      now += Math.min(1, (at - before) / 1000);
      before = at;
      const [width, height] = [canvas.clientWidth, canvas.clientHeight];
      const scale = Math.min(MOST_SCALE, window.devicePixelRatio || 1);
      const size = [Math.round(width * scale), Math.round(height * scale)];
      if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;

      const more = stillPouring() && !atCover();
      const landed = rain.step(passed, width, height, more ? dropGap(now) : Infinity, !more);
      if (landed.length) soundFX.playDrip((landed[0].x / width) * 2 - 1, Math.min(1, landed[0].r / 13));
      painter.draw(rain.drops, scale, Math.min(1, Math.max(0, (now - FIRST_DROP) / (NEAR_SECONDS - FIRST_DROP))),
        document.documentElement.classList.contains('dark'));
      if (!stillPouring() && !rain.drops.length) setRunning(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      painter.dispose();
    };
  }, [running]);

  return running && <canvas ref={canvasRef} className="omote-drips" aria-hidden="true" />;
};
