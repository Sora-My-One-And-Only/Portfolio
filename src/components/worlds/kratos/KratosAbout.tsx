import { useState, type FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { Piece } from '../../../lib/scene/kratos-pieces';
import { soundFX } from '../../../lib/sound';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { Boss } from './Boss';
import { Raven } from './KratosEggs';
import { KratosTitle } from './KratosTitle';
import { Relief } from './Relief';

/** 自己紹介は面、ひととなりは 2 羽の大がらす、プレイ履歴はコントローラー、スキルは鍛冶の道具 */
const CARVED: Record<ProfileTopic, Piece> = { intro: 'mask', qa: 'ravens', playlog: 'pad', skills: 'tools' };

/** プロフィール：壁の 4 つのくぼみに彫った像。火を近づけると、目や刻み目が光って、下に中身が出る */
export const KratosAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [struck, setStruck] = useState(0);
  const strike = (i: number) => {
    if (i === struck) return;
    soundFX.playBlip();
    setStruck(i);
  };
  const topic = PROFILE_TOPICS[struck];
  return (
    <section id="about" className="kr-section kr-about">
      <div className="kr-tale">
        <div data-soot="0.66">
          <KratosTitle runes="ᚹᛖᚱ">{c.aboutTitle}</KratosTitle>
          <p className="kr-lead">{c.aboutLead}</p>
          <dl>
            {getSummaryRows(locale).map(row => (
              <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <div className="kr-niches">
        {PROFILE_TOPICS.map((one, i) => (
          <button key={one} type="button" data-struck={i === struck || undefined} onPointerEnter={() => strike(i)} onFocus={() => strike(i)} onClick={() => onOpenProfile(one)}>
            <Relief piece={CARVED[one]} lit={i === struck} /><span>{t.cards[one].title}</span>
          </button>
        ))}
        {/* i は、4 つの名前の列のすす。たいまつが後ろを通っても、名前が読めるように */}
        <div className="kr-verse" aria-hidden="true"><i data-soot="0.62" /><div data-soot="0.72"><CardPreview key={topic} topic={topic} locale={locale} /></div></div>
        <Raven at="about" locale={locale} />
      </div>
      <Boss rune="rune-w" />
    </section>
  );
};
