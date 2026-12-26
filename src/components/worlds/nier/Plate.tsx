import { useLayoutEffect, useRef, type FC } from 'react';
import { orderAt } from '../../../lib/nier/swarm';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 絵の横を割る升の数と、替わりきるまでの長さ（ミリ秒） */
const [ACROSS, MS] = [44, 620];
const kept = new Map<string, HTMLImageElement>();
const load = (src: string) => { let one = kept.get(src); if (!one) { one = new Image(); one.src = src; kept.set(src, one); } return one; };

/** 作品の絵 1 枚。替わるときは、方形が左から食べ進み、いちど無地の升になってから、次の絵になる */
export const Plate: FC<{ src: string; focus?: string; ahead: string[] }> = ({ src, focus, ahead }) => {
  const canvas = useRef<HTMLCanvasElement>(null), old = useRef({ src, focus });
  useLayoutEffect(() => { ahead.forEach(load); }, [ahead]);
  useLayoutEffect(() => {
    const from = old.current, box = canvas.current!;
    old.current = { src, focus };
    if (from.src === src || calm || !load(from.src).complete) return;
    const [w, h] = [box.width = box.clientWidth, box.height = box.clientHeight], ctx = box.getContext('2d')!, s = w / ACROSS, down = Math.ceil(h / s);
    /** object-fit: cover と、object-position と同じ切り取り方で描く */
    const draw = (image: HTMLImageElement, at = '50% 50%', x = 0, y = 0, cw = w, ch = h) => {
      const k = Math.max(w / image.naturalWidth, h / image.naturalHeight), [fx, fy] = at.split(' ').map(n => parseFloat(n) / 100), [ox, oy] = [(w - image.naturalWidth * k) * fx, (h - image.naturalHeight * k) * fy];
      ctx.drawImage(image, (x - ox) / k, (y - oy) / k, cw / k, ch / k, x, y, cw, ch);
    };
    let raf = 0, begun = 0;
    const next = load(src);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!next.complete || !next.naturalWidth) return;
      begun ||= now;
      const at = (now - begun) / MS;
      if (at >= 1) { cancelAnimationFrame(raf); box.dataset.off = ''; return; }
      draw(load(from.src), from.focus);
      for (let j = 0; j < down; j++) for (let i = 0; i < ACROSS; i++) {
        const go = (at - i / ACROSS * 0.5 - orderAt(i, j) * 0.26) / 0.22, [x, y] = [Math.floor(i * s), Math.floor(j * s)], [cw, ch] = [Math.ceil(s), Math.min(Math.ceil(s), h - y)];
        if (go <= 0 || ch <= 0) continue;
        if (go < 1) { ctx.fillStyle = go < 0.4 ? '#45413a' : (i + j) % 3 ? '#d8d3be' : '#b5ae99'; ctx.fillRect(x, y, cw, ch); } else draw(next, focus, x, y, cw, ch);
      }
    };
    delete box.dataset.off;
    draw(load(from.src), from.focus);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); box.dataset.off = ''; };
  }, [src, focus]);
  return <><img src={src} alt="" draggable={false} style={{ objectPosition: focus }} /><canvas ref={canvas} data-off="" aria-hidden="true" /></>;
};
