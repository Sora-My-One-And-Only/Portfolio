import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Ink, Road, Seat, Title } from './SplatBits';
import { Pict, Strip } from './SplatPicts';

/** プロフィール：ローラーで塗った帯の上に、4 行。4 つの項目は、荷札のシールの、絵の印 */
export const SplatAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="sp-chapter sp-about">
      <Title>{c.aboutTitle}</Title>
      <Ink ink="b roller" className="sp-facts"><p className="sp-lead">{c.aboutLead}</p><dl className="sp-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Ink>
      <div className="sp-label" data-keep>
        <div className="sp-label-in">
          <Strip locale={locale} note={SPLAT_WORDS[locale].tag} />
          <div className="sp-topics">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="sp-topic" onClick={() => onOpenProfile(topic)}><Pict name={topic} seed={i} /><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
        </div>
      </div>
      <Road name="about-in" /><Road name="about" rest /><Road name="about-mid" /><Road name="about-out" />
      <Seat name="sign" /><Seat name="sign-pool" pool />
    </section>
  );
};
