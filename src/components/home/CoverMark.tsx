import { useState, type FC } from 'react';
import { motion } from 'motion/react';
import { modest } from '../../lib/ident/device.js';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { useLanding } from '../../lib/passage/landing';
import { StudioMark } from '../common/StudioMark';
import { WorldMark } from '../worlds/WorldMark';

/**
 * 原版の表紙の標志。入口から飛んできたうさぎ（lib/passage/home.ts）が、この標志になる。
 * 降りるまで標志を隠し、触れた瞬間に入れ替える。`data-seat` の付いた要素が、降りる場所になる。
 */
export const CoverMark: FC<{ darkMode: boolean }> = ({ darkMode }) => (
  <>
    <h1 className="sr-only">Sora Studio</h1>
    {modest() ? <FlatMark /> : <StitchedMark darkMode={darkMode} />}
  </>
);

/** 縫って作った、立体の標志。名前も標志の中にある。直接開いたときは、図面から縫い上がっていく */
const StitchedMark: FC<{ darkMode: boolean }> = ({ darkMode }) => {
  const flying = useLanding();
  return (
    <div data-seat="cover" className={`cover-stitched ${flying ? 'opacity-0' : ''}`}>
      <WorldMark world="sora" day={!darkMode} awaits={flying} className="block h-full w-full" />
    </div>
  );
};

/** 非力な端末のための、線の標志と、文字の名前 */
const FlatMark: FC = () => {
  const flying = useLanding();
  const [flown] = useState(flying);
  const rise = (delay: number, duration = 1.1) => (flying ? { duration: 0.25 } : { duration, delay: flown ? delay * 0.3 : delay, ease: EASE_OUT_EXPO });
  return (
    <>
      <motion.div
        data-seat="cover"
        initial={flown ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: flying ? 0 : 1, scale: 1 }}
        transition={flown || flying ? { duration: 0 } : rise(0)}
      >
        {/* 動き出すのは、うさぎが降りてから。降りる形と、動きの始まりの形がそろう */}
        <StudioMark className={`${flying ? '' : 'cover-mark '}w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 text-[var(--cover-ink)]`} />
      </motion.div>

      {/* ロゴタイプ：大きな SORA と、字間を広げた STUDIO */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 14 }}
        animate={flying ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
        transition={rise(0.25)}
        className="mt-8 sm:mt-10 font-logo flex flex-col items-center"
      >
        <span className="block text-6xl sm:text-8xl lg:text-[7.5rem] font-semibold leading-none tracking-[0.12em] pl-[0.12em]">
          SORA
        </span>
        <span className="mt-4 sm:mt-5 flex items-center gap-4 sm:gap-5 text-xs sm:text-base font-light tracking-[0.75em] pl-[0.75em] text-[var(--cover-ink)]/75">
          <motion.i
            initial={{ scaleX: 0 }}
            animate={{ scaleX: flying ? 0 : 1 }}
            transition={rise(0.5, 1.2)}
            className="block h-px w-8 sm:w-14 bg-[var(--cover-ink)]/35 origin-right"
          />
          STUDIO
          <motion.i
            initial={{ scaleX: 0 }}
            animate={{ scaleX: flying ? 0 : 1 }}
            transition={rise(0.5, 1.2)}
            className="block h-px w-8 sm:w-14 bg-[var(--cover-accent)] origin-left"
          />
        </span>
      </motion.div>
    </>
  );
};
