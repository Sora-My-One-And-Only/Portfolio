import { useState, type FC } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';

/** 太陽が爆発するまでの長さ（秒） */
const LOOP_S = 22 * 60;

/** 読み進めた分だけ減っていく、爆発までの残り時間。先頭へ戻ると、また 22 分から始まる */
export const LoopClock: FC = () => {
  const { scrollYProgress } = useScroll();
  const [left, setLeft] = useState(LOOP_S);
  useMotionValueEvent(scrollYProgress, 'change', at => setLeft(Math.round(LOOP_S * (1 - at))));
  return (
    <p className="ow-clock" aria-hidden="true">
      <i style={{ scale: 0.55 + 0.75 * (1 - left / LOOP_S) }} />
      {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
    </p>
  );
};
