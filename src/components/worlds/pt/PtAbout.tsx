import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { link } from '../../../lib/pt/link';
import type { AboutProps } from '../props';
import { Lap, Title } from './PtBits';

/** プロフィール：家族写真と、鍵掛け。4 本の古い鍵が、4 つの入口。鍵の下の紙の札に、行き先が書いてある */
export const PtAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const near = (i: number) => { const point = () => { link.key = i; link.rung = performance.now(); }, leave = () => { if (link.key === i) link.key = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Lap id="about">
      <div className="hw-intro" data-damp><Title name="about" locale={locale}>{c.aboutTitle}</Title><p className="hw-lead">{c.aboutLead}</p></div>
      <i className="hw-photo" data-seat="photo" aria-hidden="true" />
      <dl className="hw-facts" data-damp>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      <div className="hw-keys" data-seat="board">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="hw-key" data-kind={topic} {...near(i)} onClick={() => onOpenProfile(topic)}><i data-seat={`key${i}`} aria-hidden="true" /><span data-seat={`tag${i}`}><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
    </Lap>
  );
};
