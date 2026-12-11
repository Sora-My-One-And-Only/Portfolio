import { useRef, useState, type FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Trophy } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import {
  PROFILE_COPY,
  TROPHY_RANK_LABEL,
  formatHours,
  recordsByPlatform,
  sortPlayRecords,
  totalAchievements,
  totalPlayHours,
  trophyGradeTotals,
  type PlatformId,
  type PlaylogSort,
} from '../../../content/profile';
import { soundFX } from '../../../lib/sound';
import { assetUrl } from '../../../lib/asset-url';
import { animateScrollTo } from '../../../lib/smooth-scroll';
import { Pager } from '../../common/Pager';
import { GameAchievements } from '../GameAchievements';
import { PS_SHEEN, PS_SHEEN_DELAY, RANKS, TrophyIcon } from '../TrophyIcon';

/** 一覧に載せる本数と、1 ページの本数 */
const PLAYLOG_LIMIT = 30;
const PLAYLOG_PAGE_SIZE = 10;
/** 一覧の上端を、固定ヘッダーの下からこれだけ空けた位置に合わせる */
const LIST_TOP_OFFSET = 96;

/** 切り替えの動き。プラットフォーム・並び順・ページのどれでも同じ（上へ消えて、下から出てくる） */
const SWAP = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.18 },
};

