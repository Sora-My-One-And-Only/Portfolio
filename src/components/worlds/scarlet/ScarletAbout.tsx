import type { CSSProperties, FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { link } from '../../../lib/scarlet/link';
import type { AboutProps } from '../props';
import { CutTitle, Socket, Torn } from './ScarletBits';

/** プロフィール：標志の地面と同じ、△▽△▽ の帯。4 つの入口が、線をつないで借りる、4 つの力になっている */
export const ScarletAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const point = (i: number) => ({ onPointerEnter: () => { link.power = i; }, onPointerLeave: () => { link.power = -1; }, onFocus: () => { link.power = i; }, onBlur: () => { link.power = -1; } });
  return (
    <section id="about" className="sc-about">
      <Torn className="sc-about-head"><CutTitle>{c.aboutTitle}</CutTitle><p className="sc-lead">{c.aboutLead}</p></Torn>
      <Torn className="sc-self" wait={140}><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Torn>
      <ul className="sc-powers">
        {PROFILE_TOPICS.map((topic, i) => <li key={topic} data-view={`power-${i}`} data-shape={i % 2 ? 'down' : 'up'} style={{ '--n': i } as CSSProperties}><Socket rope={`${i}`} /><button type="button" {...point(i)} onClick={() => onOpenProfile(topic)}><span className="sc-tag"><b>{t.cards[topic].title}</b><small>{counts[topic]}</small></span></button></li>)}
      </ul>
    </section>
  );
};
