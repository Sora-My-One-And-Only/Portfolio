import { useEffect, useEffectEvent, useRef, type FC } from 'react';
import { GOLD, INK, Inked } from '../../../lib/ghost/ink';
import { watchView } from '../../../lib/in-view';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// まだ画面に入っていない絵を、開いた瞬間にまとめて描くと、入るときの絵が止まる。落ち着いてから、1 枚ずつ下ごしらえする
const waiting: (() => void)[] = [];
let timer = 0;
const next = () => { waiting.shift()?.(); timer = waiting.length ? window.setTimeout(next, 90) : 0; };
const soon = (work: () => void) => { waiting.push(work); timer ||= window.setTimeout(next, 900); };

/**
 * 筆で書く絵。画面に入ると、書いた順に現れる。draw には、画布の大きさ（CSS の px）に合わせて、筆の運びだけを書く。
 * reach を渡すと、そこまでで筆を止める（指したら、続きを書く、という使い方をする）。
 */
export const GhostInk: FC<{
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** 絵が変わったことを知らせる名前。替わると、はじめから書き直す */
  name?: string;
  ms?: number;
  delay?: number;
  reach?: number;
  dyes?: readonly (readonly number[])[];
  className?: string;
}> = ({ draw, name = '', ms = 900, delay = 0, reach = 1, dyes = [INK, GOLD], className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ share: 0, goal: 0, raf: 0, seen: false, sheet: null as Inked | null });
  const goal = useRef(reach);
  goal.current = reach;
  const paint = useEffectEvent((ctx: CanvasRenderingContext2D, w: number, h: number) => draw(ctx, w, h));
  const colours = useEffectEvent(() => dyes);
  const pace = useEffectEvent(() => ms);

  const run = useEffectEvent(() => {
    const s = state.current;
    cancelAnimationFrame(s.raf);
    let last = performance.now();
    const step = (now: number) => {
      const by = (now - last) / pace();
      last = now;
      const way = goal.current - s.share;
      s.share = calm || Math.abs(way) <= by ? goal.current : s.share + Math.sign(way) * by;
      s.sheet?.to(s.share);
      if (s.share !== goal.current) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  });

  useEffect(() => {
    const canvas = ref.current!, s = state.current;
    let timer = 0, size = '';
    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, scale = Math.min(2, devicePixelRatio || 1, Math.sqrt(2_400_000 / Math.max(1, w * h)));
      if (!w || !h || size === `${w}x${h}`) return;
      size = `${w}x${h}`;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const back = document.createElement('canvas');
      [back.width, back.height] = [canvas.width, canvas.height];
      const ctx = back.getContext('2d', { willReadFrequently: true })!;
      ctx.scale(scale, scale);
      paint(ctx, w, h);
      s.sheet = new Inked(ctx, canvas.getContext('2d')!, colours());
      s.sheet.to(s.share);
    };
    s.share = 0;
    const box = new ResizeObserver(() => (s.seen ? fit() : soon(fit)));
    box.observe(canvas);
    const view = watchView(entry => {
      if (!entry.isIntersecting || s.seen) return;
      s.seen = true;
      fit();
      timer = window.setTimeout(run, calm ? 0 : delay);
    }, { threshold: 0.2 });
    s.seen = false;
    view.observe(canvas);
    return () => { box.disconnect(); view.disconnect(); clearTimeout(timer); cancelAnimationFrame(s.raf); };
  }, [name, delay]);
  useEffect(() => { if (state.current.seen) run(); }, [reach]);

  return <canvas ref={ref} aria-hidden="true" className={`gh-ink ${className}`} />;
};
