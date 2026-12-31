import { useEffect, useRef, type FC, type ReactNode } from 'react';
import type { Glide } from '../../../hooks/useGlide';
import type { ProjectSpec } from '../../../content/works';
import { bamboo } from '../../../lib/ghost/bamboo';
import { standUp } from '../../../lib/ghost/byobu';
import { watchView } from '../../../lib/in-view';
import { GhostInk } from './GhostInk';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 六曲一双の屏風。1 つの作品が、二扇にまたがる 1 枚の絵になっていて、真ん中に来ると、平らに開く。
 * 閉じたまま下から現れ、画面の真ん中へ来るにつれて、折り目がほどけていく。最後の一対は、竹を描いた金屏風（一覧とアイデア帳の入口）。
 * 押せるのはマウスと指のためで、読み上げとキーボードには、上の名前の一覧を使う。
 */
export const Byobu: FC<{ works: readonly ProjectSpec[]; glide: Glide; doors: readonly [ReactNode, ReactNode]; onPick: (pair: number, side: number) => void }> = ({ works, glide, doors, onPick }) => {
  const pairs = works.length + 1;
  const stage = useRef<HTMLDivElement>(null), leaves = useRef<(HTMLDivElement | null)[]>([]);
  const pointed = useRef(-1);
  const { at } = glide;

  useEffect(() => {
    const box = stage.current!, give = Array.from({ length: pairs }, () => 0);
    // 専用ページから戻ったときは、はじめから、開いた形で置く
    let raf = 0, last = 0, open = calm || box.getBoundingClientRect().top < innerHeight * 0.4 ? 1 : 0, width = 0, drawn = '';
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000), top = box.getBoundingClientRect().top;
      last = now;
      // 片付けられた直後に、もう 1 コマだけ回ることがある
      if (!leaves.current[0]) return;
      width ||= leaves.current[0].offsetWidth;
      const goal = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.94 - top) / (innerHeight * 0.56)));
      open += (goal - open) * (1 - Math.exp(-dt * 7));
      give.forEach((v, i) => { give[i] = v + ((i === pointed.current && Math.abs(i - at.get()) > 0.5 ? 13 : 0) - v) * (1 - Math.exp(-dt * 9)); });
      const key = `${width}|${at.get().toFixed(4)}|${open.toFixed(4)}|${give.map(v => v.toFixed(2)).join()}`;
      if (key === drawn) return;
      drawn = key;
      standUp(pairs, at.get(), width, open, give, Math.max(0, box.offsetWidth - width * 2.3) * 0.62).forEach((leaf, j) => {
        const { style } = leaves.current[j]!;
        style.transform = `translate3d(${leaf.x.toFixed(2)}px, 0, ${leaf.z.toFixed(2)}px) rotateY(${leaf.turn.toFixed(3)}deg)`;
        style.setProperty('--shade', leaf.shade.toFixed(3));
        style.setProperty('--crease', leaf.crease.toFixed(3));
      });
    };
    const size = new ResizeObserver(() => { width = 0; });
    size.observe(box);
    const view = watchView(entry => { cancelAnimationFrame(raf); if (entry.isIntersecting) raf = requestAnimationFrame(step); }, { rootMargin: '20%' });
    view.observe(box);
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); };
  }, [at, pairs]);

  return (
    <div ref={stage} className="gh-stage" data-held={glide.held || undefined}>
      <div className="gh-byobu" aria-hidden="true">
        {Array.from({ length: pairs * 2 }, (_, j) => {
          const pair = j >> 1, side = j % 2, work = works[pair];
          return (
            <div key={j} ref={el => { leaves.current[j] = el; }} className="gh-leaf" data-side={side} data-front={pair === glide.index ? '' : undefined} data-gold={work ? undefined : ''}
              onPointerEnter={() => { pointed.current = pair; }} onPointerLeave={() => { pointed.current = -1; }} onClick={() => onPick(pair, side)}>
              {work
                ? <span className="gh-silk"><img src={work.image} alt="" draggable={false} style={{ marginLeft: side ? '-100%' : 0 }} /></span>
                : <><GhostInk className="gh-bamboo" ms={1400} draw={(ctx, w, h) => { ctx.translate(-side * w, 0); bamboo(ctx, w * 2, h); }} /><span className="gh-door">{doors[side]}</span></>}
              <i />
            </div>
          );
        })}
      </div>
    </div>
  );
};
