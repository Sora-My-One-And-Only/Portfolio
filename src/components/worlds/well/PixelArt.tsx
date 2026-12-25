import { useEffect, useRef, type FC } from 'react';

/** 1 文字が 1 ドットの絵。色は、文字ごとに colors から取る（ない文字は透明） */
export const PixelArt: FC<{ rows: readonly string[]; colors: Record<string, string>; className?: string }> = ({ rows, colors, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    [canvas.width, canvas.height] = [rows[0].length, rows.length];
    const pen = canvas.getContext('2d')!;
    rows.forEach((row, y) => [...row].forEach((letter, x) => {
      if (!colors[letter]) return;
      pen.fillStyle = colors[letter];
      pen.fillRect(x, y, 1, 1);
    }));
  }, [rows, colors]);
  return <canvas ref={ref} aria-hidden="true" className={`wl-art ${className}`} />;
};
