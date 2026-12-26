import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { bloom } from '../../../lib/ori/link';
import type { AboutProps } from '../props';
import { Band, Title } from './OriBits';

/** プロフィール：苔むした太い幹に、光るつるが這っている。葉の 1 枚ずつに自分のこと、枝からさがった 4 つのつぼみは、もっと詳しいページへの入口（指すと咲く） */
export const OriAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="or-chapter or-about">
      <div className="or-stage"><Band />
        <div className="or-in">
          <div className="or-head"><Title>{c.aboutTitle}</Title><p className="or-lead">{c.aboutLead}</p></div>
          <dl className="or-facts"><i data-sign="vine" aria-hidden="true" />{getSummaryRows(locale).map(row => <div key={row.key}><dt><i data-sign="leaf" aria-hidden="true" />{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
          <div className="or-buds">{PROFILE_TOPICS.map(topic => <button key={topic} type="button" onPointerEnter={() => bloom(topic)} onPointerLeave={() => bloom(null)} onClick={() => onOpenProfile(topic)}><i data-sign="bud" aria-hidden="true" /><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
        </div>
      </div>
    </section>
  );
};
