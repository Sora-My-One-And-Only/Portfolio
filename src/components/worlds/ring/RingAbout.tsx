import { useState, type FC } from 'react';
import runeIntro from '../../../assets/textures/ring/rune-intro.webp';
import runePlaylog from '../../../assets/textures/ring/rune-playlog.webp';
import runeQa from '../../../assets/textures/ring/rune-qa.webp';
import runeSkills from '../../../assets/textures/ring/rune-skills.webp';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { Discovered } from './Discovered';

/** 4 つの入口の、大きな輪の印（作り方は scripts/scenes/ring_runes.py） */
const RUNES = { intro: runeIntro, qa: runeQa, playlog: runePlaylog, skills: runeSkills };

/** プロフィール：祝福で休んでいる間に開く、ステータスの画面。左に素性、右に 4 つの大きな輪の印。真ん中は空けて、大樹を見せる */
export const RingAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [lit, setLit] = useState(0);
  const topic = PROFILE_TOPICS[lit];
  return (
    <section id="about" className="rg-about">
      <div className="rg-status">
        <Discovered>{c.aboutTitle}</Discovered>
        <p className="rg-lead">{c.aboutLead}</p>
        <dl>
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
      </div>
      <div className="rg-equip">
        <div className="rg-runes">
          {PROFILE_TOPICS.map((one, i) => (
            <button key={one} type="button" data-lit={i === lit || undefined} onPointerEnter={() => setLit(i)} onFocus={() => setLit(i)} onClick={() => onOpenProfile(one)}>
              <i aria-hidden="true"><img src={RUNES[one]} alt="" width={640} height={640} /></i>
              <span>{t.cards[one].title}</span>
            </button>
          ))}
        </div>
        <div className="rg-rune-words" aria-hidden="true"><CardPreview key={topic} topic={topic} locale={locale} /></div>
      </div>
    </section>
  );
};
