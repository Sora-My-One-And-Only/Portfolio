import type { FC } from 'react';
import { Trophy } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { PROFILE_COPY, TROPHY_RANK_LABEL, type PlatformInfo, type PlayRecord } from '../../content/profile';
import { assetUrl } from '../../lib/asset-url';
import { GLOW, GlowFrame } from './GlowFrame';
import { PS_SHEEN, PS_SHEEN_DELAY, RANKS, TrophyIcon } from './TrophyIcon';

/** Steam の実績アイコンを 1 列に並べる数（実績バーの幅に合わせて等分する） */
const STEAM_ICON_SLOTS = 10;

const isCompleted = (r: PlayRecord) =>
  !!r.achievements && r.achievements.total > 0 && r.achievements.unlocked >= r.achievements.total;

export const HoursBar: FC<{ hours: number; max: number }> = ({ hours, max }) => (
  <div className="w-full h-[3px] bg-[var(--c-rule)] dark:bg-[var(--c-rule)] overflow-hidden">
    <div
      className="h-full bg-[var(--c-accent)] dark:bg-[var(--c-accent)]"
      style={{ width: `${max > 0 ? Math.round((hours / max) * 100) : 0}%` }}
    />
  </div>
);

/** ゲーム 1 本ぶんの実績・トロフィー表示 */
export const GameAchievements: FC<{ record: PlayRecord; platform: PlatformInfo; locale: Locale }> = ({
  record,
  platform,
  locale,
}) => {
  const t = PROFILE_COPY[locale];
  const a = record.achievements;
  const pct = a && a.total > 0 ? Math.round((a.unlocked / a.total) * 100) : 0;

  return (
    <div className="space-y-2.5">
      {a && (
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-3 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)]">
              <Trophy className="w-3.5 h-3.5" />
              {platform.achievementLabel[locale]}
              {isCompleted(record) && (
                <span className="ml-1 px-1.5 py-px text-[10px] bg-[var(--c-accent)] dark:bg-[var(--c-accent)] text-white">
                  {t.completed}
                </span>
              )}
            </span>
            <span className="tabular-nums">
              {a.unlocked} / {a.total} · {pct}%
            </span>
          </div>
          <HoursBar hours={a.unlocked} max={a.total} />
        </div>
      )}

      {/* Steam：解除した実績のアイコン（取得率の低い順） */}
      {record.achievementIcons && record.achievementIcons.length > 0 && (
        <ul className="grid grid-cols-10 gap-1.5">
          {record.achievementIcons.slice(0, STEAM_ICON_SLOTS).map((a, i) => (
            <li key={i} title={`${a.name} — ${a.rate}%`} className="aspect-square">
              {/* すべての縁を光が流れる。1 番レアは虹色で光り、2 番は金、3 番は銀、それ以外は銅 */}
              <GlowFrame className="h-full" glow={[GLOW.steam1, GLOW.steam2, GLOW.steam3][i] ?? GLOW.steamRest}>
                <img
                  src={assetUrl(a.icon)}
                  alt={a.name}
                  loading="lazy"
                  className="block w-full h-full object-cover outline outline-1 outline-[var(--c-ink)]/10 dark:outline-[var(--c-ink)]/10"
                />
              </GlowFrame>
            </li>
          ))}
        </ul>
      )}

      {/* PS：グレードごとに 4 等分して、実績バーと同じ幅にそろえる。枠はなし、取ったグレードは線の上を白い光が流れる */}
      {record.trophies && (
        <div className="grid grid-cols-4 gap-3">
          {RANKS.map((rank) => {
            const earned = record.trophies![rank];
            return (
              <div key={rank} className={`flex items-center gap-2.5 ${earned > 0 ? '' : 'opacity-45'}`}>
                <TrophyIcon
                  rank={rank}
                  className="w-8 h-8"
                  label={TROPHY_RANK_LABEL[rank][locale]}
                  sheen={earned > 0 ? PS_SHEEN[rank] : undefined}
                  sheenDelay={PS_SHEEN_DELAY[rank]}
                />
                <div className="min-w-0 leading-tight">
                  <div className="text-base font-mono tabular-nums">
                    <span className="font-semibold">{earned}</span>
                    {record.trophyTotals && (
                      <span className="text-sm text-[var(--c-ink-3)]"> / {record.trophyTotals[rank]}</span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--c-ink-3)] truncate">
                    {TROPHY_RANK_LABEL[rank][locale]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
