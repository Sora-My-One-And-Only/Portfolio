import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { link } from '../../../lib/hifi/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Cap, Cell, Leaf, Sfx, Title } from './HifiBits';

const ROOMS: Record<ProfileTopic, string> = { intro: 'mic', qa: 'talk', playlog: 'pads', skills: 'pedals' };
/** プロフィール：左に、本人の札。右に、バンドの海報のような、斜めの 4 枚。指すと、その楽器が前へ出て、拍に合わせて鳴る */
export const HifiAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <Leaf id="about">
      <Title>{c.aboutTitle}</Title>
      <Cap className="hf-lead hf-about-lead" land={1}><p>{c.aboutLead}</p></Cap>
      <Cap className="hf-facts" land={2}><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Cap>
      <Cell name="cafe" land={1} quad="0,0.02 1,0 0.98,1 0,1" />
      <div className="hf-band">{PROFILE_TOPICS.map((topic, i) => {
        const point = () => { link.topic = i; }, leave = () => { if (link.topic === i) link.topic = -1; };
        return <button key={topic} type="button" className="hf-cell hf-member" data-cell={ROOMS[topic]} data-lean="" data-land={2 + i} onPointerEnter={point} onPointerLeave={leave} onFocus={point} onBlur={leave} onClick={() => onOpenProfile(topic)}><Sfx>{HIFI_WORDS[locale].topics[i]}</Sfx><span className="hf-plate"><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>;
      })}</div>
    </Leaf>
  );
};
