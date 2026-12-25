import type { FC } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../../content/interface-copy';
import { canOpenInterest } from '../../../../content/interest-details';
import { getProfileRows } from '../../../../content/personal-rows';
import { PROFILE_COPY } from '../../../../content/profile';
import { INTERESTS, INTEREST_NOTE, type InterestIconId } from '../../../../content/profile/interests';
import { INTRO_SECTIONS } from '../../../../content/profile/introduction';
import { STRENGTHS, WEAKNESSES } from '../../../../content/profile/traits';
import { ProfilePhoto } from '../../../profile/ProfilePhoto';
import { INTEREST_ICONS } from '../../../profile/icons';
import { StrandFavorites } from './StrandFavorites';

/** 自己紹介：写真と荷札 → 4 つの話 → 長所と短所（左右の荷物で、つり合いを取る）→ 趣味（背負って歩く箱）→ 好きなゲーム */
export const StrandIntro: FC<{ locale: Locale; onOpenInterest: (id: InterestIconId) => void }> = ({ locale, onOpenInterest }) => {
  const t = PROFILE_COPY[locale];
  return (
    <>
      <section className="st-id">
        <div className="st-slip">
          <dl>
            {getProfileRows(locale).map(row => (
              <div key={row.key}>
                <dt>{row.label}</dt>
                <dd>{row.href ? <a href={row.href}>{row.value}</a> : row.value}{row.sub && <small>{row.sub}</small>}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ProfilePhoto locale={locale} />
      </section>

      <section className="st-words">
        {INTRO_SECTIONS.map((section, i) => (
          <div key={i}><h2>{section.heading[locale]}</h2><p>{section.body[locale]}</p></div>
        ))}
      </section>

      <section className="st-balance">
        <h2>{t.strengths}</h2>
        <h2>{t.weaknesses}</h2>
        <ul>
          {STRENGTHS.map((item, i) => <li key={i}><h3>{item.title[locale]}</h3><p>{item.body[locale]}</p></li>)}
        </ul>
        <ul>
          {WEAKNESSES.map((item, i) => <li key={i}><h3>{item.title[locale]}</h3><p>{item.body[locale]}</p></li>)}
        </ul>
      </section>

      <section className="st-packs">
        <h2>{t.interests}</h2>
        <p>{INTEREST_NOTE[locale]}</p>
        <ul>
          {INTERESTS.map(({ id, label }) => {
            const Icon = INTEREST_ICONS[id];
            const face = <><Icon strokeWidth={1.2} /><strong>{label[locale]}</strong></>;
            return (
              <li key={id}>
                {canOpenInterest(id) ? <button type="button" onClick={() => onOpenInterest(id)}>{face}<ArrowRight strokeWidth={1.3} /></button> : <div>{face}</div>}
              </li>
            );
          })}
        </ul>
      </section>

      <StrandFavorites locale={locale} />
    </>
  );
};
