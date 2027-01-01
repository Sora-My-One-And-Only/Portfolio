import { compactGraphics } from '../../lib/graphics';
import { watchView } from '../../lib/in-view';
import { useEffect, useEffectEvent, useRef, type FC } from 'react';

export interface Pen {
  ctx: CanvasRenderingContext2D;
  /** 画布の大きさ（CSS の px）。どの端末でも、この大きさのつもりで描ける */
  w: number;
  h: number;
  /** 見えている間だけ進む時計（秒）と、前のコマからの時間 */
  t: number;
  dt: number;
  /** 画布の中での、マウスや指の場所。外にいる間は inside が false */
  pointer: { x: number; y: number; inside: boolean; down: boolean };
}

/** 描く画素数の上限。大きな画面では、少し粗く描いて広げる */
const PIXELS = 2_200_000;

/**
 * その場で描く絵。大きさ・細かさ・見えない間の休み・動きを減らす設定を受け持つので、draw には、絵だけを書く（毎コマ、前の絵は消してある）。
 * 動きを減らす設定の人には、rest 秒の絵を 1 枚だけ見せる。遊んでいる間（game）は、自分で始めたものなので、そのまま動かす。
 */
export const WorldCanvas: FC<{
  draw: (pen: Pen) => void;
  /** 動かさない間は false。最後の絵のまま止まる */
  live?: boolean;
  game?: boolean;
  rest?: number;
  fps?: number;
  className?: string;
  /** 絵が意味を持つときの説明。飾りなら書かない */
  label?: string;
}> = ({ draw, live = true, game = false, rest = 2, fps = 60, className, label }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const paint = useEffectEvent((pen: Pen) => draw(pen)), again = useRef<(() => void) | null>(null);

  // 止まった絵で見せているときも、渡すものが変わったら（写真が届いた・選んだものが替わったなど）、描き直す
  useEffect(() => { again.current?.(); });
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!;
    const lite = compactGraphics();
    const still = !live || (!game && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const pointer = { x: 0, y: 0, inside: false, down: false };
    let raf = 0, last = 0, t = still ? rest : 0, visible = false, scale = 1;
    const frame = (dt: number) => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paint({ ctx, w, h, t, dt, pointer });
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      raf = requestAnimationFrame(loop);
      if (last && now - last < 1000 / fps - 2) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      frame(dt);
    };
    again.current = still ? () => { if (visible) frame(0); } : null;
    const wake = () => { if (!still && !raf) raf = requestAnimationFrame(loop); };
    let sized = false;
    const fit = () => {
      if (!visible) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      scale = Math.min(devicePixelRatio || 1, lite ? 1 : 2, Math.sqrt((lite ? Math.min(PIXELS, 360_000) : PIXELS) / Math.max(1, w * h)));
      const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
      if (!sized || width !== canvas.width) canvas.width = width;
      sized = true;
      if (height !== canvas.height) canvas.height = height;
      frame(0);
    };
    const place = (event: PointerEvent) => {
      if (!visible) return;
      const box = canvas.getBoundingClientRect(), zoom = canvas.clientWidth / (box.width || 1);
      pointer.x = (event.clientX - box.left) * zoom;
      pointer.y = (event.clientY - box.top) * zoom;
      pointer.inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      pointer.down = event.buttons > 0 && event.type !== 'pointerup';
    };
    const size = new ResizeObserver(fit);
    size.observe(canvas);
    const view = watchView(entry => {
      visible = entry.isIntersecting;
      if (visible) { fit(); wake(); }
      else pointer.inside = pointer.down = false;
    }, { rootMargin: '10%' });
    view.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    for (const kind of ['pointermove', 'pointerdown', 'pointerup'] as const) addEventListener(kind, place, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      for (const kind of ['pointermove', 'pointerdown', 'pointerup'] as const) removeEventListener(kind, place);
    };
  }, [live, game, rest, fps]);

  return <canvas ref={ref} className={className} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />;
};
