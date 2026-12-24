import type { FC, ReactNode } from 'react';
import { Lock } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import type { ChapterId } from '../../lib/omote';
import { FarFigure } from './FarFigure';
import { GlitchTitle } from './GlitchTitle';
import { ShiftingLead } from './ShiftingLead';

/** 表版の章の枠。里版の章と同じ並び（章番号・見出し・前置き） */
export const OmoteChapter: FC<{
  id: ChapterId;
  locale: Locale;
  chapter: string;
  title: string;
  children: ReactNode;
  side?: ReactNode;
}> = ({ id, locale, chapter, title, children, side }) => (
  <section id={id} className="relative isolate py-24 lg:py-32 border-t border-[var(--c-rule)]">
    <div className="max-w-6xl mx-auto px-6 sm:px-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-14 pb-10 rule-bottom">
        <div className={side ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'}>
          <div className="text-xs font-mono tracking-[0.24em] text-[var(--c-accent)] mb-4 editorial-callout-line">{chapter}</div>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.2]">
            <GlitchTitle chapter={id} locale={locale}>{title}</GlitchTitle>
          </h2>
          <p className="mt-5 text-sm sm:text-base text-[var(--c-ink-2)] leading-relaxed"><ShiftingLead chapter={id} locale={locale} /></p>
        </div>
        {side && <div className="lg:col-span-5">{side}</div>}
      </div>
      {children}
    </div>
    {id === 'works' && <FarFigure />}
  </section>
);

/** 鍵のかかった項目の札。明かりがある間は非公開とだけ書き、割れたあとは理由を添える */
const LockedNote: FC<{ locale: Locale }> = ({ locale }) => {
  const { locked, lockedNote } = useSurfaceWords(locale);
  return (
    <span className="text-xs text-[var(--c-ink-3)]">
      <Lock className="inline w-3.5 h-3.5 mr-1.5 align-[-0.15em]" aria-hidden="true" />
      <span className="omote-lock"><span><strong className="text-[var(--c-accent)] font-medium">{locked}</strong>{lockedNote && `　${lockedNote}`}</span></span>
    </span>
  );
};

/** 封鎖されたカードの下の行。キーボードでも確かめられるようボタンにし、押したときの動きはカード全体と同じにする（親に伝わる） */
export const SealedFooter: FC<{ locale: Locale }> = ({ locale }) => (
  <div className="mt-auto pt-3 border-t border-[var(--c-rule)]">
    <button type="button" className="w-full text-left cursor-[inherit]"><LockedNote locale={locale} /></button>
  </div>
);
