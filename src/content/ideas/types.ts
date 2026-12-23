import type { LocalizedText as Text } from '../interface-copy';

export interface DailyIdea {
  id: string;
  /** 投稿日（YYYY-MM-DD）。並び順にだけ使い、画面には出さない */
  date: string;
  text: Text;
}
