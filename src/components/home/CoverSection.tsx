import { lazy, Suspense, useState, type FC } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { useLanding } from '../../lib/passage/landing';
import type { Locale } from '../../content/interface-copy';
import { StudioMark } from '../common/StudioMark';
import { GateButton } from '../layout/GateButton';

/** 設計図の背景は大きいので、表版を見ているだけの人には読みこませない。入口から入る人には、先に読みこんでおく（hooks/useWorld.ts） */
export const loadBackdrop = () => import('../cover/CoverBackdrop');
// 読みこめなくても、標志と地の色だけで表紙は成り立つので、ページごと止めない
const Blueprint = lazy(() => loadBackdrop().then(({ CoverBackdrop }) => ({ default: CoverBackdrop }), () => ({ default: () => null })));

/**
 * いつものサイト（原版）の表紙。オリジナルのアニメーション背景に、工作室のマークと名前。
 * 宇宙の入口（cover/UniverseGate）で原版の標志を押すと、ここに着く。右上のボタンから、入口へ戻れる。
 * スクロールに合わせて背景・ロゴ・下端のラインが動く（smoothScrollY はばねで補間したスクロール量）。
 */
export const CoverSection: FC<{
  smoothScrollY: MotionValue<number>;
  vh: number;
  locale: Locale;
  /** 宇宙の入口へ戻る */
  onLeave: () => void;
}> = ({
  smoothScrollY,
  vh,
  locale,
  onLeave,
}) => {
  // 入口から飛んできたうさぎ（lib/passage/home.ts）が、この標志になる。降りるまで標志を隠し、触れた瞬間に入れ替え、続けて名前を出す
  const flying = useLanding();
  const [flown] = useState(flying);
  const rise = (delay: number, duration = 1.1) => (flying ? { duration: 0.25 } : { duration, delay: flown ? delay * 0.3 : delay, ease: EASE_OUT_EXPO });
  const coverBgY = useTransform(smoothScrollY, [0, vh], ['0%', '18%']);
  const coverBgScale = useTransform(smoothScrollY, [0, vh], [1, 1.1]);
  const coverLogoY = useTransform(smoothScrollY, [0, vh * 0.85], [0, -110]);
  const coverLogoScale = useTransform(smoothScrollY, [0, vh * 0.85], [1, 0.92]);
  const coverLogoOpacity = useTransform(smoothScrollY, [0, vh * 0.7], [1, 0]);
  const coverLaserScaleX = useTransform(smoothScrollY, [0, vh * 0.7], [0.25, 1]);
  const coverCueOpacity = useTransform(smoothScrollY, [0, vh * 0.35], [0.75, 0]);

  return (
    <section
      id="logo-stage"
      className="relative w-full h-screen bg-[var(--cover-bg)] flex flex-col items-center justify-center select-none overflow-hidden pointer-events-none"
    >
      {/* 背景：コードで描くオリジナルのアニメーション（等高線・六角形・光の粒） */}
      <motion.div
        style={{ y: coverBgY, scale: coverBgScale }}
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        <Suspense>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="h-full w-full"><Blueprint /></motion.div>
        </Suspense>
      </motion.div>

      {/* 中央をほんのり明るく、四隅を沈める */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--cover-bg)_85%,transparent)_0%,color-mix(in_srgb,var(--cover-bg)_45%,transparent)_35%,transparent_70%)]" />

      {/* 設定資料集の表紙のようなトンボ（四隅の細い L 字） */}
      <div className="absolute inset-5 sm:inset-8 z-10 text-[var(--cover-ink)]/25">
        <span className="absolute left-0 top-0 w-6 h-6 border-l border-t border-current" />
        <span className="absolute right-0 top-0 w-6 h-6 border-r border-t border-current" />
        <span className="absolute left-0 bottom-0 w-6 h-6 border-l border-b border-current" />
        <span className="absolute right-0 bottom-0 w-6 h-6 border-r border-b border-current" />
      </div>

      {/* マークと名前だけを中央に */}
      <motion.div
        style={{
          y: coverLogoY,
          scale: coverLogoScale,
          opacity: coverLogoOpacity,
        }}
        className="relative z-20 flex flex-col items-center text-center text-[var(--cover-ink)] px-6 will-change-transform"
      >
        <motion.div
          data-seat="cover"
          initial={flown ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: flying ? 0 : 1, scale: 1 }}
          transition={flown || flying ? { duration: 0 } : rise(0)}
        >
          {/* 動き出すのは、うさぎが降りてから。降りる形と、動きの始まりの形がそろう */}
          <StudioMark className={`${flying ? '' : 'cover-mark '}w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 text-[var(--cover-ink)]`} title="Sora Studio" />
        </motion.div>

        {/* ロゴタイプ：大きな SORA と、字間を広げた STUDIO */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={flying ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
          transition={rise(0.25)}
          className="mt-8 sm:mt-10 font-logo flex flex-col items-center"
          aria-label="Sora Studio"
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
        </motion.h1>
      </motion.div>

      {/* スクロールの合図 */}
      <motion.div
        style={{ opacity: coverCueOpacity }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-10 z-20 text-[var(--cover-ink)]/60"
      >
        <ChevronDown className="w-5 h-5" />
      </motion.div>

      {/* 設計図の線と混ざらないよう、地の色で塗る。右上の目次の下に置く */}
      <motion.div style={{ opacity: coverLogoOpacity }} className="absolute right-9 top-9 z-20 sm:right-10 sm:top-14">
        <GateButton locale={locale} onClick={onLeave} className="pointer-events-auto bg-[var(--cover-bg)] text-[var(--cover-ink)] border-[var(--cover-ink)]/25 hover:border-[var(--cover-ink)]" />
      </motion.div>

      {/* 下端のライン */}
      <motion.div
        style={{ scaleX: coverLaserScaleX }}
        className="absolute bottom-0 left-0 right-0 h-[2px] z-20 scanline-laser-beam will-change-transform"
      />
    </section>
  );
};
