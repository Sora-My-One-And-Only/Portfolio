import { useState } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SPREAD_COPY } from '../../../content/artbook/works';
import { getProposalDeck } from '../../../content/proposals';
import type { ProjectSpec } from '../../../content/works/types';
import { soundFX } from '../../../lib/sound';
import { DeckLayer } from '../book/DeckLayer';

/** 作品の見開きから、企画書を開くための道具。layer は、見開きのどこかに置いておく */
export function useDeck(project: ProjectSpec, locale: Locale) {
  const [reading, setReading] = useState<{ page?: number } | null>(null);
  const t = SPREAD_COPY[locale];
  const open = (page?: number) => {
    soundFX.playSelect();
    setReading({ page });
  };
  return {
    pages: getProposalDeck(project.id)?.pages.length ?? 0,
    open,
    /** その絵が載っているページ（Plate の source に渡す） */
    from: (page: number) => ({ label: t.page(page), hint: t.openPage(page), open: () => open(page) }),
    layer: reading && <DeckLayer project={project} page={reading.page} locale={locale} onClose={() => setReading(null)} />,
  };
}
