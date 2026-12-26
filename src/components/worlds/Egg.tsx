import { useEffect, type FC } from 'react';
import { point, poke } from '../../lib/stage/egg';
import '../../styles/world-eggs.css';

/**
 * 場面の中に隠した物（彩蛋）の、見えない押す所。何が起きるかは、場面の側（lib/stage/<世界>/）が決める。
 * 印も説明も付けない。指すと、物のほうが少し動いて、押せそうだと分かる。name は、場面の pins と同じ名前。
 * room は、狭い画面で、その場所が見えている間だけ出すための、章の番号（章と一緒に流れる物には、要らない）。文章やボタンより奥に置くので、ふつうの操作のじゃまはしない
 * wide は、章を縦に積む画面では、文章に隠れて見えない物。広い画面だけに出す。className は、形や置き場所を、世界の CSS で決める物に付ける。
 * loose は、画面の端に近い物。端で止めずに、物へぴったり重ねる（lib/scene/pins.ts）。
 * skip は、同じ働きの物がいくつもあるときの、2 つめから（Tab と読み上げでは、1 つだけに着けば足りる）
 */
export const Egg: FC<{ name: string; label: string; room?: number; size?: number; wide?: boolean; loose?: boolean; skip?: boolean; className?: string }> = ({ name, label, room, size = 72, wide, loose, skip, className = '' }) => {
  // 指したまま消えても、指している印を残さない
  useEffect(() => () => point(name, false), [name]);
  const on = (over: boolean) => () => point(name, over);
  return (
    <span className="egg-seat">
      <button
        type="button" className={`egg ${className}`} data-quiet data-pin={name} data-loose={loose || undefined} data-in={room} data-wide={wide || undefined} aria-label={label} tabIndex={skip ? -1 : undefined} aria-hidden={skip || undefined} style={{ width: size, height: size }}
        onClick={() => poke(name)} onPointerEnter={on(true)} onPointerLeave={on(false)} onFocus={on(true)} onBlur={on(false)}
      />
    </span>
  );
};
