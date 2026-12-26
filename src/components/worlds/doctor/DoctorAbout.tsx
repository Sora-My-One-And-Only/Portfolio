import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Title } from './DoctorBits';

/** プロフィール：夜の診察室。はさみ板の紙のカルテに自分のこと、監護仪の 4 本の波形が、もっと詳しいページへの入口（指すと、大きく打つ） */
export const DoctorAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, [number, string]> = { intro: [INTERESTS.length, t.interests], qa: [PROFILE_QA.length, ''], playlog: [allPlayHours, t.hoursUnit], skills: [DESIGN_SKILLS.length, ''] };
  return (
    <section id="about" className="hb-chapter hb-about">
      <div className="hb-stage"><Band />
        <div className="hb-in"><div className="hb-win">
          <div className="hb-head"><Title>{c.aboutTitle}</Title></div>
          <div className="hb-chart" data-sign="chart"><p className="hb-lead">{c.aboutLead}</p><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
          <div className="hb-scope" data-sign="scope">{PROFILE_TOPICS.map(topic => <button key={topic} type="button" data-sign="trace" data-topic={topic} onClick={() => onOpenProfile(topic)}><b>{t.cards[topic].title}</b><span>{notes[topic][0]}{notes[topic][1] && <small>{notes[topic][1]}</small>}</span></button>)}</div>
        </div></div>
      </div>
    </section>
  );
};
