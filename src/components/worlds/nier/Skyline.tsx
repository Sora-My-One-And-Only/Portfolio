import { useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { assetUrl } from '../../../lib/asset-url';
import { watchView } from '../../../lib/in-view';
import { shortGame } from '../../../lib/short-game';
import { WorldCanvas, type Pen } from '../WorldCanvas';

const ARTICLES = frontArticles('nier');

/** 1 棟ごとの、高さ（並びの高さに対する割合）と、幅（ふつうの 1 棟が 1） */
const SHAPES = [[0.84, 1.16], [0.60, 0.92], [1, 1.04], [0.72, 0.86], [0.92, 1.12], [0.66, 0.90]], shape = (i: number) => SHAPES[i % SHAPES.length];
/** それぞれの棟の、左の端。最後は、並びの全部の幅 */
const EDGES = ARTICLES.reduce((all, _, i) => [...all, all[i] + shape(i)[1]], [0]), WHOLE = EDGES[ARTICLES.length];
/** 建物の幅のうち、窓のある面の割合。残りは、縦の看板 */
const FACE = 0.76;
/** 窓の細かさ：ふだんの紙色 → 色が付く → 倍 → 4 倍 → もとの絵 */
const FINE = [12, 12, 24, 48, 0], STEP = 0.06;
const PALE = [[93, 88, 73], [239, 233, 214]];

interface Tower { level: number; at: number; pictures: (HTMLCanvasElement | undefined)[] }

/** 1 棟分の面。記事の絵を縦長に切り取り、窓 1 つを 1 色で塗る */
function paint(image: HTMLImageElement, focus: string, level: number, w: number, h: number) {
  const one = document.createElement('canvas'), ctx = one.getContext('2d')!, [iw, ih] = [image.naturalWidth, image.naturalHeight];
  one.width = Math.round(w * 2); one.height = Math.round(h * 2);
  const cut = Math.min(iw, ih * w / h), from = (iw - cut) * (parseFloat(focus) || 50) / 100, cols = FINE[level];
  if (!cols) { ctx.drawImage(image, from, 0, cut, ih, 0, 0, one.width, one.height); return one; }
  const rows = Math.max(1, Math.round(cols * h / w * 0.8)), small = document.createElement('canvas'), pen = small.getContext('2d', { willReadFrequently: true })!;
  small.width = cols; small.height = rows; pen.imageSmoothingQuality = 'high';
  pen.drawImage(image, from, 0, cut, ih, 0, 0, cols, rows);
  const { data } = pen.getImageData(0, 0, cols, rows), [cw, ch] = [one.width / cols, one.height / rows], gap = level < 2 ? 0.17 : level < 3 ? 0.1 : 0.05;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const [r, g, b] = data.subarray((i + j * cols) * 4), light = Math.min(1, (r * 0.3 + g * 0.59 + b * 0.11) / 200);
    const rgb = level ? [r, g, b] : [r, g, b].map((v, n) => (PALE[0][n] + (PALE[1][n] - PALE[0][n]) * light) * 0.76 + v * 0.24);
    ctx.fillStyle = `rgb(${rgb.map(Math.round).join()})`;
    ctx.fillRect((i + gap) * cw, (j + gap * 0.8) * ch, cw * (1 - gap * 2), ch * (1 - gap * 1.6));
  }
  return one;
}

/**
 * 記事の街並み：1 本の記事が、1 棟の建物。窓の色が、そのまま記事の絵になっていて、指すと、窓が段々に細かくなり、もとの絵に戻る。
 * 縦の看板は、ゲームの名前。押せるのは、画布の上に重ねた、ふつうのボタン
 */
export const Skyline: FC<{ locale: Locale; now: number; onPick: (i: number) => void; onOpen: () => void }> = ({ locale, now, onPick, onOpen }) => {
  const [images, setImages] = useState<HTMLImageElement[]>([]), box = useRef<HTMLDivElement>(null), towers = useRef<Tower[]>(ARTICLES.map(() => ({ level: 0, at: 0, pictures: [] }))), size = useRef(''), born = useRef(0);
  // 絵は、この章に近づいてから読みこむ
  useEffect(() => {
    const near = watchView(entry => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const all = ARTICLES.map(one => Object.assign(new Image(), { src: assetUrl(one.cover) }));
      Promise.allSettled(all.map(one => one.decode())).then(() => setImages(all));
    }, { rootMargin: '70% 0%' });
    near.observe(box.current!);
    return () => near.disconnect();
  }, []);
  const draw = ({ ctx, w, h, t, dt }: Pen) => {
    if (!images.length) return;
    const key = `${w}x${h}`, unit = w / WHOLE, [dx, dy] = [unit * 0.055, unit * 0.067], floor = h - 1;
    if (size.current !== key) { size.current = key; towers.current.forEach(one => { one.pictures = []; }); }
    if (dt) born.current += dt;
    const grown = dt || born.current ? born.current : 9;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, floor); ctx.clip();
    towers.current.forEach((one, i) => {
      const goal = i === now ? 4 : 0;
      if (!dt) one.level = goal; else if (one.level !== goal && t - one.at > STEP) { one.level += Math.sign(goal - one.level); one.at = t; }
      const [high, broad] = shape(i), wide = broad * unit, slim = wide * 0.84, full = high * (h - dy - 14), k = Math.min(1, Math.max(0, (grown - 0.08 - i * 0.055) / 0.5)), rows = 9;
      // 下から、階ごとに積み上がる
      const tall = Math.min(full, Math.ceil(k * rows) / rows * full), x = EDGES[i] * unit + (wide - slim) / 2 + dx / 2, y = floor - tall - one.level * 2.6, face = slim * FACE;
      if (tall <= 0) return;
      ctx.fillStyle = '#dcd6c3'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx, y - dy); ctx.lineTo(x - dx, floor); ctx.lineTo(x, floor); ctx.fill();
      ctx.fillStyle = '#f2eede'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx, y - dy); ctx.lineTo(x - dx + slim, y - dy); ctx.lineTo(x + slim, y); ctx.fill();
      ctx.fillStyle = one.level ? '#45413a' : '#bdb69f'; ctx.fillRect(x, y, slim, tall + 20);
      const picture = one.pictures[one.level] ??= paint(images[i], ARTICLES[i].focus ?? '50%', one.level, face, full);
      ctx.drawImage(picture, x + slim * 0.02, y + slim * 0.02, face, full);
    });
    ctx.restore();
    ctx.fillStyle = '#45413a'; ctx.fillRect(0, floor, w, 1);
  };
  return (
    <div className="ni-skyline" ref={box} data-clear data-scroll-strip>
      <div className="ni-street">
        <WorldCanvas draw={draw} />
        <ul style={{ gridTemplateColumns: ARTICLES.map((_, i) => `minmax(0, ${shape(i)[1]}fr)`).join(' ') }}>
          {ARTICLES.map((one, i) => (
            <li key={one.id} style={{ '--tall': shape(i)[0], '--broad': shape(i)[1] / WHOLE } as CSSProperties}>
              <button type="button" aria-current={i === now || undefined} onPointerEnter={event => { if (event.pointerType === 'mouse') onPick(i); }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) onPick(i); }} onClick={() => (i === now ? onOpen() : onPick(i))}><span>{shortGame(one.game[locale])}</span></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
