import type { LocalizedText } from '../interface-copy';
export type { LocalizedText } from '../interface-copy';

export type AnalysisBlock =
  | { type: 'heading'; text: LocalizedText }
  | { type: 'paragraph'; text: LocalizedText }
  /** game：記事が何本ものゲームを扱うとき、この画像がどのゲームのものか */
  | { type: 'image'; src: string; caption: LocalizedText; game?: LocalizedText };

export interface GameAnalysis {
  id: string;
  title: LocalizedText;
  game: LocalizedText;
  category: LocalizedText;
  cover: string;
  /** 一覧を縮小しても本文・拡大表示では元の絵を使う */
  fullCover?: string;
  /** 表紙の絵の主役がいる所（object-position の横の割合）。横長の絵を、狭い枠に切って見せるときに使う */
  focus: string;
  /** 表紙の画像が、game とは別の書き方になるとき（何本ものゲームを扱う記事） */
  coverGame?: LocalizedText;
  /** 画像の権利者の表示。各ゲームの公式のストアページにある書き方に合わせる */
  credit: string;
  summary: LocalizedText;
  blocks: AnalysisBlock[];
}
