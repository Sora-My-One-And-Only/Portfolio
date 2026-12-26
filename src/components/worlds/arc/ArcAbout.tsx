import type { CSSProperties, FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { deck, LANES } from '../../../lib/arc/deck';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Slid } from './ArcBits';

/** プロフィール：下りてきた 4 本の色帯が、1 本ずつ右へ曲がって太くなり、そのまま 4 つの入口になる */
export const ArcAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const point = (row: number) => ({ onPointerEnter: () => { deck.row = row; }, onPointerLeave: () => { deck.row = -1; }, onFocus: () => { deck.row = row; }, onBlur: () => { deck.row = -1; } });
  return (
    <section id="about" className="ar-about ar-paper">
      <i className="ar-trunk" data-run="trunk" aria-hidden="true" />
      <Slid className="ar-about-head"><h2 className="ar-title">{c.aboutTitle}</h2><p className="ar-lead">{c.aboutLead}</p></Slid>
      <Slid className="ar-self" wait={140}><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Slid>
      <ul className="ar-doors">
        {PROFILE_TOPICS.map((topic, i) => <li key={topic}><button type="button" data-run={`row-${i}`} style={{ '--lane': LANES[3 - i], '--n': i } as CSSProperties} {...point(i)} onClick={() => onOpenProfile(topic)}><b>{t.cards[topic].title}</b><small>{counts[topic]}</small><ArrowRight aria-hidden="true" /></button></li>)}
      </ul>
    </section>
  );
};
