// @ts-check
import exclusions from '../../content/play-exclusions.json' with { type: 'json' };

/** @typedef {import('../../content/profile/playlog').PlayRecord} PlayRecord */
/** @typedef {'hours' | 'trophies'} PlaylogSort */

export const PLAYLOG_LIMIT = 30;

/** @param {string} title */
export function normalizeTitle(title) {
  // NFKC で ™ が TM に変わる前に商標記号を取り除く。
  return String(title ?? '').replace(/[™®©]/g, '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

const patterns = [...exclusions.idle, ...exclusions.achievementFarming, ...exclusions.notGames]
  .map(pattern => ({
    prefix: pattern.endsWith('*'),
    title: normalizeTitle(pattern.replace(/\*$/, '')),
  }));

/** @param {string} title */
export function isExcludedGame(title) {
  const name = normalizeTitle(title);
  return patterns.some(rule => rule.prefix ? name.startsWith(rule.title) : name === rule.title);
}

/** 合計は全件を使い、表示と画像取得だけを絞り込む。 @param {PlayRecord} record */
export function isListableGame(record) {
  return !record.excluded && (record.hours ?? 0) >= exclusions.minListHours &&
    (!exclusions.excludeNoAchievements || (record.achievements?.total ?? 0) > 0) &&
    !isExcludedGame(record.title);
}

/** PS はトロフィーポイント、ほかは実績達成率で比較する。 @param {PlayRecord} record */
function trophyScore({ trophies, achievements }) {
  if (trophies) {
    const { platinum, gold, silver, bronze } = trophies;
    return platinum * 300 + gold * 90 + silver * 30 + bronze * 15;
  }
  return achievements && achievements.total > 0 ? achievements.unlocked / achievements.total : 0;
}

/**
 * @param {readonly PlayRecord[]} records
 * @param {PlaylogSort} sort
 */
export function rankedRecords(records, sort) {
  return records.filter(isListableGame).sort((a, b) =>
    (sort === 'trophies' ? trophyScore(b) - trophyScore(a) : 0) || (b.hours ?? 0) - (a.hours ?? 0)
  ).slice(0, PLAYLOG_LIMIT);
}

/** @param {PlayRecord[]} records */
export function coverTargets(records) {
  const visible = [...rankedRecords(records, 'hours'), ...rankedRecords(records, 'trophies')];
  return new Set(visible.map(record => record.id));
}
