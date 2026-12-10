import type { Locale } from './interface-copy';
import { DAILY_IDEAS } from './ideas/daily-ideas';

type Text = Record<Locale, string>;

export interface DailyIdea {
  id: string;
  /** 投稿日（YYYY-MM-DD）。並び順にだけ使い、画面には出さない */
  date: string;
  text: Text;
}

/** 新しい順に並べたアイデア（日付は表示しないが、順番は投稿順に合わせる） */
export const IDEAS_NEWEST_FIRST: DailyIdea[] = [...DAILY_IDEAS].sort((a, b) =>
  a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)
);

export const IDEA_BOOK_COPY: Record<
  Locale,
  {
    tag: string;
    title: string;
    back: string;
    backToAllWorks: string;
    entry: string;
    entryLead: string;
    count: (n: number) => string;
  }
> = {
  ja: {
    tag: 'IDEA NOTEBOOK',
    title: 'アイデア帳',
    back: 'トップへ戻る',
    backToAllWorks: '作品一覧へ戻る',
    entry: 'アイデア帳',
    entryLead: 'これまでに書きためたゲームのアイデア',
    count: (n) => `${n} 本`,
  },
  zh: {
    tag: 'IDEA NOTEBOOK',
    title: '创意手帐',
    back: '返回首页',
    backToAllWorks: '返回全部作品',
    entry: '创意手帐',
    entryLead: '积累下来的游戏点子',
    count: (n) => `${n} 个`,
  },
  en: {
    tag: 'IDEA NOTEBOOK',
    title: 'Idea Notebook',
    back: 'Back to portfolio',
    backToAllWorks: 'Back to all works',
    entry: 'Idea Notebook',
    entryLead: 'Game ideas I have collected',
    count: (n) => `${n} ${n === 1 ? 'idea' : 'ideas'}`,
  },
};
