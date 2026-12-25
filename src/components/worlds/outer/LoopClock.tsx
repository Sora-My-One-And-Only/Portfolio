import { useState, type FC } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import type { Locale } from '../../../content/interface-copy';
import { OUTER_WORDS } from '../../../content/world-words/outer';
import { point, poke } from '../../../lib/stage/egg';
import { useTold } from '../useTold';

/** 太陽が爆発するまでの長さ（秒） */
const LOOP_S = 22 * 60;

/** 読み進めた分だけ減っていく、爆発までの残り時間。先頭へ戻ると、また 22 分から始まる。押すと、時間が一気に尽きる（lib/stage/outer/world.ts） */
export const LoopClock: FC<{ locale: Locale }> = ({ locale }) => {
  const { scrollYProgress } = useScroll();
  const [read, setRead] = useState(LOOP_S);
  const ended = !!useTold('outer-loop');
  useMotionValueEvent(scrollYProgress, 'change', at => setRead(Math.round(LOOP_S * (1 - at))));
  const left = ended ? 0 : read;
  return (
    <button
      type="button" className="ow-clock" data-quiet data-ended={ended || undefined} aria-label={OUTER_WORDS[locale].loop}
      onClick={() => poke('loop')} onPointerEnter={() => point('loop', true)} onPointerLeave={() => point('loop', false)} onFocus={() => point('loop', true)} onBlur={() => point('loop', false)}
    >
      <i style={{ scale: 0.55 + 0.75 * (1 - left / LOOP_S) }} />
      {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
    </button>
  );
};
