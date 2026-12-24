import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { isCalm } from '../lib/omote';
import { shapeOf, type ShapeId } from '../lib/pokes';

/** 後ろから出てくる、同じ姿の行き先（うさぎの幅に対する割合と、傾き） */
const TWINS = [[-1.05, -0.05, -12], [1.05, 0.02, 12], [-0.55, 0.34, 8], [0.55, -0.34, -8]] as const;
/** 輪郭のゆがみを描き直す間隔（ミリ秒）。毎コマ変えると重く、なめらかすぎて水面に見えない */
const WARP_MS = 55;

/** 表紙のうさぎを押したときに、形を変える（形は lib/pokes.ts）。押し直すと、途中の動きはやめて、次の形になる */
export function useRabbitPoke(poseRef: RefObject<HTMLElement | null>, warpRef: RefObject<SVGFEDisplacementMapElement | null>) {
  const undo = useRef(() => {});
  useEffect(() => () => undo.current(), []);

  function play(id: ShapeId) {
    const pose = poseRef.current;
    undo.current();
    if (!pose || isCalm()) return;
    const { frames, ms, origin = '50% 50%', steps, warp, twins = 0 } = shapeOf(id);
    pose.style.transformOrigin = origin;
    const running = [pose.animate(frames, { duration: ms, easing: steps ? `steps(${steps})` : 'ease-in-out' })];
    const copies = TWINS.slice(0, twins).map(([x, y, turn], i) => {
      const copy = pose.cloneNode(true) as HTMLElement;
      // 左目の S まで増えると、文字を探している人が迷う。
      copy.querySelector('.omote-eye')?.remove();
      copy.removeAttribute('aria-label');
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      copy.classList.add('is-twin');
      pose.before(copy);
      running.push(copy.animate([
        { transform: 'none', opacity: 0 },
        { transform: `translate(${x * 100}%, ${y * 100}%) rotate(${turn}deg)`, opacity: 0.55, offset: 0.4 },
        { transform: `translate(${x * 108}%, ${y * 100}%) rotate(${turn}deg)`, opacity: 0.55, offset: 0.78 },
        { transform: 'none', opacity: 0 },
      ], { duration: ms, delay: i * 40, easing: 'ease-in-out', fill: 'both' }));
      return copy;
    });
    let clock = 0;
    if (warp && warpRef.current) {
      const map = warpRef.current;
      const started = performance.now();
      pose.style.filter = 'url(#omote-poke-warp)';
      const bend = () => {
        const at = Math.min(1, (performance.now() - started) / ms);
        map.setAttribute('scale', (warp * Math.sin(Math.PI * at) * (0.75 + Math.random() * 0.5)).toFixed(1));
      };
      bend();
      clock = window.setInterval(bend, WARP_MS);
    }
    const finish = () => {
      window.clearInterval(clock);
      window.clearTimeout(timer);
      pose.style.filter = '';
      copies.forEach(copy => copy.remove());
      running.forEach(animation => animation.cancel());
      undo.current = () => {};
    };
    const timer = window.setTimeout(finish, ms + twins * 40);
    undo.current = finish;
  }

  /** 指が触れているほうへ、少しだけ傾く（styles/omote-pokes.css） */
  function press({ clientX, currentTarget }: PointerEvent<HTMLElement>) {
    const { left, width } = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty('--press-turn', `${((((clientX - left) / width) * 2 - 1) * 24).toFixed(1)}deg`);
  }
  return { play, press };
}
