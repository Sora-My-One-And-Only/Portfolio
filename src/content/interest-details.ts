import type { Locale } from './interface-copy';
import type { InterestIconId } from './profile';
import { GAME_DETAIL } from './interests/game';
import { ANIME_DETAIL } from './interests/anime';
import { MOVIE_DETAIL } from './interests/movie';
import { PHOTO_DETAIL } from './interests/photo';
import { MOUNTAIN_DETAIL } from './interests/mountain';
import { TRAVEL_DETAIL } from './interests/travel';

type Text = Record<Locale, string>;

/** 趣味の詳細ページに並べる 1 件（見た作品・登った山・行った場所など） */
export interface InterestEntry {
  title: Text;
  /** ギャラリーは撮影月（YYYY-MM）。それ以外は表示用の時期。 */
  date?: string;
  /** 5 段階の評価 */
  rating?: number;
  /** ひとこと感想 */
  note?: Text;
  /** 標高・ルート・場所などの補足 */
  meta?: Text;
  /** public/ からの画像のパス（例：interests/photo/xxx.webp） */
  image?: string;
  /** ギャラリーの画像に適用する軽い色調補正。 */
  imageTone?: 'open-shadows' | 'soft-haze' | 'muted';
  /** ギャラリーの水平を補正する回転角（度）。 */
  imageRotation?: number;
  /** 特に好きなもの（上に寄せて印を付ける） */
  favorite?: boolean;
}

/**
 * ranking：順位付きの一覧（ゲーム） / list：文字だけの一覧（アニメ・映画）
 * gallery：写真付きのカード（写真・登山・旅行）
 * アニメ・映画はポスターに著作権があるので、画像を使わない list にしている。
 */
export type InterestLayout = 'ranking' | 'list' | 'gallery';

export interface InterestDetail {
  layout: InterestLayout;
  /** ページ上部の説明（なくてもよい） */
  lead?: Text;
  entries: InterestEntry[];
}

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
