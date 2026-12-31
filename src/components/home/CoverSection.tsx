import { lazy, Suspense, type FC } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { Section } from '../../lib/navigation';
import { GateButton } from '../layout/GateButton';
import { CoverMark } from './CoverMark';
import { CoverObi } from './CoverObi';

/** 設計図の背景は大きいので、表版を見ているだけの人には読みこませない。入口から入る人には、先に読みこんでおく（hooks/useWorld.ts） */
export const loadBackdrop = () => import('../cover/CoverBackdrop');
// 読みこめなくても、標志と地の色だけで表紙は成り立つので、ページごと止めない
const Blueprint = lazy(() => loadBackdrop().then(({ CoverBackdrop }) => ({ default: CoverBackdrop }), () => ({ default: () => null })));

/**
 * いつものサイト（原版）の表紙。ゲームの設定資料集の形にしてあり、設計図の背景に工作室のマークと名前、下に、目次を刷った帯を巻く。
 * 宇宙の入口（cover/UniverseGate）で原版の標志を押すと、ここに着く。右上のボタンから、入口へ戻れる。
 * スクロールに合わせて背景とロゴが動く（smoothScrollY はばねで補間したスクロール量）。
 */
export const CoverSection: FC<{
  smoothScrollY: MotionValue<number>;
  vh: number;
  locale: Locale;
  darkMode: boolean;
  /** 宇宙の入口へ戻る */
  onLeave: () => void;
  /** 帯の目次から、章へ送る */
  onGo: (id: Section) => void;
}> = ({
  smoothScrollY,
  vh,
  locale,
  darkMode,
  onLeave,
  onGo,
}) => {
  const coverBgY = useTransform(smoothScrollY, [0, vh], ['0%', '18%']);
  const coverBgScale = useTransform(smoothScrollY, [0, vh], [1, 1.1]);
  const coverLogoY = useTransform(smoothScrollY, [0, vh * 0.85], [0, -110]);
  const coverLogoScale = useTransform(smoothScrollY, [0, vh * 0.85], [1, 0.92]);
  const coverLogoOpacity = useTransform(smoothScrollY, [0, vh * 0.7], [1, 0]);
  const coverCueOpacity = useTransform(smoothScrollY, [0, vh * 0.35], [0.75, 0]);

  return (
    <section
      id="logo-stage"
      className="cover-stage relative w-full bg-[var(--cover-bg)] flex flex-col items-center justify-center select-none overflow-hidden pointer-events-none"
    >
      {/* 背景：コードで描くオリジナルのアニメーション（等高線・六角形・光の粒） */}
      <motion.div
        style={{ y: coverBgY, scale: coverBgScale }}
        className="absolute inset-x-0 top-0 bottom-[var(--obi)] will-change-transform"
      >
        <Suspense>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="h-full w-full"><Blueprint /></motion.div>
        </Suspense>
      </motion.div>

      {/* 中央をほんのり明るく、四隅を沈める */}
      <div className="absolute inset-x-0 top-0 bottom-[var(--obi)] bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--cover-bg)_85%,transparent)_0%,color-mix(in_srgb,var(--cover-bg)_45%,transparent)_35%,transparent_70%)]" />

      {/* 設定資料集の表紙のようなトンボ（四隅の細い L 字） */}
      <div className="cover-marks absolute z-10 text-[var(--cover-ink)]/25">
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
        <CoverMark darkMode={darkMode} />
      </motion.div>

      {/* スクロールの合図 */}
      <motion.div
        style={{ opacity: coverCueOpacity }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[calc(var(--obi)+0.9rem)] z-20 text-[var(--cover-ink)]/60"
      >
        <ChevronDown className="w-5 h-5" />
      </motion.div>

      {/* 設計図の線と混ざらないよう、地の色で塗る。右上の目次の下に置く */}
      <motion.div style={{ opacity: coverLogoOpacity }} className="absolute right-9 top-9 z-20 sm:right-10 sm:top-14">
        <GateButton locale={locale} onClick={onLeave} className="pointer-events-auto bg-[var(--cover-bg)] text-[var(--cover-ink)] border-[var(--cover-ink)]/25 hover:border-[var(--cover-ink)]" />
      </motion.div>

      <CoverObi locale={locale} onGo={onGo} />
    </section>
  );
};
