import { useState, type FC } from 'react';
import badge from '../../../assets/textures/sky/badge.webp';
import chest from '../../../assets/textures/sky/chest.webp';
import flag0 from '../../../assets/textures/sky/flag-0.webp';
import flag1 from '../../../assets/textures/sky/flag-1.webp';
import flag2 from '../../../assets/textures/sky/flag-2.webp';
import flag3 from '../../../assets/textures/sky/flag-3.webp';
import quill from '../../../assets/textures/sky/quill.webp';
import tools from '../../../assets/textures/sky/tools.webp';
import yard from '../../../assets/textures/sky/yard.webp';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { SkyCrab } from './SkyEggs';
import { SkyTitle } from './SkyTitle';
import { SkySheet } from './SkyVoyage';

/** 入口ごとの旗と、旗印：羅針盤・羽根ペン・宝箱・道具 */
const FLAGS = [flag0, flag1, flag2, flag3];
const SIGNS = [badge, quill, chest, tools];

/** プロフィール：帆桁に掲げた 4 枚の旗が、4 つの入口。指した旗が風を受け、左に中身が見える */
export const SkyAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [near, setNear] = useState(0);
  const topic = PROFILE_TOPICS[near];
  return (
    <SkySheet id="about" className="sk-about" eggs={<SkyCrab id="town" room={1} locale={locale} />}>
      <div className="sk-about-words">
        <SkyTitle>{c.aboutTitle}</SkyTitle>
        <p className="sk-lead">{c.aboutLead}</p>
        <dl>
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
        <div className="sk-glimpse" data-flag={near} aria-hidden="true"><CardPreview key={topic} topic={topic} locale={locale} /></div>
      </div>
      <div className="sk-flags">
        <img className="sk-flags-yard" src={yard} alt="" />
        {PROFILE_TOPICS.map((one, i) => (
          <button key={one} type="button" data-near={i === near || undefined} onPointerEnter={() => setNear(i)} onFocus={() => setNear(i)} onClick={() => onOpenProfile(one)}>
            <img src={FLAGS[i]} alt="" />
            <span><img src={SIGNS[i]} alt="" />{t.cards[one].title}</span>
          </button>
        ))}
      </div>
    </SkySheet>
  );
};
