import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Trophy } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import {
  FEATURED_INTEREST_IDS,
  INTERESTS,
  INTRO_CARD_SUMMARY,
  PROFILE_COPY,
  PROFILE_QA,
  PROFILE_TOPICS,
  TOOL_SKILLS,
  recordsByPlatform,
  totalAchievements,
  totalPlayHours,
  trophyGradeTotals,
  type ProfileTopic,
} from '../../content/profile';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { INTEREST_ICONS, TOPIC_ICONS } from './icons';
import { RANKS, TrophyIcon } from './TrophyIcon';

/* ------------------------------------------------------------------
 * トップページのカード（プレビュー）
 * ------------------------------------------------------------------ */

const CardPreview: FC<{ topic: ProfileTopic; locale: Locale }> = ({
  topic,
  locale,
}) => {
  const t = PROFILE_COPY[locale];

  if (topic === 'intro') {
    const featured = FEATURED_INTEREST_IDS.map((id) => INTERESTS.find((it) => it.id === id)).filter(
      (it): it is (typeof INTERESTS)[number] => Boolean(it)
    );
    return (
      <div className="space-y-3.5">
        <p className="text-xs sm:text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
          {INTRO_CARD_SUMMARY[locale]}
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {featured.map((it) => {
            const Icon = INTEREST_ICONS[it.id];
            return (
              <span
                key={it.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono bg-[var(--c-bg)] dark:bg-[var(--c-bg)] border border-[var(--c-rule)] dark:border-[var(--c-rule)] text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] min-w-0"
              >
                <Icon className="w-3 h-3 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
                <span className="truncate">{it.label[locale]}</span>
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  if (topic === 'qa') {
    const first = PROFILE_QA[0];
    return (
      <div className="text-xs sm:text-sm">
        <div className="font-medium">
          <span className="font-mono text-[var(--c-accent)] dark:text-[var(--c-accent)] mr-1.5">Q.</span>
          {first?.q[locale]}
        </div>
        <p className="mt-1 text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed line-clamp-2">
          {first?.a[locale]}
        </p>
        <div className="mt-2 text-[11px] font-mono text-[var(--c-ink-3)]">
          {PROFILE_QA.length} Q&A
        </div>
      </div>
    );
  }

  if (topic === 'playlog') {
    return (
      <div>
        {/* 合計プレイ時間 */}
        <div className="flex items-baseline gap-1.5">
          <span className="font-editorial text-3xl font-semibold tabular-nums">{totalPlayHours()}</span>
          <span className="text-xs font-mono text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)]">{t.hoursUnit}</span>
        </div>

        {/* プラットフォームごとに同じ 2 行構成：1 行目は名前とタイトル数・時間、2 行目は実績 */}
        <div className="mt-3 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)]">
          {recordsByPlatform().map(({ platform, records }) => (
            <div key={platform.id} className="py-2 space-y-1 text-[11px] font-mono tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-3 shrink-0" style={{ backgroundColor: platform.color }} />
                  {platform.label}
                </span>
                <span className="text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)]">
                  {records.length} · {totalPlayHours(records)}
                  {t.hoursUnit}
                </span>
              </div>
              <div className="flex items-center gap-2.5 pl-3 text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)]">
                {platform.id === 'playstation' ? (
                  RANKS.map((rank) => (
                    <span key={rank} className="inline-flex items-center gap-0.5">
                      <TrophyIcon rank={rank} className="w-3.5 h-3.5" effects={false} />
                      {trophyGradeTotals(records)[rank]}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Trophy className="w-3 h-3" />
                    {totalAchievements(records)} {platform.achievementLabel[locale]}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {TOOL_SKILLS.slice(0, 6).map((tool) => (
        <span
          key={tool}
          className="px-2.5 py-1 text-[11px] font-mono bg-[var(--c-bg)] dark:bg-[var(--c-bg)] border border-[var(--c-rule)] dark:border-[var(--c-rule)] text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] truncate"
        >
          {tool}
        </span>
      ))}
    </div>
  );
};

export const ProfileCards: FC<{
  locale: Locale;
  onOpenTopic: (topic: ProfileTopic) => void;
}> = ({ locale, onOpenTopic }) => {
  const t = PROFILE_COPY[locale];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {PROFILE_TOPICS.map((topic, idx) => {
        const card = t.cards[topic];
        const Icon = TOPIC_ICONS[topic];
        return (
          <motion.button
            key={topic}
            type="button"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
            onMouseEnter={() => soundFX.playBlip(580 + idx * 25)}
            onClick={() => onOpenTopic(topic)}
            className="group p-5 card-3d-console text-left flex flex-col gap-4 cursor-pointer"
          >
            <div className="w-full flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                0{idx + 1} // {card.code}
              </span>
              <Icon className="w-4 h-4 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
            </div>
            <div className="w-full">
              <h3 className="font-editorial text-xl font-semibold tracking-tight group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)] transition-colors">
                {card.title}
              </h3>
              <p className="mt-0.5 text-[11px] font-mono text-[var(--c-ink-3)]">{card.lead}</p>
            </div>
            <div className="w-full flex-1">
              <CardPreview topic={topic} locale={locale} />
            </div>
            <div className="w-full pt-3 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] flex items-center justify-between text-xs font-mono group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)]">
              <span>{t.openCard}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
