import { useEffect, useEffectEvent, useRef, type FC } from 'react';
import { ARROW_PATH } from '../../lib/cursor-shape';
import { isCalm } from '../../lib/omote';

/** もう 1 本が現れる間隔（ミリ秒）。慣れさせないよう、忘れたころに出す */
const FIRST_MS = [40_000, 70_000];
const NEXT_MS = [100_000, 180_000];
/** 出る時機に手が止まっていたら、動き出すのを待つ間隔 */
const RETRY_MS = [4_000, 7_000];
/** はじめは、これだけ遅れて同じ道をついてくる。FOLLOW_MS のあいだ遅れを保ち、CLOSE_MS かけて追いつく */
const LAG_MS = 1100;
const FOLLOW_MS = 4200;
const CLOSE_MS = 1300;
/** 追いついて、乱れて消えるまで（styles/omote-cursor.css の second-cursor-caught と合わせる） */
const CAUGHT_MS = 420;

const between = ([low, high]: number[]) => low + Math.random() * (high - low);
interface Step { x: number; y: number; at: number }

/** その時刻に、マウスがどこにあったか */
function placeAt(trail: Step[], at: number) {
  const next = trail.findIndex(step => step.at >= at);
  if (next === -1) return trail[trail.length - 1];
  if (next === 0) return trail[0];
  const [from, to] = [trail[next - 1], trail[next]];
  const share = (at - from.at) / (to.at - from.at || 1);
  return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
}

/**
 * だれかのマウス。訪問者が通ったばかりの道を少し遅れてなぞり、だんだん追いついて、重なった瞬間に乱れて消える。
 * 本物の操作を邪魔しないよう、クリックは通り抜ける。マウスを使わない端末と、動きを減らす設定では出さない。
 */
export const SecondCursor: FC<{ active: boolean; /** ついてき始めた */ onCome: () => void; /** 追いついて、消えたあと */ onGone: () => void }> = ({ active, onCome, onGone }) => {
  const mark = useRef<SVGSVGElement>(null);
  const come = useEffectEvent(onCome);
  const gone = useEffectEvent(onGone);

  useEffect(() => {
    const cursor = mark.current;
    if (!active || !cursor || isCalm() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let trail: Step[] = [];
    let timer = 0;
    let frame = 0;
    const show = (state: '' | 'following' | 'caught') => { cursor.dataset.state = state; };

    const onMove = ({ clientX: x, clientY: y, pointerType }: PointerEvent) => {
      if (pointerType !== 'mouse') return;
      const at = performance.now();
      trail.push({ x, y, at });
      // 遅れの分より古い道はもう使わない。1 つだけ残して、止まっていた場所を忘れないようにする。
      const old = trail.findIndex(step => step.at > at - LAG_MS * 2);
      if (old > 1) trail = trail.slice(old - 1);
    };

    const follow = (started: number) => {
      const now = performance.now();
      const closing = Math.min(1, Math.max(0, (now - started - FOLLOW_MS) / CLOSE_MS));
      const { x, y } = placeAt(trail, now - LAG_MS * (1 - closing) ** 2);
      cursor.style.translate = `${x - 1}px ${y - 1}px`;
      if (closing < 1) {
        frame = requestAnimationFrame(() => follow(started));
        return;
      }
      show('caught');
      timer = window.setTimeout(() => {
        show('');
        gone();
        later(NEXT_MS);
      }, CAUGHT_MS);
    };

    const later = (range: number[]) => {
      timer = window.setTimeout(() => {
        const recent = trail.filter(step => step.at > performance.now() - LAG_MS);
        // 止まっているときに出すと重なって見えないので、動かしている最中を待つ。
        if (document.hidden || recent.length < 8) return later(RETRY_MS);
        show('following');
        come();
        follow(performance.now());
      }, between(range));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    later(FIRST_MS);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      show('');
    };
  }, [active]);

  return (
    <svg ref={mark} className="second-cursor" width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
      <path d={ARROW_PATH} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
};
