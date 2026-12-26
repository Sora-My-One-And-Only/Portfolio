import { useEffect, useState, type FC, type RefObject } from 'react';
import { brush } from '../../../lib/ghost/ink';
import { GhostInk } from './GhostInk';

/** 1 行の高さと、上下の余白（px）。CSS の .gh-contents button と同じ */
const [ROW, PAD] = [23, 11];
/** 消した印。字が読めるように細く、折り返した行ごとに引く */
function strike(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const rows = Math.max(1, Math.round((h - PAD * 2) / ROW));
  for (let k = 0; k < rows; k++) {
    const y = h / 2 + (k - (rows - 1) / 2) * ROW, end = k && k === rows - 1 ? 0.5 : 0.97;
    brush(ctx, { path: [[0, y + 2, 0.7], [w * end * 0.5, y - 1, 1], [w * end, y + 1, 0.5]], wide: 4.4, dry: 0.75, seed: seed + k * 5 + 3, when: [k / rows, (k + 1) / rows] });
  }
}

/** 記事の見出しの一覧。読み終えた見出しは、筆で消されていく（ゲーム分析の名札と、同じ決まり） */
export const GhostContents: FC<{ body: RefObject<HTMLDivElement | null>; stops: readonly string[]; label: string }> = ({ body, stops, label }) => {
  const [at, setAt] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const look = () => {
      raf = 0;
      const heads = [...body.current?.querySelectorAll('h3') ?? []], line = innerHeight * 0.42;
      const end = (body.current?.getBoundingClientRect().bottom ?? Infinity) < innerHeight * 0.9;
      setAt(end ? heads.length : heads.filter(one => one.getBoundingClientRect().top < line).length - 1);
    };
    const ask = () => { raf ||= requestAnimationFrame(look); };
    look();
    addEventListener('scroll', ask, { passive: true });
    return () => { removeEventListener('scroll', ask); cancelAnimationFrame(raf); };
  }, [body, stops.length]);
  return (
    <nav className="gh-contents" aria-label={label}>
      <h2>{label}</h2>
      <ol>
        {stops.map((stop, i) => (
          <li key={i} data-here={i === at || undefined}>
            <button type="button" onClick={() => body.current?.querySelectorAll('h3')[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{stop}</button>
            {i < at && <GhostInk className="gh-struck" ms={420} draw={(ctx, w, h) => strike(ctx, w, h, i)} />}
          </li>
        ))}
      </ol>
    </nav>
  );
};
