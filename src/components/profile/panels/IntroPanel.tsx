import { Fragment, type FC, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import {
  FAVORITE_GAMES,
  INTERESTS,
  INTEREST_GROUPS,
  INTEREST_NOTE,
  type InterestIconId,
} from '../../../content/profile/interests';
import { INTRO_SECTIONS, type IntroSection } from '../../../content/profile/introduction';
import { PROFILE_COPY } from '../../../content/profile';
import { STRENGTHS, WEAKNESSES, type Trait } from '../../../content/profile/traits';
import { canOpenInterest } from '../../../content/interest-details';
import { soundFX } from '../../../lib/sound';
import { getProfileRows, type PersonalRow } from '../../../content/personal-rows';
import { PersonalInfoList } from '../../common/PersonalInfoList';
import { INTEREST_ICONS } from '../icons';
import { Say } from '../../common/Say';
import { ProfilePhoto } from '../ProfilePhoto';
import { SectionLabel } from './SectionLabel';

/** 長所と短所の見分け。Say の id に使う */
type TraitKind = 'strengths' | 'weaknesses';
const ACCENT: Record<TraitKind, string> = { strengths: 'var(--c-accent)', weaknesses: 'var(--c-ink-3)' };

const TraitItem: FC<{ item: Trait; locale: Locale; kind: TraitKind; index: number }> = ({ item, locale, kind, index }) => (
  <div className="h-full pl-4 border-l-2" style={{ borderLeftColor: ACCENT[kind] }}>
    <h4 className="font-editorial text-lg font-semibold tracking-tight"><Say id={`${kind}-title-${index}`}>{item.title[locale]}</Say></h4>
    <p className="mt-1.5 text-sm text-[var(--c-ink-2)] leading-relaxed">
      <Say id={`${kind}-body-${index}`}>{item.body[locale]}</Say>
    </p>
  </div>
);

const TraitList: FC<{ items: Trait[]; locale: Locale; kind: TraitKind }> = ({ items, locale, kind }) => (
  <div className="space-y-6">
    {items.map((it, i) => (
      <TraitItem key={i} item={it} locale={locale} kind={kind} index={i} />
    ))}
  </div>
);

/** 画面の中身。表版では、写真を差し替え、応募に関わらない所を伏せて使う */
interface IntroContent {
  basicLabel: string;
  photo: ReactNode;
  rows: PersonalRow[];
  sections: IntroSection[];
  interestLabel: string;
  interestNote: string;
  gamesLabel: string;
  /** 趣味と好きなゲームの名前を出す前に通す（表版ではところどころ黒塗りにする） */
  mask: (text: string, seed: number) => string;
  strengths: { label: string; items: Trait[] };
  weaknesses: { label: string; items: Trait[] };
}

export function ownContent(locale: Locale): IntroContent {
  const t = PROFILE_COPY[locale];
  return {
    basicLabel: { ja: '基本情報', zh: '基本信息', en: 'Basic info' }[locale],
    photo: <ProfilePhoto locale={locale} />,
    rows: getProfileRows(locale),
    sections: INTRO_SECTIONS,
    interestLabel: t.interests,
    interestNote: INTEREST_NOTE[locale],
    gamesLabel: t.favoriteGames,
    mask: text => text,
    strengths: { label: t.strengths, items: STRENGTHS },
    weaknesses: { label: t.weaknesses, items: WEAKNESSES },
  };
}

export const IntroPanel: FC<{
  locale: Locale;
  onOpenInterest?: (id: InterestIconId) => void;
  content?: IntroContent;
}> = ({ locale, onOpenInterest, content = ownContent(locale) }) => {
  const { strengths, weaknesses } = content;
  return (
    <div className="space-y-16">
      {/* 基本情報（氏名・学校・学年・連絡先など全項目）。広い画面では左に本人の写真、右に 2 列の表 */}
      <section>
        <SectionLabel><Say id="basic">{content.basicLabel}</Say></SectionLabel>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
          <div className="lg:col-span-5">
            {content.photo}
          </div>
          <div className="lg:col-span-7">
            <PersonalInfoList rows={content.rows} cols={2} />
          </div>
        </div>
      </section>

      {/* 経歴・制作の進め方 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        {content.sections.map((sec, i) => (
          <section key={i}>
            <div className="text-xs font-mono tracking-[0.2em] text-[var(--c-accent)] mb-2">
              {String(i + 1).padStart(2, '0')}
            </div>
            <h3 className="font-editorial text-2xl font-semibold tracking-tight"><Say id={`heading-${i}`}>{sec.heading[locale]}</Say></h3>
            <p className="mt-3 text-sm sm:text-base text-[var(--c-ink-2)] leading-[1.9]">
              <Say id={`body-${i}`}>{sec.body[locale]}</Say>
            </p>
          </section>
        ))}
      </div>

      {/* 趣味・好きなゲーム */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 pt-10 border-t border-[var(--c-rule)]">
        <section className="lg:col-span-4 space-y-5">
          <div>
            <SectionLabel><Say id="interests">{content.interestLabel}</Say></SectionLabel>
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
                          'w-full flex items-center gap-1.5 px-3 py-1.5 text-sm whitespace-nowrap bg-white dark:bg-[var(--c-surface)] border border-[var(--c-rule)]';
                        const label = (
                          <>
                            <Icon className="w-3.5 h-3.5 text-[var(--c-accent)] shrink-0" />
                            <span>{content.mask(it.label[locale], INTERESTS.indexOf(it))}</span>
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
                            {label}
                            <ChevronRight className="w-3 h-3 ml-auto opacity-50 shrink-0" />
                          </button>
                        ) : (
                          <span key={it.id} className={chipClass}>
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[var(--c-ink-2)] leading-relaxed pt-3 border-t border-[var(--c-rule)]">
            <Say id="interestNote">{content.interestNote}</Say>
          </p>
        </section>
        <section className="lg:col-span-8">
          <SectionLabel><Say id="games">{content.gamesLabel}</Say></SectionLabel>
          <ol className="grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-5 sm:grid-flow-col gap-x-8 border-t border-[var(--c-rule)]">
            {FAVORITE_GAMES.map((game, i) => (
              <li
                key={i}
                className="flex items-baseline gap-3 py-2.5 border-b border-[var(--c-rule)]"
              >
                <span
                  className={`w-6 shrink-0 text-right font-mono text-sm tabular-nums ${
                    i < 3 ? 'text-[var(--c-accent)] font-semibold' : 'text-[var(--c-ink-3)]'
                  }`}
                >
                  {i + 1}
                </span>
                <span className="font-medium truncate">{content.mask(game[locale], i)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 長所・短所 */}
      {weaknesses.items.length > 0 ? (
        <div className="pt-10 border-t border-[var(--c-rule)]">
          {/* モバイル：長所 → 短所の順に縦並び */}
          <div className="md:hidden space-y-10">
            <section>
              <SectionLabel><Say id="strengths">{strengths.label}</Say></SectionLabel>
              <TraitList items={strengths.items} locale={locale} kind="strengths" />
            </section>
            <section>
              <SectionLabel><Say id="weaknesses">{weaknesses.label}</Say></SectionLabel>
              <TraitList items={weaknesses.items} locale={locale} kind="weaknesses" />
            </section>
          </div>

          {/* デスクトップ：左右の対を同じ行に揃え、縦線の高さを統一 */}
          <div className="hidden md:block">
            <div className="grid grid-cols-2 gap-x-12">
              <SectionLabel><Say id="strengths">{strengths.label}</Say></SectionLabel>
              <SectionLabel><Say id="weaknesses">{weaknesses.label}</Say></SectionLabel>
            </div>
            <div className="grid grid-cols-2 auto-rows-fr gap-x-12 gap-y-6">
              {Array.from({ length: Math.max(strengths.items.length, weaknesses.items.length) }).map((_, i) => (
                <Fragment key={i}>
                  {strengths.items[i] ? (
                    <TraitItem item={strengths.items[i]} locale={locale} kind="strengths" index={i} />
                  ) : (
                    <div />
                  )}
                  {weaknesses.items[i] ? (
                    <TraitItem item={weaknesses.items[i]} locale={locale} kind="weaknesses" index={i} />
                  ) : (
                    <div />
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-10 border-t border-[var(--c-rule)]">
          <section>
            <SectionLabel><Say id="strengths">{strengths.label}</Say></SectionLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 auto-rows-fr gap-x-12 gap-y-6">
              {strengths.items.map((it, i) => (
                <TraitItem key={i} item={it} locale={locale} kind="strengths" index={i} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
