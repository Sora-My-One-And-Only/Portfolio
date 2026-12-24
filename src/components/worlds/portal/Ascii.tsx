import { useEffect, useState, type FC } from 'react';

/** 暗い所から明るい所へ並べた文字 */
const INK = ' .,:;i1tfLCG08@';
const COLUMNS = 118;
const cache = new Map<string, string>();

/** 絵を、文字の並びに写す（古い端末の、文字だけで描いた絵） */
async function letters(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const rows = Math.round(COLUMNS * image.naturalHeight / image.naturalWidth * 0.5);
  const paper = document.createElement('canvas');
  [paper.width, paper.height] = [COLUMNS, rows];
  const pen = paper.getContext('2d', { willReadFrequently: true })!;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(image, 0, 0, COLUMNS, rows);
  const { data } = pen.getImageData(0, 0, COLUMNS, rows);
  const tones = Array.from({ length: COLUMNS * rows }, (_, i) => data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11);
  // 暗い絵でも形が見えるよう、いちばん暗い所と明るい所に合わせて広げる
  const order = [...tones].sort((a, b) => a - b), [low, high] = [order[Math.floor(order.length * 0.04)], order[Math.floor(order.length * 0.97)]];
  const text = tones.map(tone => INK[Math.min(INK.length - 1, Math.max(0, Math.floor(((tone - low) / Math.max(1, high - low)) ** 0.8 * INK.length)))]).join('');
  return Array.from({ length: rows }, (_, row) => text.slice(row * COLUMNS, (row + 1) * COLUMNS)).join('\n');
}

export const Ascii: FC<{ src: string }> = ({ src }) => {
  const [art, setArt] = useState(() => cache.get(src) ?? '');
  useEffect(() => {
    let alive = true;
    const known = cache.get(src);
    if (known) { setArt(known); return; }
    letters(src).then(made => { cache.set(src, made); if (alive) setArt(made); }).catch(() => {});
    return () => { alive = false; };
  }, [src]);
  return <pre className="pt-ascii" aria-hidden="true">{art}</pre>;
};
