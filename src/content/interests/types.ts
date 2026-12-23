import type { LocalizedText as Text } from '../interface-copy';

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
