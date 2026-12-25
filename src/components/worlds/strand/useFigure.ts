import { useEffect, useRef, useState } from 'react';
import { runFigure, type Figure, type Make } from '../../../lib/holo/figure';

/** 画布に、立体映像を映す。shapes と pitches は、作り直さないもの（部品の外に置いた値）を渡す。描けない端末では broken になる */
export function useFigure(shapes: Record<string, Make>, pitches: Record<string, number>, first: string) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<Figure | null>(null);
  const [broken, setBroken] = useState(false);
  // はじめから、いまの形で現れる（別の形を通って組み替わると、待たされる）
  const start = useRef(first);
  useEffect(() => {
    const made = runFigure(canvas.current!, shapes, pitches, start.current, error => { setBroken(true); console.warn('Figure unavailable', error); });
    figure.current = made;
    return () => { made.stop(); figure.current = null; };
  }, [shapes, pitches]);
  return { canvas, figure, broken };
}
