import type { LocalizedText as Text } from '../interface-copy';

export type InterestIconId =
  | 'game'
  | 'anime'
  | 'movie'
  | 'photo'
  | 'mountain'
  | 'travel';

export type InterestGroupId = 'media' | 'outdoor';

export interface InterestItem {
  id: InterestIconId;
  group: InterestGroupId;
  label: Text;
}

export const INTEREST_GROUPS: { id: InterestGroupId; label: Text }[] = [
  { id: 'media', label: { ja: '遊ぶ・見る', zh: '玩的和看的', en: 'Playing & watching' } },
  { id: 'outdoor', label: { ja: '外に出る', zh: '出门走走', en: 'Going outside' } },
];

export const INTERESTS: InterestItem[] = [
  { id: 'game', group: 'media', label: { ja: 'ゲーム', zh: '游戏', en: 'Games' } },
  { id: 'anime', group: 'media', label: { ja: 'アニメ', zh: '动画', en: 'Anime' } },
  { id: 'movie', group: 'media', label: { ja: '映画', zh: '电影', en: 'Film' } },
  { id: 'photo', group: 'outdoor', label: { ja: '写真', zh: '摄影', en: 'Photos' } },
  { id: 'mountain', group: 'outdoor', label: { ja: '登山', zh: '登山', en: 'Hiking' } },
  { id: 'travel', group: 'outdoor', label: { ja: '旅行', zh: '旅游', en: 'Travel' } },
];

/** トップページのカードに 2×2 で表示する代表的な趣味（4件） */
export const FEATURED_INTEREST_IDS: InterestIconId[] = ['game', 'anime', 'photo', 'mountain'];

export const INTEREST_NOTE: Text = {
  ja: 'どれもただ好きで続けていることですが、作るときに役立つこともあります。アニメや映画を見ると、間の取り方や見せ方が気になります。写真や登山、旅行では、光や地形をよく見るようになりました。',
  zh: '都是因为喜欢才一直在做的，不过做游戏的时候也常常用得上。看动画和电影，会留意节奏和镜头；拍照、登山、旅行多了，就习惯去看光线和地形。',
  en: 'I do all of these simply because I like them, but they do help when I make games. With anime and film, I notice the pacing and the camera. Photography, hiking and travel got me used to looking at light and terrain.',
};

/** 好きなゲームの場面の絵（assets/worlds/ のファイル名）。FAVORITE_GAMES と同じ並び */
export const FAVORITE_SCENES = ['strand', 'outer', 'portal', 'well', 'ring', 'kratos', 'pair', 'rescue', 'last', 'rift'];

/** 好きなゲーム BEST 10（上から 1 位〜10 位） */
export const FAVORITE_GAMES: Text[] = [
  { ja: 'デス・ストランディング', zh: '死亡搁浅', en: 'Death Stranding' },
  { ja: 'Outer Wilds', zh: '星际拓荒', en: 'Outer Wilds' },
  { ja: 'Portal 2', zh: '传送门 2', en: 'Portal 2' },
  { ja: 'ANIMAL WELL', zh: '动物井', en: 'ANIMAL WELL' },
  { ja: 'ELDEN RING', zh: '艾尔登法环', en: 'ELDEN RING' },
  { ja: 'God of War', zh: '战神', en: 'God of War' },
  { ja: 'It Takes Two', zh: '双人成行', en: 'It Takes Two' },
  { ja: 'バイオハザード RE:4', zh: '生化危机 4 重制版', en: 'Resident Evil 4' },
  { ja: 'The Last of Us', zh: '最后生还者', en: 'The Last of Us' },
  { ja: 'League of Legends', zh: '英雄联盟', en: 'League of Legends' },
];
