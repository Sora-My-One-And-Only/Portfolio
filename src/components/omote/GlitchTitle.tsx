import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { CHAPTER_ALIAS, NAV_ALIAS } from '../../content/omote/names';
import type { ChapterId } from '../../lib/omote';

type GlitchProps = { chapter: ChapterId; locale: Locale; children: string };

/** 章の見出し。ふだんは里版と同じ題名で、ときどき故障して、もうひとつの名前に入れ替わる（styles/omote-title.css） */
export const GlitchTitle: FC<GlitchProps> = ({ chapter, locale, children }) => (
  <span data-alias={CHAPTER_ALIAS[chapter][locale]} className="omote-glitch block">{children}</span>
);

/** ヘッダーのリンク。見出しと同じ故障が、左から右へ伝わるように起きる */
export const GlitchNavLabel: FC<GlitchProps> = ({ chapter, locale, children }) => (
  <span data-alias={NAV_ALIAS[chapter][locale]} className="omote-glitch omote-glitch-nav inline-block">{children}</span>
);
