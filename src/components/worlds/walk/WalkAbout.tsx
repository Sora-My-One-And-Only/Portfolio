import type { CSSProperties, FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { link } from '../../../lib/walk/link';
import type { AboutProps } from '../props';
import { Stop, WalkTitle } from './WalkBits';

/** プロフィール：道ばたの告示板に、名前や学校。4 羽が、1 枚ずつ、手作りの札を掲げている */
export const WalkAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const point = (i: number) => ({ onPointerEnter: () => { link.card = i; }, onPointerLeave: () => { link.card = -1; }, onFocus: () => { link.card = i; }, onBlur: () => { link.card = -1; } });
  return (
    <Stop id="about" n={1} className="wk-about">
      <div className="wk-head"><WalkTitle>{c.aboutTitle}</WalkTitle><p className="wk-lead">{c.aboutLead}</p></div>
      <div className="wk-notice wk-plate" data-seat="notice"><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
      <ul className="wk-cards">
        {PROFILE_TOPICS.map((topic, i) => <li key={topic} data-seat={`card-${i}`} className="wk-plate" style={{ '--n': i } as CSSProperties}><button type="button" {...point(i)} onClick={() => onOpenProfile(topic)}><i aria-hidden="true">{i + 1}</i><b>{t.cards[topic].title}</b><small>{counts[topic]}</small></button></li>)}
      </ul>
    </Stop>
  );
};
