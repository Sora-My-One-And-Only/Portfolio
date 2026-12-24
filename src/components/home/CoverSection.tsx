import { useRef, type FC } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { Emblem } from '../../lib/passage/run';
import type { Place } from '../../lib/worlds';
import { MultiverseBackdrop } from '../cover/MultiverseBackdrop';
import { StudioIdent } from '../cover/StudioIdent';

/**
 * 表紙：映画の会社ロゴの冒頭のように、標志を真ん中に留め、うしろの宇宙へ、いくつものゲームの世界のかけらが流れ出ていく。
 * まわりには何も置かない（説明の文字も、枠も出さない）。流れている標志を押すと、そのゲームの世界のページへ入る。
 * locked のときは、この 1 画面だけで、どこへも行けない（先へ進む合図も出さない）。
 * スクロールに合わせて背景・標志・下端のラインが動く（smoothScrollY はばねで補間したスクロール量）。
 */
export const CoverSection: FC<{
  smoothScrollY: MotionValue<number>;
  vh: number;
  locale: Locale;
  /** 標志を押した。その世界のページへ入る */
  onEnter: (world: Place, emblem: Emblem) => void;
  locked?: boolean;
}> = ({
  smoothScrollY,
  vh,
  locale,
  onEnter,
  locked = false,
}) => {
  const stage = useRef<HTMLDivElement>(null);
  const backdropY = useTransform(smoothScrollY, [0, vh], ['0%', '18%']);
  const backdropScale = useTransform(smoothScrollY, [0, vh], [1, 1.1]);
  const logoY = useTransform(smoothScrollY, [0, vh * 0.85], [0, -110]);
  const logoScale = useTransform(smoothScrollY, [0, vh * 0.85], [1, 0.92]);
  const logoOpacity = useTransform(smoothScrollY, [0, vh * 0.7], [1, 0]);
  const laserScaleX = useTransform(smoothScrollY, [0, vh * 0.7], [0.25, 1]);
  const cueOpacity = useTransform(smoothScrollY, [0, vh * 0.35], [1, 0]);

  return (
    <section
      id="logo-stage"
      className={`cover-space relative w-full ${locked ? 'cover-locked h-dvh' : 'h-screen'} bg-[var(--cover-bg)] flex flex-col items-center justify-center select-none overflow-hidden pointer-events-none`}
    >
      {/* 紙の質感（canvas.css の ::after）より手前に置いて、宇宙の色をそのまま見せる */}
      <motion.div
        style={{ y: backdropY, scale: backdropScale }}
        className="absolute inset-0 z-[2] will-change-transform"
      >
        <MultiverseBackdrop stage={stage} />
      </motion.div>

      <motion.div ref={stage} style={{ y: logoY, scale: logoScale, opacity: logoOpacity }} className="cover-logo relative z-20 will-change-transform">
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
        >
          <StudioIdent locale={locale} onEnter={onEnter} />
        </motion.div>
      </motion.div>

      {!locked && (
        <>
          {/* スクロールの合図 */}
          <motion.div
            style={{ opacity: cueOpacity }}
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-6 z-20 hidden text-[var(--cover-ink)] sm:block"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>

          {/* 下端のライン */}
          <motion.div
            style={{ scaleX: laserScaleX }}
            className="absolute bottom-0 left-0 right-0 h-[2px] z-20 scanline-laser-beam will-change-transform"
          />
        </>
      )}

      <div className="cover-dark z-10" aria-hidden="true" />
    </section>
  );
};
