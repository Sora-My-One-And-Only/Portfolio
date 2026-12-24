import { useEffect, useEffectEvent, useRef, type FC } from 'react';
import { FIRST_FALL, MOST_FALLING, MOST_FALLING_NARROW, dropDebris, fallGap, findDebris, type Falling } from '../../lib/debris';
import { FRAME_MS } from '../../lib/melt';
import { atCover, isCalm } from '../../lib/omote';

/** 本文が溶けている間、はがれた見出しやカードが、見ている画面を上から下へ流れ落ちていく（選び方と動きは lib/debris.ts、重なりは styles/omote-plea.css）。溶けきったら増やすのをやめ、落ちている途中のものは最後まで落とす */
export const Debris: FC<{ pouring: boolean; /** 答え直すまでの間。false になったら、すぐ消す */ wet: boolean }> = ({ pouring, wet }) => {
  const layerRef = useRef<HTMLDivElement>(null);
  const stillPouring = useEffectEvent(() => pouring);

  useEffect(() => {
    const layer = layerRef.current;
    const page = layer?.closest('.omote');
    if (!wet || !layer || !page || isCalm()) return;
    const falling = new Set<Falling>();
    const fallen = new WeakSet<HTMLElement>();
    let frame = 0;
    let before = performance.now();
    let drawn = 0;
    let now = 0;
    let due = FIRST_FALL;

    const drop = () => {
      const all = findDebris([...page.querySelectorAll<HTMLElement>('main [data-melts]')]);
      // 同じものが二度落ちてこないようにする。
      const fresh = all.filter(element => !fallen.has(element));
      // 小さな文字の行が多いので、3 つ引いて、いちばん見分けのつく大きいものを選ぶ。
      const [chosen] = [0, 1, 2].flatMap(() => fresh[Math.floor(Math.random() * fresh.length)] ?? []).sort((a, b) => b.offsetHeight - a.offsetHeight);
      if (!chosen) return;
      fallen.add(chosen);
      falling.add(dropDebris(chosen, layer));
    };
    const tick = (at: number) => {
      if (!stillPouring() && !falling.size) return;
      frame = requestAnimationFrame(tick);
      // 別のタブを見ている間の分を、戻ったときにまとめて落とさない。
      const passed = Math.min(1, (at - before) / 1000);
      before = at;
      now += passed;
      const draws = at - drawn > FRAME_MS - 2;
      if (draws) drawn = at;
      for (const piece of falling) {
        if (piece.step(passed, draws)) continue;
        piece.remove();
        falling.delete(piece);
      }
      if (now < due) return;
      due = now + fallGap(now) * (0.75 + Math.random() * 0.5);
      if (stillPouring() && !atCover() && falling.size < (window.innerWidth < 640 ? MOST_FALLING_NARROW : MOST_FALLING)) drop();
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      falling.forEach(piece => piece.remove());
    };
  }, [wet]);

  return <div ref={layerRef} className="omote-debris-layer" aria-hidden="true" inert />;
};
