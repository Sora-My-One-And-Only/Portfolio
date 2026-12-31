import type { CSSProperties, FC, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { PAGE } from '../../content/artbook/pages';
import { RABBIT_NOTES } from '../../content/artbook/rabbit';
import type { Locale } from '../../content/interface-copy';
import { getSummaryRows } from '../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../content/profile';
import { FEATURED_INTEREST_IDS, INTERESTS } from '../../content/profile/interests';
import { INTRO_CARD_SUMMARY } from '../../content/profile/introduction';
import { PROFILE_QA } from '../../content/profile/qa';
import { TOOL_SKILLS } from '../../content/profile/skills';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { allPlayHours, platformGroups } from '../../lib/playlog/statistics';
import { soundFX } from '../../lib/sound';
import { RabbitSheet } from './about/RabbitSheet';
import { Spread } from './book/Spread';

const MORE: Record<Locale, string> = { ja: '詳しいプロフィールを見る', zh: '查看完整资料', en: 'Full profile' };
const longest = Math.max(...platformGroups.map(({ hours }) => hours));
const likes = INTERESTS.filter((it) => (FEATURED_INTEREST_IDS as string[]).includes(it.id));

/** 4 つの入口に、中身の一部をそのまま見せる */
const glimpse = (topic: ProfileTopic, locale: Locale): ReactNode => {
  const listed = (words: string[]) => words.join(locale === 'en' ? ', ' : '、');
  if (topic === 'intro') return <><p>{INTRO_CARD_SUMMARY[locale]}</p><p><em>{PROFILE_COPY[locale].interests}</em>{listed(likes.map((it) => it.label[locale]))}</p></>;
  if (topic === 'qa') return <><p><em>{PROFILE_QA[0].q[locale]}</em></p><p>{PROFILE_QA[0].a[locale]}</p></>;
  if (topic === 'skills') return <p>{listed(TOOL_SKILLS)}</p>;
  const unit = PROFILE_COPY[locale].hoursUnit;
  return (
    <>
      <p className="bk-hours"><b>{allPlayHours.toLocaleString('en-US')}</b>{unit}</p>
      <ul className="bk-hours-by">
        {platformGroups.map(({ platform, hours }) => (
          <li key={platform.id} style={{ '--part': hours / longest } as CSSProperties}>
            <span>{platform.label}</span><i aria-hidden="true" /><span>{hours.toLocaleString('en-US')}{unit}</span>
          </li>
        ))}
      </ul>
    </>
  );
};

/**
 * プロフィールの章 (`#about`)。設定資料集の、人物のページ。
 * 左は標志のうさぎの設定画、右は作った人の紹介と、専用ページへの 4 つの入口
 */
export const AboutSection: FC<{
  locale: Locale;
  onOpenProfile: (topic: ProfileTopic) => void;
}> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const { cards } = PROFILE_COPY[locale];

  return (
    <section id="about" className="bk bk-about">
      <Spread page={PAGE.about} left={RABBIT_NOTES.title[locale]} right={c.nav.about}>
        <RabbitSheet locale={locale} />
        <div className="bk-leaf bk-person">
          <h2>{c.aboutTitle}</h2>
          <p className="bk-lead">{c.aboutLead}</p>
          <dl className="bk-rows">
            {getSummaryRows(locale).map((row) => (
              <div key={row.key} data-row={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
            ))}
          </dl>
          <ul className="bk-topics">
            {PROFILE_TOPICS.map((topic) => (
              <li key={topic}>
                <button type="button" onMouseEnter={() => soundFX.playBlip(580)} onClick={() => onOpenProfile(topic)}>
                  <strong>{cards[topic].title}<ArrowRight aria-hidden="true" /></strong>
                  {glimpse(topic, locale)}
                </button>
              </li>
            ))}
          </ul>
          <div className="bk-actions">
            <button type="button" className="bk-btn" data-main onMouseEnter={() => soundFX.playBlip(580)} onClick={() => onOpenProfile('intro')}>
              {MORE[locale]}<ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </Spread>
    </section>
  );
};
