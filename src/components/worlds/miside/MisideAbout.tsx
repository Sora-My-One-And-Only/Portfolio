import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/miside/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Title } from './MisideBits';

const point = (i: number) => () => { link.topic = i; };
/** プロフィール：朝の部屋。4 つの項目は、ひもに洗濯ばさみで留めた、彼女の写真 */
export const MisideAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="mi-chapter mi-about">
      <div className="mi-stage"><Band />
        <div className="mi-in">
          <div className="mi-wall">
            <Title>{c.aboutTitle}</Title><p className="mi-lead">{c.aboutLead}</p>
            <dl className="mi-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
            <div className="mi-cord">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="mi-photo" data-photo onPointerEnter={point(i)} onPointerLeave={point(-1)} onFocus={point(i)} onBlur={point(-1)} onClick={() => { link.topic = -1; onOpenProfile(topic); }}><i aria-hidden="true" /><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
