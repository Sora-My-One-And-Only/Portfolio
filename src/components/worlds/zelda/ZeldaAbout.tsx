import type { FC } from 'react';
import type { AboutProps } from '../props';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { deck } from '../../../lib/zelda/deck';
import { Brushed } from './Brushed';
import { ZeldaSpot } from './ZeldaSpot';

/** プロフィール：分かれ道。立っている道しるべの 4 枚の板が、4 つの話題の入口（文字は、板の面にぴったり重ねる） */
export const ZeldaAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const on = (i: number) => () => { deck.board = i; }, off = () => { deck.board = -1; };
  return (
    <section id="about" className="ze-about">
      <div className="ze-about-words">
        <Brushed>{c.aboutTitle}</Brushed>
        <div className="ze-slate">
          <p>{c.aboutLead}</p>
          <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        </div>
      </div>
      <ul className="ze-boards" data-near="1">
        {PROFILE_TOPICS.map((topic, i) => (
          <li key={topic}><button type="button" className="ze-board" data-sheet={`board-${i}`} onPointerEnter={on(i)} onPointerLeave={off} onFocus={on(i)} onBlur={off} onClick={() => onOpenProfile(topic)}><b>{t.cards[topic].title}</b><span>{counts[topic]}</span></button></li>
        ))}
      </ul>
      <ZeldaSpot egg="pot" label={ZELDA_WORDS[locale].eggs.pot} />
    </section>
  );
};
