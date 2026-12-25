import { useEffect, useRef, type FC } from 'react';

/** 文字の輪郭のうち、これより濃い所をドットにする（0〜255） */
const DARK = 112;

/**
 * 見出しを、どの言語でも、同じ大きさのドットの字にする。
 * 中国語のドットの書体は配られていないので、ふつうの書体を小さく描いて、濃い所だけを残す。rows は字の高さのドット数
 */
export const PixelText: FC<{ text: string; rows?: number }> = ({ text, rows = 22 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const { fontFamily, color } = getComputedStyle(canvas);
    const font = `700 ${rows}px ${fontFamily}`;
    let live = true;
    const draw = () => {
      if (!live) return;
      const pen = canvas.getContext('2d', { willReadFrequently: true })!;
      pen.font = font;
      canvas.width = Math.max(1, Math.ceil(pen.measureText(text).width) + 2);
      canvas.height = Math.ceil(rows * 1.24);
      pen.font = font;
      pen.textBaseline = 'middle';
      pen.fillStyle = color;
      pen.fillText(text, 1, canvas.height / 2 + 1);
      const dots = pen.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 3; i < dots.data.length; i += 4) dots.data[i] = dots.data[i] > DARK ? 255 : 0;
      pen.putImageData(dots, 0, 0);
    };
    draw();
    void document.fonts.load(font, text).then(draw, () => {});
    return () => { live = false; };
  }, [text, rows]);
  return <><span className="sr-only">{text}</span><canvas ref={ref} aria-hidden="true" className="wl-text" /></>;
};
