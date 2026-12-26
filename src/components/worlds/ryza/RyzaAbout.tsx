import type { CSSProperties, FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { link } from '../../../lib/ryza/link';
import type { AboutProps } from '../props';
import { Brushed, InkTitle, RyzaSpot } from './RyzaBits';

/** プロフィール：敷き布の上に広げた、かばんの中身。帽子・日記・懐中時計・道具が、金の線で、ひとつの輪になっている */
export const RyzaAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const point = (i: number) => ({ onPointerEnter: () => { link.item = i; }, onPointerLeave: () => { link.item = -1; }, onFocus: () => { link.item = i; }, onBlur: () => { link.item = -1; } });
  return (
    <section id="about" className="rz-about">
      <Brushed className="rz-about-head"><InkTitle>{c.aboutTitle}</InkTitle><p className="rz-lead">{c.aboutLead}</p></Brushed>
      <Brushed className="rz-self" wait={160}><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Brushed>
      <ul className="rz-items">
        {PROFILE_TOPICS.map((topic, i) => <li key={topic} data-item={topic} style={{ '--n': i } as CSSProperties}><i data-view={`item-${i}`} aria-hidden="true" /><button type="button" {...point(i)} onClick={() => onOpenProfile(topic)}><span><b>{t.cards[topic].title}</b><small>{counts[topic]}</small></span></button></li>)}
      </ul>
      <i className="rz-burr" data-view="burr" aria-hidden="true" />
      <RyzaSpot egg="burr" label={RYZA_WORDS[locale].eggs.burr} />
    </section>
  );
};
