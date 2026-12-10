import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import type { DailyIdea } from '../../content/idea-book';

/** アイデア 1 本（本文だけ。日付やタグは出さない） */
export const IdeaCard: FC<{ idea: DailyIdea; locale: Locale }> = ({ idea, locale }) => (
  <article className="h-full p-5 card-3d-console">
    <p className="text-sm leading-relaxed text-[var(--c-ink)]">{idea.text[locale]}</p>
  </article>
);
