import { useContext } from 'react';
import { ANALYSIS_COPY } from '../content/game-analysis';
import type { Locale } from '../content/interface-copy';
import { OMOTE_COPY } from '../content/omote/copy';
import { PROFILE_WORDS, missingRows } from '../content/omote/profile-words';
import type { PersonalRow } from '../content/personal-rows';
import { PROFILE_COPY } from '../content/profile';
import { CONTACT_COPY } from '../content/section-copy';
import { EDITORIAL_COPY } from '../content/site-copy';
import { ALL_WORKS_COPY } from '../content/works/copy';
import { LampContext } from '../lib/lamp';

/**
 * 表版の 1 階層目に出す文言。明かりがある間は里版と同じふつうの言葉で、割れて暗くなると、
 * いなくなった人を捜している側の言葉（content/omote/）に替わる。
 */
export function useSurfaceWords(locale: Locale) {
  const out = useContext(LampContext) === 'out';
  const editorial = EDITORIAL_COPY[locale];
  const profile = PROFILE_COPY[locale];
  const t = OMOTE_COPY[locale];
  if (out) {
    const { cards, open } = PROFILE_WORDS[locale];
    return {
      cards, openCard: open, openWork: t.openWork, proposal: t.proposal, locked: t.sealed, lockedNote: t.sealedNote,
      rows: (rows: PersonalRow[]) => missingRows(rows, locale),
      /** 章の前置き。null なら ShiftingLead が書き換えていく */
      leads: null,
    };
  }
  return {
    cards: profile.cards, openCard: profile.openCard, openWork: editorial.openSpec, proposal: ALL_WORKS_COPY[locale].proposal,
    locked: t.locked, lockedNote: '',
    rows: (rows: PersonalRow[]) => rows,
    leads: { about: editorial.aboutLead, works: editorial.worksLead, analysis: ANALYSIS_COPY[locale].lead, contact: CONTACT_COPY[locale].lead },
  };
}
