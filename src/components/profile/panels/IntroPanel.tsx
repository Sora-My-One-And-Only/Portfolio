import { Fragment, type FC } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import {
  FAVORITE_GAMES,
  INTERESTS,
  INTEREST_GROUPS,
  INTEREST_NOTE,
  INTRO_SECTIONS,
  PROFILE_COPY,
  STRENGTHS,
  WEAKNESSES,
  type InterestIconId,
  type Trait,
} from '../../../content/profile';
import { canOpenInterest } from '../../../content/interest-details';
import { soundFX } from '../../../lib/sound';
import { getProfileRows } from '../../../content/personal-rows';
import { PersonalInfoList } from '../../common/PersonalInfoList';
import { INTEREST_ICONS } from '../icons';
import { ProfilePhoto } from '../ProfilePhoto';
import { SectionLabel } from './SectionLabel';

const TraitItem: FC<{ item: Trait; locale: Locale; accent: string }> = ({ item, locale, accent }) => (
  <div className="h-full pl-4 border-l-2" style={{ borderLeftColor: accent }}>
    <h4 className="font-editorial text-lg font-semibold tracking-tight">{item.title[locale]}</h4>
    <p className="mt-1.5 text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
      {item.body[locale]}
    </p>
  </div>
);

const TraitList: FC<{ items: Trait[]; locale: Locale; accent: string }> = ({ items, locale, accent }) => (
  <div className="space-y-6">
    {items.map((it, i) => (
      <TraitItem key={i} item={it} locale={locale} accent={accent} />
    ))}
  </div>
);

export const IntroPanel: FC<{ locale: Locale; onOpenInterest?: (id: InterestIconId) => void }> = ({
  locale,
  onOpenInterest,
}) => {
  const t = PROFILE_COPY[locale];
  return (
    <div className="space-y-16">
      {/* 基本情報（氏名・学校・学年・連絡先など全項目）。広い画面では左に本人の写真、右に 2 列の表 */}
      <section>
        <SectionLabel>{{ ja: '基本情報', zh: '基本信息', en: 'Basic info' }[locale]}</SectionLabel>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
          <div className="lg:col-span-5">
            <ProfilePhoto locale={locale} />
          </div>
          <div className="lg:col-span-7">
            <PersonalInfoList rows={getProfileRows(locale)} cols={2} />
          </div>
        </div>
      </section>

      {/* 経歴・制作の進め方 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        {INTRO_SECTIONS.map((sec, i) => (
          <section key={i}>
            <div className="text-xs font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-2">
              {String(i + 1).padStart(2, '0')}
            </div>
            <h3 className="font-editorial text-2xl font-semibold tracking-tight">{sec.heading[locale]}</h3>
            <p className="mt-3 text-sm sm:text-base text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-[1.9]">
              {sec.body[locale]}
            </p>
          </section>
        ))}
      </div>

      {/* 趣味・好きなゲーム */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 pt-10 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
        <section className="lg:col-span-4 space-y-5">
          <div>
            <SectionLabel>{t.interests}</SectionLabel>
            <div className="space-y-4">
              {INTEREST_GROUPS.map((group) => {
                const items = INTERESTS.filter((it) => it.group === group.id);
                return (
                  <div key={group.id}>
                    <div className="text-[11px] font-mono tracking-[0.14em] text-[var(--c-ink-3)] mb-2">
                      {group.label[locale]}
                    </div>
                    {/* 文字数が違っても札の大きさがそろうよう、同じ幅の 3 列に並べる */}
                    <div className="grid grid-cols-3 gap-2">
                      {items.map((it) => {
                        const Icon = INTEREST_ICONS[it.id];
                        const chipClass =
                          'w-full flex items-center gap-1.5 px-3 py-1.5 text-sm whitespace-nowrap bg-white dark:bg-[var(--c-surface)] border border-[var(--c-rule)] dark:border-[var(--c-rule)]';
                        const content = (
                          <>
                            <Icon className="w-3.5 h-3.5 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
                            <span>{it.label[locale]}</span>
                          </>
                        );
                        // 詳細ページに中身がある趣味だけボタンにする（ない趣味はただの札のまま）
                        return onOpenInterest && canOpenInterest(it.id) ? (
                          <button
                            key={it.id}
                            type="button"
                            onMouseEnter={() => soundFX.playBlip(600)}
                            onClick={() => onOpenInterest(it.id)}
                            className={`${chipClass} cursor-pointer transition-colors hover:border-[var(--c-accent)] hover:text-[var(--c-accent)]`}
                          >
                            {content}
                            <ChevronRight className="w-3 h-3 ml-auto opacity-50 shrink-0" />
                          </button>
                        ) : (
                          <span key={it.id} className={chipClass}>
                            {content}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed pt-3 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
            {INTEREST_NOTE[locale]}
          </p>
        </section>
        <section className="lg:col-span-8">
          <SectionLabel>{t.favoriteGames}</SectionLabel>
          <ol className="grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-5 sm:grid-flow-col gap-x-8 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
            {FAVORITE_GAMES.map((game, i) => (
              <li
                key={i}
                className="flex items-baseline gap-3 py-2.5 border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]"
              >
                <span
                  className={`w-6 shrink-0 text-right font-mono text-sm tabular-nums ${
                    i < 3 ? 'text-[var(--c-accent)] dark:text-[var(--c-accent)] font-semibold' : 'text-[var(--c-ink-3)]'
                  }`}
                >
                  {i + 1}
                </span>
                <span className="font-medium truncate">{game[locale]}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 長所・短所 */}
      {WEAKNESSES.length > 0 ? (
        <div className="pt-10 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
          {/* モバイル：長所 → 短所の順に縦並び */}
          <div className="md:hidden space-y-10">
            <section>
              <SectionLabel>{t.strengths}</SectionLabel>
              <TraitList items={STRENGTHS} locale={locale} accent="var(--c-accent)" />
            </section>
            <section>
              <SectionLabel>{t.weaknesses}</SectionLabel>
              <TraitList items={WEAKNESSES} locale={locale} accent="var(--c-ink-3)" />
            </section>
          </div>

          {/* デスクトップ：左右の対を同じ行に揃え、縦線の高さを統一 */}
          <div className="hidden md:block">
            <div className="grid grid-cols-2 gap-x-12">
              <SectionLabel>{t.strengths}</SectionLabel>
              <SectionLabel>{t.weaknesses}</SectionLabel>
            </div>
            <div className="grid grid-cols-2 auto-rows-fr gap-x-12 gap-y-6">
              {Array.from({ length: Math.max(STRENGTHS.length, WEAKNESSES.length) }).map((_, i) => (
                <Fragment key={i}>
                  {STRENGTHS[i] ? (
                    <TraitItem item={STRENGTHS[i]} locale={locale} accent="var(--c-accent)" />
                  ) : (
                    <div />
                  )}
                  {WEAKNESSES[i] ? (
                    <TraitItem item={WEAKNESSES[i]} locale={locale} accent="var(--c-ink-3)" />
                  ) : (
                    <div />
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-10 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
          <section>
            <SectionLabel>{t.strengths}</SectionLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 auto-rows-fr gap-x-12 gap-y-6">
              {STRENGTHS.map((it, i) => (
                <TraitItem key={i} item={it} locale={locale} accent="var(--c-accent)" />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
