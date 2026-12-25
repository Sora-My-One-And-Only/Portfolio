import { useState, type FC } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { soundFX } from '../../../lib/sound';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { PairTitle } from './PairTitle';

/** プロフィール：開いた 1 冊の絵本。左が自己紹介、右はしおりの付いた 4 つのページで、選ぶと中身が紙から起き上がる。
 *  押し方は、作品の章とそろえる：しおりを押すと、その場で切り替わり、出てきた紙（かボタン）を押すと、中のページが開く */
export const PairAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [page, setPage] = useState(0);
  const topic = PROFILE_TOPICS[page];
  const go = (i: number) => {
    if (i === page) return;
    soundFX.playTurn();
    setPage(i);
  };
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
          <div key={topic} className="pr-popup" aria-live="polite">
            <h3>{t.cards[topic].title}</h3>
            <p>{t.cards[topic].lead}</p>
            <div aria-hidden="true"><CardPreview topic={topic} locale={locale} /></div>
            <div className="world-actions">
              <button type="button" className="btn-3d-primary" onClick={() => onOpenProfile(topic)}><span>{t.openCard}</span><ArrowUpRight className="h-4 w-4 shrink-0" /></button>
            </div>
          </div>
          <div className="pr-ribbons">
            {PROFILE_TOPICS.map((one, i) => (
              <button key={one} type="button" aria-current={i === page || undefined} onClick={() => go(i)}>{t.cards[one].title}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
