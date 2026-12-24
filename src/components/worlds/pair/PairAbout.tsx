import { useState, type FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { PairTitle } from './PairTitle';

/** プロフィール：開いた 1 冊の絵本。左が自己紹介、右はしおりの付いた 4 つのページで、選ぶと中身が紙から起き上がる */
export const PairAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [page, setPage] = useState(0);
  const topic = PROFILE_TOPICS[page];
  return (
    <section id="about" className="pr-about">
      <div className="pr-book">
        <div className="pr-leaf">
          <PairTitle>{c.aboutTitle}</PairTitle>
          <p>{c.aboutLead}</p>
          <dl>
            {getSummaryRows(locale).map(row => (
              <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
            ))}
          </dl>
        </div>
        <div className="pr-leaf pr-leaf-right">
          <div key={topic} className="pr-popup">
            <h3>{t.cards[topic].title}</h3>
            <p>{t.cards[topic].lead}</p>
            <div aria-hidden="true"><CardPreview topic={topic} locale={locale} /></div>
          </div>
          <div className="pr-ribbons">
            {PROFILE_TOPICS.map((one, i) => (
              <button key={one} type="button" data-on={i === page || undefined} onPointerEnter={() => setPage(i)} onFocus={() => setPage(i)} onClick={() => onOpenProfile(one)}>{t.cards[one].title}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
