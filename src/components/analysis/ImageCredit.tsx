import type { FC } from 'react';
import { ANALYSIS_COPY, type LocalizedText } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';

/** 記事の画像の出どころ。もうひとつの文章に入れ替わらないよう、Say は通さない */
export const ImageCredit: FC<{ game: LocalizedText; credit: string; locale: Locale; className?: string }> = ({ game, credit, locale, className = '' }) => (
  <small className={`block text-xs leading-relaxed text-[var(--c-ink-3)] ${className}`}>
    {ANALYSIS_COPY[locale].imageSource(game[locale])} {credit}
  </small>
);
