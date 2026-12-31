import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/mgs/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Title } from './MgsBits';

const point = (i: number) => () => { link.topic = i; };
/** プロフィール：映画の頭に流れる、出演者の字幕。右へ左へずらして並べる。4 つの項目は、箱の 4 つの面で、指した面が、こちらを向く */
export const MgsAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="mg-chapter mg-about">
      <div className="mg-stage"><Band />
        <div className="mg-in"><div className="mg-credits">
          <Title no={1}>{c.aboutTitle}</Title><p className="mg-lead">{c.aboutLead}</p>
          <dl className="mg-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
          <div className="mg-sides">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" onPointerEnter={point(i)} onPointerLeave={point(-1)} onFocus={point(i)} onBlur={point(-1)} onClick={() => { link.topic = -1; onOpenProfile(topic); }}><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
        </div></div>
      </div>
    </section>
  );
};
