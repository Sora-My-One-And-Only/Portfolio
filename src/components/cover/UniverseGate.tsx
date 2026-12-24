import { useRef, type FC } from 'react';
import { motion } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { Emblem } from '../../lib/passage/run';
import type { Place } from '../../lib/worlds';
import { MultiverseBackdrop } from './MultiverseBackdrop';
import { StudioIdent } from './StudioIdent';

/**
 * 宇宙の入口：里版がはじめに開く、1 画面だけの独立したページ。どのサイトの表紙でもなく、ここから、それぞれの世界へ分かれる。
 * 映画の会社ロゴの冒頭のように、標志を真ん中に留め、うしろの宇宙へ、いくつものゲームの世界のかけらが流れ出ていく。
 * まわりには何も置かない（説明の文字も、枠も出さない）。流れている標志を押すと、その世界へ入る：原版の標志は、自分の表紙を持ついつものサイトへ、ほかは、そのゲームの世界のページへ。
 */
export const UniverseGate: FC<{
  locale: Locale;
  /** 標志を押した。その世界へ入る */
  onEnter: (world: Place, emblem: Emblem) => void;
}> = ({ locale, onEnter }) => {
  const stage = useRef<HTMLDivElement>(null);
  return (
    <main className="cover-space cover-locked relative isolate flex h-dvh w-full select-none flex-col items-center justify-center overflow-hidden bg-[var(--cover-bg)] pointer-events-none">
      <div className="absolute inset-0"><MultiverseBackdrop stage={stage} /></div>
      <div ref={stage} className="cover-logo relative z-20">
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
        >
          <StudioIdent locale={locale} onEnter={onEnter} />
        </motion.div>
      </div>
      <div className="cover-dark z-10" aria-hidden="true" />
    </main>
  );
};
