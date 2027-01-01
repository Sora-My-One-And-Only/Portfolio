import { compactGraphics } from '../../../lib/graphics';
import { useEffect, useRef, type FC } from 'react';
import { brush, Inked } from '../../../lib/ghost/ink';
import { watchView } from '../../../lib/in-view';

const lite = compactGraphics();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 壁を横切る、太い刷毛の一払い。dye が替わると、次の色を、上から払い直す。刷毛の跡は 1 度だけ作り、色だけを入れ替える */
export const GhostBand: FC<{ dye: readonly number[]; className?: string }> = ({ dye, className = '' }) => {
  const faces = useRef<(HTMLCanvasElement | null)[]>([]);
  const state = useRef({ sheets: [] as Inked[], front: 0, raf: 0, dye, seen: false });
  state.current.dye = dye;

  const sweep = () => {
    const s = state.current;
    if (!s.sheets.length || !s.seen) return;
    cancelAnimationFrame(s.raf);
    s.front = 1 - s.front;
    const [next, old] = [s.sheets[s.front], s.sheets[1 - s.front]], from = performance.now();
    faces.current[s.front]!.style.zIndex = '1';
    faces.current[1 - s.front]!.style.zIndex = '0';
    next.to(0);
    next.tint(s.dye);
    const step = (now: number) => {
      const x = calm ? 1 : Math.min(1, (now - from) / 780);
      // 刷毛は、勢いよく入って、終わりで抜ける
      next.to(x < 0.5 ? 2 * x * x * 0.9 + 0.1 * x : 1 - (1 - x) ** 2 * 1.9);
      if (x < 1) s.raf = requestAnimationFrame(step);
      else { next.to(1); old.to(0); }
    };
    s.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    const s = state.current, face = faces.current[0]!;
    const make = () => {
      const w = Math.min(lite ? 680 : 1700, Math.round(face.clientWidth * (lite ? 0.8 : 1))), h = Math.round(face.clientHeight * w / (face.clientWidth || 1));
      if (!w || !h || (face.width === w && face.height === h && s.sheets.length)) return;
      const back = document.createElement('canvas');
      [back.width, back.height] = [w, h];
      const ctx = back.getContext('2d', { willReadFrequently: true })!;
      // 薄い絵の具を 3 度重ねて、刷毛の筋に濃淡を付ける
      for (const [i, from] of [0.02, -0.5, 0.3].entries()) brush(ctx, { path: [[-w * 0.06, h * (0.6 + i * 0.012), 0.9], [w * 0.2, h * 0.5, 1], [w * 0.62, h * 0.47, 1], [w * 1.08, h * (0.4 + i * 0.01), 0.94]], wide: h * (0.86 - i * 0.03), dry: 0.92, from, seed: 4 + i * 9, tone: 0.42 });
      let map: ReturnType<Inked['prepared']> | undefined;
      s.sheets = [0, 1].map(i => {
        const canvas = faces.current[i]!;
        [canvas.width, canvas.height] = [w, h];
        const face = canvas.getContext('2d')!;
        // 刷毛の順番と濃度は共通。次の色を描く画素だけを別に持つ。
        if (map) return new Inked({ ...map, out: face.createImageData(w, h) }, face);
        const layer = new Inked(ctx, face, [s.dye]);
        map = layer.prepared();
        return layer;
      });
      sweep();
    };
    const box = new ResizeObserver(make);
    box.observe(face);
    const view = watchView(entry => { if (entry.isIntersecting && !s.seen) { s.seen = true; sweep(); } }, { threshold: 0.25 });
    view.observe(face);
    return () => { box.disconnect(); view.disconnect(); cancelAnimationFrame(s.raf); s.sheets = []; };
  }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else sweep(); }, [dye]);

  return <div className={`gh-band ${className}`} aria-hidden="true">{[0, 1].map(i => <canvas key={i} ref={el => { faces.current[i] = el; }} />)}</div>;
};
