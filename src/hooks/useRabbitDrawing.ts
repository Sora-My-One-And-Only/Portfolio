import { useEffect, useRef, type RefObject } from 'react';
import type { Drawing, Look } from '../lib/rabbit-fx';
import type { Gaze } from '../lib/rabbit-gaze';

/** 画布は、うさぎより横に 2 倍、縦に 1.5 倍広く取る（ずれた帯や、横へ伸びる線の分） */
export const SPREAD = { x: 2, y: 1.5 } as const;

/**
 * 画布に描く故障（lib/rabbit-fx/）を、kind の間だけ動かす。描き始めたら data-drawn を付け、いつもの SVG を隠す。
 * 落書きのライブラリごと、はじめて使う前に読み込み、シェーダーも組み立てておく。間に合わなければ、その回は何も起きない。
 */
export function useRabbitDrawing(rootRef: RefObject<HTMLElement | null>, canvasRef: RefObject<HTMLCanvasElement | null>, { kind, ms, letter, gaze, still }: {
  kind: Drawing | null; ms: number; letter: boolean; gaze: RefObject<Gaze>; still: boolean;
}) {
  const shown = useRef(letter);
  useEffect(() => { shown.current = letter; }, [letter]);
  useEffect(() => { if (!still) void import('../lib/rabbit-fx').then(({ prepare }) => prepare()).catch(() => {}); }, [still]);

  useEffect(() => {
    const [root, canvas] = [rootRef.current, canvasRef.current];
    const ctx = canvas?.getContext('2d');
    if (!kind || !root || !canvas || !ctx) return;
    let [frame, gone] = [0, false];
    const started = performance.now();
    void import('../lib/rabbit-fx').then(({ DRAWINGS }) => {
      if (gone) return;
      const size = root.clientWidth;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const [width, height] = [size * SPREAD.x, size * SPREAD.y];
      [canvas.width, canvas.height] = [Math.round(width * ratio), Math.round(height * ratio)];
      const style = getComputedStyle(root);
      const colour = (name: string) => style.getPropertyValue(name).trim();
      const look: Look = {
        ctx, width, height, ratio, unit: size / 120, left: (width - size) / 2, top: (height - size) / 2,
        ink: style.color, red: colour('--glitch-red'), cyan: colour('--glitch-cyan'),
        letter: () => shown.current, gaze: () => gaze.current,
      };
      const draw = DRAWINGS[kind](look);
      const step = (now: number) => {
        const passed = now - started;
        if (passed >= ms) return;
        draw(Math.max(0, passed) / ms, Math.max(0, passed) / 1000);
        root.dataset.drawn = kind;
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }).catch(() => {});
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      delete root.dataset.drawn;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [rootRef, canvasRef, kind, ms, gaze]);
}