export const PlaylogPanel: FC<{ locale: Locale }> = ({ locale }) => {
  const t = PROFILE_COPY[locale];
  const groups = recordsByPlatform();
  const [active, setActive] = useState<PlatformId>(groups[0]?.platform.id ?? 'steam');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<PlaylogSort>('hours');
  const listTopRef = useRef<HTMLDivElement | null>(null);
  const current = groups.find((g) => g.platform.id === active) ?? groups[0];

  if (!current) return null;
  const { platform, records, listed } = current;
  // 並び替えた上位 PLAYLOG_LIMIT 本だけを、PLAYLOG_PAGE_SIZE 本ずつ表示する
  const ranked = sortPlayRecords(listed, sort).slice(0, PLAYLOG_LIMIT);
  const pageCount = Math.max(1, Math.ceil(ranked.length / PLAYLOG_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageStart = (safePage - 1) * PLAYLOG_PAGE_SIZE;
  const pageRecords = ranked.slice(pageStart, pageStart + PLAYLOG_PAGE_SIZE);

  const goToPage = (next: number) => {
    soundFX.playSelect();
    setPage(next);
    // 一覧の上端が画面の上に隠れているときだけ、そこまでなめらかに戻す（一瞬で飛ぶと見失うため）
    const el = listTopRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < LIST_TOP_OFFSET) animateScrollTo(top + window.scrollY - LIST_TOP_OFFSET);
  };

  return (
    <div>
      {/* プラットフォームの切り替え */}
      <div role="tablist" className="flex flex-wrap gap-2 mb-8">
        {groups.map(({ platform: p }) => {
          const selected = p.id === platform.id;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                soundFX.playSelect();
                setActive(p.id);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2.5 h-11 px-5 text-sm font-mono border-2 transition-colors cursor-pointer ${
                selected
                  ? 'text-white'
                  : 'bg-transparent text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-current'
              }`}
              style={selected ? { backgroundColor: p.color, borderColor: p.color } : undefined}
            >
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.section key={platform.id} {...SWAP}>
          {/* プラットフォームのまとめ */}
          <div
            className="grid grid-cols-2 sm:grid-cols-6 gap-x-4 gap-y-6 pb-6 mb-2 border-b-2"
            style={{ borderBottomColor: platform.color }}
          >
            {[
              { label: t.gamesCount, value: records.length },
              { label: t.hoursUnit, value: totalPlayHours(records) },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-editorial text-3xl sm:text-4xl font-semibold tabular-nums">{stat.value}</div>
                <div className="mt-1 text-xs font-mono text-[var(--c-ink-3)]">{stat.label}</div>
              </div>
            ))}

            {platform.id === 'playstation' ? (
              RANKS.map((rank) => (
                <div key={rank}>
                  <div className="flex items-center gap-2">
                    {/* 合計の行も、取ったグレードは線の上を光が流れる */}
                    <TrophyIcon
                      rank={rank}
                      className="w-7 h-7 sm:w-8 sm:h-8"
                      sheen={trophyGradeTotals(records)[rank] > 0 ? PS_SHEEN[rank] : undefined}
                      sheenDelay={PS_SHEEN_DELAY[rank]}
                    />
                    <span className="font-editorial text-3xl sm:text-4xl font-semibold tabular-nums">
                      {trophyGradeTotals(records)[rank]}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-mono text-[var(--c-ink-3)]">{TROPHY_RANK_LABEL[rank][locale]}</div>
                </div>
              ))
            ) : (
              <div>
                <div className="font-editorial text-3xl sm:text-4xl font-semibold tabular-nums">
                  {totalAchievements(records)}
                </div>
                <div className="mt-1 text-xs font-mono text-[var(--c-ink-3)]">{platform.achievementLabel[locale]}</div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-mono text-[var(--c-ink-3)]">
              {t.shownNote(ranked.length, records.length)}
            </p>

            {/* 並び替え */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-[var(--c-ink-3)]">{t.sortLabel}</span>
              <div role="radiogroup" aria-label={t.sortLabel} className="inline-flex border border-[var(--c-rule)] dark:border-[var(--c-rule)]">
                {(['hours', 'trophies'] as PlaylogSort[]).map((key) => {
                  const selected = key === sort;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        if (selected) return;
                        soundFX.playSelect();
                        setSort(key);
                        setPage(1);
                      }}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[var(--c-ink)] dark:bg-[var(--c-ink)] text-[var(--c-bg)] dark:text-[var(--c-bg)]'
                          : 'text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] hover:text-[var(--c-ink)] dark:hover:text-[var(--c-ink)]'
                      }`}
                    >
                      {key === 'hours' ? <Clock className="w-3.5 h-3.5" /> : <Trophy className="w-3.5 h-3.5" />}
                      {key === 'hours' ? t.sortHours : platform.achievementLabel[locale]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div ref={listTopRef}>
          {/* 並び順やページが変わったら、プラットフォームの切り替えと同じ動きで入れ替える */}
          <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${sort}-${safePage}`}
            {...SWAP}
            className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)]"
          >
            {pageRecords.map((r, i) => (
              <article key={r.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8">
                <div className="lg:col-span-5 min-w-0 flex gap-4">
                  {/* PS・Xbox のアイコンは正方形が多いので全体を表示、Steam は横長（460×215）のバナー */}
                  <div
                    /* 包み枠：外枠・余白（台紙）・内枠（実績アイコンと同じ） */
                    className={`shrink-0 self-start p-1 border border-[#C9C6BC] dark:border-[#3A342E] bg-white dark:bg-[var(--c-surface)] ${
                      platform.id !== 'steam' ? 'w-20 sm:w-24 aspect-square' : 'w-36 sm:w-48 aspect-[460/215]'
                    }`}
                  >
                    {r.image && (
                      <img
                        src={assetUrl(r.image)}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`block w-full h-full outline outline-1 outline-[var(--c-ink)]/10 dark:outline-[var(--c-ink)]/10 ${
                          platform.id !== 'steam' ? 'object-contain bg-[#131210]' : 'object-cover'
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                  <div className="text-[11px] font-mono tabular-nums text-[var(--c-ink-3)]">#{pageStart + i + 1}</div>
                  <h4 className="font-editorial text-lg sm:text-xl font-semibold tracking-tight leading-snug">{r.title}</h4>
                  <div className="mt-1 text-xs font-mono text-[var(--c-ink-3)] tabular-nums">
                    {[r.device, r.hours !== undefined ? `${formatHours(r.hours)}${t.hoursUnit}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {r.note && (
                    <p className="mt-2 text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
                      {r.note[locale]}
                    </p>
                  )}
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <GameAchievements record={r} platform={platform} locale={locale} />
                </div>
              </article>
            ))}
          </motion.div>
          </AnimatePresence>
          </div>

          {pageCount > 1 && (
            <Pager page={safePage} pageCount={pageCount} total={ranked.length} start={pageStart} size={pageRecords.length} onChange={goToPage} />
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
};
