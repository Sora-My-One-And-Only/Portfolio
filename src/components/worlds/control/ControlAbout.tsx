import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/control/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Title } from './ControlBits';

const point = (i: number) => () => { link.topic = i; };
/** プロフィール：書庫の壁。4 つの引き出しが石のまま並び、指すと、赤い明かりをもらしながら、手前へ出てくる */
export const ControlAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="ct-chapter ct-about">
      <div className="ct-stage"><Band />
        <div className="ct-in">
          <Title locale={locale}>{c.aboutTitle}</Title>
          <div className="ct-text" data-slab="text"><p className="ct-lead">{c.aboutLead}</p><dl className="ct-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
          <div className="ct-drawers">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" data-slab={`drawer${i}`} data-rides={`drawer${i}`} onPointerEnter={point(i)} onPointerLeave={point(-1)} onFocus={point(i)} onBlur={point(-1)} onClick={() => { link.topic = -1; onOpenProfile(topic); }}><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
        </div>
      </div>
    </section>
  );
};
