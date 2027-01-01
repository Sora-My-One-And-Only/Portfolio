import { backgroundJob } from '../../../lib/background-job';
import { illustrate, type Illustration, type InkJob } from '../../../lib/ghost/illustration';
import { compactGraphics } from '../../../lib/graphics';
import { useEffect, useEffectEvent, useRef, type FC } from 'react';
import { GOLD, INK, Inked, type InkMap } from '../../../lib/ghost/ink';
import { spare } from '../../../lib/ghost/spare';
import { watchView } from '../../../lib/in-view';

const lite = compactGraphics();
const prepare = backgroundJob<InkJob, InkMap>(() => new Worker(new URL('../../../lib/ghost/illustration.worker.ts', import.meta.url), { type: 'module' }));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 筆で書く絵。画面に入ると、書いた順に現れる。draw には、画布の大きさ（CSS の px）に合わせて、筆の運びだけを書く。
 * reach を渡すと、そこまでで筆を止める（指したら、続きを書く、という使い方をする）。
 */
export const GhostInk: FC<{
  draw: Illustration | ((ctx: CanvasRenderingContext2D, w: number, h: number) => void);
  /** 絵が変わったことを知らせる名前。替わると、はじめから書き直す */
  name?: string;
  ms?: number;
  delay?: number;
  reach?: number;
  dyes?: readonly (readonly number[])[];
  className?: string;
}> = ({ draw, name = '', ms = 900, delay = 0, reach = 1, dyes = [INK, GOLD], className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ share: 0, goal: 0, raf: 0, seen: false, visible: false, sheet: null as Inked | null });
  const goal = useRef(reach);
  goal.current = reach;
  const paint = useEffectEvent((ctx: CanvasRenderingContext2D, w: number, h: number) => typeof draw === 'function' ? draw(ctx, w, h) : illustrate(ctx, draw, w, h));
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
      if (!lite || s.visible) s.sheet?.to(s.share);
      if (s.share !== goal.current) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  });

  useEffect(() => {
    const canvas = ref.current!, s = state.current;
    let timer = 0, size = '', generation = 0;
    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, scale = Math.min(lite ? 1 : 2, devicePixelRatio || 1, Math.sqrt((lite ? 320_000 : 2_400_000) / Math.max(1, w * h)));
      if (!w || !h || size === `${w}x${h}`) return;
      size = `${w}x${h}`;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const version = ++generation;
      const finish = (map?: InkMap) => {
        if (version !== generation) return;
        const to = canvas.getContext('2d')!;
        s.sheet = map ? new Inked(map, to) : new Inked(local(), to, colours());
        if (!lite || s.visible) s.sheet.to(s.share);
      };
      const local = () => {
        const back = document.createElement('canvas');
        [back.width, back.height] = [canvas.width, canvas.height];
        const ctx = back.getContext('2d', { willReadFrequently: true })!;
        ctx.scale(scale, scale);
        paint(ctx, w, h);
        return ctx;
      };
      s.sheet = null;
      if (lite && typeof draw !== 'function' && typeof OffscreenCanvas !== 'undefined') {
        void prepare({ art: draw, w, h, scale, dyes: colours() }).then(finish);
      } else finish();
    };
    s.share = 0; s.sheet = null;
    let queued = false, leave = () => {};
    const box = new ResizeObserver(() => {
      if (s.seen && (!lite || s.visible)) fit();
      else if (!lite && !queued) { queued = true; leave = spare(fit); }
    });
    box.observe(canvas);
    const view = watchView(entry => {
      s.visible = entry.isIntersecting;
      if (!s.visible) return;
      // 見えない間も時間は進め、戻ったときにその時点の墨だけを写す。
      if (s.seen) { if (lite) { fit(); s.sheet?.to(s.share); } return; }
      s.seen = true;
      fit();
      timer = window.setTimeout(run, calm ? 0 : delay);
    }, { threshold: 0.2 });
    s.seen = false;
    view.observe(canvas);
    return () => {
      generation++;
      box.disconnect(); view.disconnect(); clearTimeout(timer); cancelAnimationFrame(s.raf);
      leave();
    };
  }, [name, delay]);
  useEffect(() => { if (state.current.seen) run(); }, [reach]);

  return <canvas ref={ref} aria-hidden="true" className={`gh-ink ${className}`} />;
};
