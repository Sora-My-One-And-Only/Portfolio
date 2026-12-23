import type { Locale } from './interface-copy';
import type { InterestIconId } from './profile/interests';
import { GAME_DETAIL } from './interests/game';
import { ANIME_DETAIL } from './interests/anime';
import { MOVIE_DETAIL } from './interests/movie';
import { PHOTO_DETAIL } from './interests/photo';
import { MOUNTAIN_DETAIL } from './interests/mountain';
import { TRAVEL_DETAIL } from './interests/travel';
import type { InterestDetail } from './interests/types';

export const INTEREST_DETAILS: Record<InterestIconId, InterestDetail> = {
  game: GAME_DETAIL,
  anime: ANIME_DETAIL,
  movie: MOVIE_DETAIL,
  photo: PHOTO_DETAIL,
  mountain: MOUNTAIN_DETAIL,
  travel: TRAVEL_DETAIL,
};

/**
 * 詳細ページを開けるか。中身が空の趣味は公開サイトでは開けないようにし、
 * 開発中（npm run dev）だけ空のページを開けるようにする（個人情報の「未入力」と同じ考え方）。
 */
export const canOpenInterest = (id: InterestIconId) =>
  INTEREST_DETAILS[id].entries.length > 0 || import.meta.env.DEV;

export const sortedEntries = (detail: InterestDetail) => {
  const { entries, layout } = detail;
  if (layout === 'ranking') return entries;
  if (layout === 'gallery') {
    // 同じ撮影月の写真は記載順に並べる。
    return [...entries].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  }
  return [...entries.filter((entry) => entry.favorite), ...entries.filter((entry) => !entry.favorite)];
};

export const INTEREST_PAGE_COPY: Record<
  Locale,
  {
    tag: string;
    back: string;
    count: (n: number) => string;
    favorite: string;
    empty: string;
    openPlaylog: string;
    closeZoom: string;
  }
> = {
  ja: {
    tag: 'INTERESTS',
    back: 'プロフィールへ戻る',
    count: (n) => `${n} 件`,
    favorite: 'お気に入り',
    empty: '準備中',
    openPlaylog: 'プレイ記録を見る',
    closeZoom: '閉じる',
  },
  zh: {
    tag: 'INTERESTS',
    back: '返回个人档案',
    count: (n) => `${n} 项`,
    favorite: '最爱',
    empty: '准备中',
    openPlaylog: '查看游玩记录',
    closeZoom: '关闭',
  },
  en: {
    tag: 'INTERESTS',
    back: 'Back to profile',
    count: (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`,
    favorite: 'Favorite',
    empty: 'Coming soon',
    openPlaylog: 'View play log',
    closeZoom: 'Close',
  },
};
