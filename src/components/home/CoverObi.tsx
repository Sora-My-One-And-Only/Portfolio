import type { FC } from 'react';
import { CONTENTS, OBI_COUNTS } from '../../content/artbook/cover';
import { PAGE } from '../../content/artbook/pages';
import { GAME_ANALYSES } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';
import { hasContact, SHOW_PLACEHOLDERS } from '../../content/personal';
import { CONTACT_COPY } from '../../content/section-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { PROJECTS_DATA } from '../../content/works';
import type { Section } from '../../lib/navigation';
import { soundFX } from '../../lib/sound';

const plans = PROJECTS_DATA.filter((work) => work.proposalPdf).length;

/** 設定資料集の表紙に巻いた帯。何の本かと、ページ番号の付いた目次。目次を押すと、その章へ送る */
export const CoverObi: FC<{ locale: Locale; onGo: (id: Section) => void }> = ({ locale, onGo }) => {
  const c = EDITORIAL_COPY[locale];
  const contents: { id: Section; label: string; page: number }[] = [
    { id: 'about', label: c.nav.about, page: PAGE.about },
    { id: 'works', label: c.nav.works, page: PAGE.arcane },
    { id: 'analysis', label: c.nav.analysis, page: PAGE.analysis },
    ...(hasContact || SHOW_PLACEHOLDERS ? [{ id: 'contact' as const, label: CONTACT_COPY[locale].title, page: PAGE.closing }] : []),
  ];

  return (
    <div className="cover-obi">
      <div>
        <p className="cover-obi-title">{c.titleMain}</p>
        <p className="cover-obi-counts">{OBI_COUNTS[locale](plans, PROJECTS_DATA.length - plans, GAME_ANALYSES.length)}</p>
      </div>
      <nav aria-label={CONTENTS[locale]}>
        <ul>
          {contents.map(({ id, label, page }) => (
            <li key={id}>
              <button type="button" onMouseEnter={() => soundFX.playBlip(560)} onClick={() => onGo(id)}><span>{label}</span><b>{page}</b></button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
