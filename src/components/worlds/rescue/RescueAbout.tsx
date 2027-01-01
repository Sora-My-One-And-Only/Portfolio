import { useState, type FC } from 'react';
import sheet from '../../../assets/scenes/rescue/sheet.webp';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { cue } from '../../../lib/stage/cue';
import { CardPreview } from '../../profile/ProfileCards';
import { Egg } from '../Egg';
import type { AboutProps } from '../props';

/** プロフィール：村の教会。拾った 1 枚の書類に本人の記録、祭壇の 4 枚の色ガラスに 4 つの項目。指した窓の光だけが、強く床へ落ちる */
export const RescueAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [topic, setTopic] = useState<ProfileTopic>();
  const look = (one?: ProfileTopic) => () => { setTopic(one); cue(one ? PROFILE_TOPICS.indexOf(one) : -1)(); };
  return (
    <section id="about" className="rs-screen">
      <div className="rs-stage rs-about">
        <div className="rs-file">
          <img src={sheet} alt="" />
          <h2>{c.aboutTitle}</h2>
          <p>{c.aboutLead}</p>
          <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        </div>
        <ul className="rs-windows">
          {/* 場所は、窓に合わせて、背景のほうが動かす（lib/stage/rescue/church.ts の pins） */}
          {PROFILE_TOPICS.map(one => (
            <li key={one} data-pin={one} data-panel-pin>
              <button type="button" onPointerEnter={look(one)} onPointerLeave={look()} onFocus={look(one)} onBlur={look()} onClick={() => onOpenProfile(one)}>
                <strong>{t.cards[one].title}</strong><span>{t.cards[one].lead}</span>
              </button>
            </li>
          ))}
        </ul>
        {topic && <div key={topic} className="rs-photo" aria-hidden="true"><div><CardPreview topic={topic} locale={locale} /></div></div>}
        <Egg name="rope" label={RESCUE_WORDS[locale].rope} room={1} size={150} wide />
      </div>
    </section>
  );
};
