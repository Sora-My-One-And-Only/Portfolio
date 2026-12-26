import { useState, useSyncExternalStore, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { CHIPS, unit } from '../../../lib/nier/unit';
import { allPlayHours } from '../../../lib/playlog/statistics';
import { soundFX } from '../../../lib/sound';
import type { AboutProps } from '../props';
import { Pixels } from './Pixels';

/** プロフィール：左に個体の情報。右は記憶領域で、4 つの話題が大きな芯片として差さっている。下の小さな芯片は、このページ自身の部品で、ほんとうに抜ける */
export const NierAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale], words = NIER_WORDS[locale], { out } = useSyncExternalStore(unit.watch, unit.look), [at, setAt] = useState<ProfileTopic>('intro');
  const counts: Record<ProfileTopic, [string, string]> = { intro: [String(INTERESTS.length), t.interests], qa: [String(PROFILE_QA.length), 'Q&A'], playlog: [String(allPlayHours), t.hoursUnit], skills: [String(DESIGN_SKILLS.length), t.designSkills] };
  return (
    <section id="about" className="ni-about">
      <div className="ni-about-words" data-clear>
        <h2 className="ni-heading">{c.aboutTitle}</h2>
        <p className="ni-lead">{c.aboutLead}</p>
        <dl className="ni-facts">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      </div>
      <div className="ni-board" data-clear>
        <ul className="ni-topics">
          {PROFILE_TOPICS.map(topic => (
            <li key={topic} data-topic={topic}>
              <button type="button" className="ni-chip" data-at={topic === at || undefined} onPointerEnter={() => setAt(topic)} onFocus={() => setAt(topic)} onClick={() => onOpenProfile(topic)}>
                <b>{t.cards[topic].title}</b><span>{t.cards[topic].lead}</span>
                <em><strong>{counts[topic][0]}</strong>{counts[topic][1]}</em><ArrowRight aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <ul className="ni-parts">
          {CHIPS.map(chip => (
            <li key={chip}><button type="button" className="ni-part" data-quiet data-out={out.has(chip) || undefined} aria-pressed={!out.has(chip)} aria-label={words.pull.replace('{n}', words.chips[chip])} onClick={() => { soundFX.playBlip(out.has(chip) ? 520 : 260); unit.toggle(chip); }}><Pixels name={chip} /><span>{words.chips[chip]}</span></button></li>
          ))}
        </ul>
      </div>
    </section>
  );
};
