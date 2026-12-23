import type { LocalizedText as Text } from '../interface-copy';
import syncedPlayHistory from '../generated/play-history.json';

export type PlatformId = 'steam' | 'playstation' | 'xbox';

export interface PlatformInfo {
  id: PlatformId;
  label: string;
  /** 実績の呼び方 */
  achievementLabel: Text;
  color: string;
  /** true にするとサイトに表示しない（データは残る） */
  hidden?: boolean;
}

export const PLATFORMS: PlatformInfo[] = [
  {
    id: 'steam',
    label: 'Steam',
    achievementLabel: { ja: '実績', zh: '成就', en: 'Achievements' },
    color: '#1B2838',
  },
  {
    id: 'playstation',
    label: 'PlayStation',
    achievementLabel: { ja: 'トロフィー', zh: '奖杯', en: 'Trophies' },
    color: '#0070D1',
  },
  {
    id: 'xbox',
    label: 'Xbox',
    achievementLabel: { ja: '実績', zh: '成就', en: 'Achievements' },
    color: '#107C10',
    // 記録が少ないため非表示（表示するときはこの行を消す）
    hidden: true,
  },
];

export type TrophyRank = 'platinum' | 'gold' | 'silver' | 'bronze';

export const TROPHY_RANK_LABEL: Record<TrophyRank, Text> = {
  platinum: { ja: 'プラチナ', zh: '白金', en: 'Platinum' },
  gold: { ja: 'ゴールド', zh: '金', en: 'Gold' },
  silver: { ja: 'シルバー', zh: '银', en: 'Silver' },
  bronze: { ja: 'ブロンズ', zh: '铜', en: 'Bronze' },
};

export interface PlayRecord {
  id: string;
  title: string;
  platform: PlatformId;
  /** PS5 / PS4 など機種を書きたいとき */
  device?: string;
  /** カバー画像の URL */
  image?: string;
  hours?: number;
  /** ゲーム以外（Steam のソフトウェアなど）。合計には入れるが一覧には載せない */
  excluded?: boolean;
  achievements?: { unlocked: number; total: number };
  trophies?: Record<TrophyRank, number>;
  /** PlayStation のみ。グレード別のトロフィー総数 */
  trophyTotals?: Record<TrophyRank, number>;
  /** Steam のみ。解除した実績のアイコン（取得率の低い順） */
  achievementIcons?: { name: string; rate: number; icon: string }[];
  note?: Text;
}

/** 自動取得のデータがまだないときに表示する見本 */
const SAMPLE_PLAY_RECORDS: PlayRecord[] = [
  {
    id: 'steam-1',
    title: 'Game Title 1',
    platform: 'steam',
    hours: 0,
    achievements: { unlocked: 0, total: 0 },
  },
  {
    id: 'ps-1',
    title: 'Game Title 2',
    platform: 'playstation',
    device: 'PS5',
    hours: 0,
    achievements: { unlocked: 0, total: 0 },
    trophies: { platinum: 0, gold: 0, silver: 0, bronze: 0 },
  },
];

/* ------------------------------------------------------------------
 * 自動取得したプレイ履歴（npm run sync:play で更新）
 *   generated/play-history.json はスクリプトが書き出すファイルです。直接編集しないでください。
 *   ゲームごとの一言コメントは PLAY_NOTES に、自動取得できない作品は MANUAL_PLAY_RECORDS に書きます。
 * ------------------------------------------------------------------ */

type SyncedPlatform = { syncedAt: string; records: PlayRecord[] };
const SYNCED = (syncedPlayHistory as { platforms: Partial<Record<PlatformId, SyncedPlatform>> })
  .platforms;

/** 自動取得したゲームに付ける一言コメント。キーはゲームのタイトル（例: "Ghost of Tsushima"） */
const PLAY_NOTES: Record<string, Text> = {};

/** 自動取得できない作品を手で追加するとき */
const MANUAL_PLAY_RECORDS: PlayRecord[] = [];

const syncedRecords: PlayRecord[] = Object.values(SYNCED).flatMap((p) => p?.records ?? []);

export const PLAY_RECORDS: PlayRecord[] = (
  syncedRecords.length > 0 ? [...syncedRecords, ...MANUAL_PLAY_RECORDS] : SAMPLE_PLAY_RECORDS
)
  // 非表示のプラットフォームは合計にも入れない
  .filter((r) => !PLATFORMS.find((p) => p.id === r.platform)?.hidden)
  .map((r) => ({ ...r, note: r.note ?? PLAY_NOTES[r.id] ?? PLAY_NOTES[r.title] }));
