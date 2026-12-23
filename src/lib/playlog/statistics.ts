import { PLATFORMS, PLAY_RECORDS, type PlayRecord, type TrophyRank } from '../../content/profile/playlog';
import { rankedRecords } from './rules.mjs';

/** 合計プレイ時間（0.1 時間単位の値を足してから整数に丸める） */
const totalPlayHours = (records: PlayRecord[]) =>
  Math.round(records.reduce((sum, r) => sum + (r.hours ?? 0), 0));

/** 1 本ぶんのプレイ時間の表示（10 時間以上は整数、未満は小数 1 桁） */
export const formatHours = (hours: number) =>
  hours >= 10 ? String(Math.round(hours)) : String(Math.round(hours * 10) / 10);

/** PlayStation のトロフィーをグレード別に合計する */
const trophyGradeTotals = (records: PlayRecord[]) =>
  records.reduce(
    (acc, r) => {
      for (const k of ['platinum', 'gold', 'silver', 'bronze'] as TrophyRank[]) acc[k] += r.trophies?.[k] ?? 0;
      return acc;
    },
    { platinum: 0, gold: 0, silver: 0, bronze: 0 } as Record<TrophyRank, number>
  );

const totalAchievements = (records: PlayRecord[]) =>
  records.reduce((sum, r) => sum + (r.achievements?.unlocked ?? 0), 0);

// 同期済みのデータはビルド単位で固定。ページ移動で全件を再集計しない。
export const allPlayHours = totalPlayHours(PLAY_RECORDS);
export const platformGroups = PLATFORMS.filter(platform => !platform.hidden).map(platform => {
  const records = PLAY_RECORDS.filter(record => record.platform === platform.id);
  return {
    platform,
    count: records.length,
    hours: totalPlayHours(records),
    achievements: totalAchievements(records),
    trophies: trophyGradeTotals(records),
    ranking: {
      hours: rankedRecords(records, 'hours'),
      trophies: rankedRecords(records, 'trophies'),
    },
  };
}).filter(group => group.count > 0);
