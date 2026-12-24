import { useEffect, useRef, type FC } from 'react';
import { worlds } from '../../lib/ident/catalog.js';
import { projector } from '../../lib/ident/studio.js';
import { soundFX } from '../../lib/sound';
import type { WorldId } from '../../lib/worlds';

/** 現れるまでの長さと、描く間隔（標志の動きと同じ、毎秒 30 コマ） */
const ENTER_MS = 1500;
const FRAME_MS = 1000 / 30 - 1;
/** 現れ終わった形。標志の動きのうち、いちばん整って見える時点 */
const REST = 0.6;

/** 現れたあと、同じ標志のまま、どう動かし続けるか（標志の時計 0〜1 のどこを見せるか） */
const breathe = (ms: number) => REST + 0.05 * (1 - Math.cos(ms / 2400));
const KEEP: Partial<Record<WorldId, (ms: number) => number>> = {
  // 雨が降り、タールがゆっくり伸び縮みする
  strand: ms => REST - 0.12 * Math.cos(ms / 2600) + 0.12,
  // ふだんは羽根と灯りだけが動き、6 秒ごとに、一瞬だけ乱れる
  cyber: ms => (ms % 6000 > 5720 ? 0.9 + (ms % 280) / 3500 : 0.36 + (ms % 5720) / 5720 * 0.3),
};

/** その世界の標志を 1 つだけ見せる。標志の絵と動きは lib/ident が決めたものを、そのまま使う。押すと、その世界だけの音と一緒に、現れるところからやり直す */
export const WorldMark: FC<{ world: WorldId; day?: boolean; className?: string }> = ({ world, day = false, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    canvas.width = canvas.height = Math.max(480, Math.min(960, Math.round(canvas.clientWidth * (devicePixelRatio || 1) * 1.35)));
    const index = worlds.findIndex(entry => entry.key === world);
    const project = projector(canvas);
    let raf = 0;
    let start = 0;
    let last = 0;
    let visible = true;
    const show = (time: number) => {
      try {
        project(index, time, 0, day);
        return true;
      } catch (error) {
        console.warn('World mark unavailable', error);
        return false;
      }
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      // 組み立てが済む前に描くと、済むまで画面が止まるので、その間は待つ
      if (!project.ready(index)) {
        project.prepare([index]);
        raf = requestAnimationFrame(loop);
        return;
      }
      start ||= now;
      if (now - last >= FRAME_MS) {
        last = now;
        const ms = now - start;
        if (!show(ms < ENTER_MS ? ms / ENTER_MS * REST : (KEEP[world] ?? breathe)(ms - ENTER_MS))) return;
      }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) show(REST);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !calm) wake(); });
    view.observe(canvas);
    if (!calm) document.addEventListener('visibilitychange', wake);
    const again = () => {
      soundFX.playWorld('special');
      if (performance.now() - start > ENTER_MS) start = 0;
    };
    canvas.addEventListener('click', again);
    return () => {
      cancelAnimationFrame(raf);
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      project.dispose();
    };
  }, [world, day]);

  return <canvas ref={ref} aria-hidden="true" className={`world-mark ${className}`} />;
};
