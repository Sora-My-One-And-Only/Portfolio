import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { deck } from '../../../lib/xvi/deck';
import type { AboutProps } from '../props';
import { XviTitle } from './XviTitle';

/** プロフィール：街の中に立つ 4 本の結晶の柱が、4 つの話題の入口。名前は、柱の面に縦に彫ってある。指すと、足もとから火が上がる */
export const XviAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const on = (i: number) => () => { deck.spike = i; }, off = () => { deck.spike = -1; };
  return (
    <section id="about" className="xv-about">
      <div className="xv-about-words">
        <XviTitle>{c.aboutTitle}</XviTitle>
        <p className="xv-lead">{c.aboutLead}</p>
        <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      </div>
      <ul className="xv-spikes" data-near="1">
        {PROFILE_TOPICS.map((topic, i) => (
          <li key={topic}><button type="button" className="xv-spike" data-sheet={`spike-${i}`} onPointerEnter={on(i)} onPointerLeave={off} onFocus={on(i)} onBlur={off} onClick={() => { off(); onOpenProfile(topic); }}><b>{t.cards[topic].title}</b><span>{counts[topic]}</span></button></li>
        ))}
      </ul>
    </section>
  );
};
