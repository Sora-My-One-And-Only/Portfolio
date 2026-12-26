import { useState, type FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { TOOLS } from './art';
import { HiddenEgg } from './eggs';
import { PixelArt } from './PixelArt';
import { PixelText } from './PixelText';
import { Candles } from './WellSecrets';

const INK = { '#': '#120b26', o: '#ffe27a', x: '#ff6fb5' };

/** プロフィール：拾った道具を選ぶ画面。4 つの道具が、4 つの入口になる */
export const WellAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [held, setHeld] = useState(0);
  const topic = PROFILE_TOPICS[held];
  return (
    <section id="about" className="wl-section wl-about">
      <div className="wl-box">
        <h2><PixelText text={c.aboutTitle} /></h2>
        <p className="wl-lead">{c.aboutLead}</p>
        <dl className="wl-facts">
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
      </div>
      <div className="wl-bag">
        <ul>
          {PROFILE_TOPICS.map((one, i) => (
            <li key={one}>
              <button type="button" data-on={i === held || undefined} onPointerEnter={() => setHeld(i)} onFocus={() => setHeld(i)} onClick={() => onOpenProfile(one)}>
                <PixelArt rows={TOOLS[one]} colors={INK} />
                <span>{t.cards[one].title}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="wl-box wl-bag-info" aria-hidden="true"><CardPreview topic={topic} locale={locale} /></div>
      </div>
      <Candles room={1} locale={locale} />
      <HiddenEgg n={1} locale={locale} />
    </section>
  );
};
