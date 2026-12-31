import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/kirby/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Side, Title } from './KirbyBits';

/** プロフィール：自動販売機。4 つの品と、草に立てた 4 枚の値札が、4 つの入口。指すと、その品が跳ねる */
export const KirbyAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const near = (i: number) => { const point = () => { link.topic = i; }, leave = () => { if (link.topic === i) link.topic = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Side id="about" seat={PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="kb-good" tabIndex={-1} aria-hidden="true" {...near(i)} onClick={() => onOpenProfile(topic)} />)}>
      <div className="kb-page">
        <Title>{c.aboutTitle}</Title>
        <p className="kb-lead">{c.aboutLead}</p>
        <dl className="kb-facts">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      </div>
      <div className="kb-tags">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="kb-tag" data-kind={topic} {...near(i)} onClick={() => onOpenProfile(topic)}><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
    </Side>
  );
};
