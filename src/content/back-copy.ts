import type { Page } from '../lib/navigation';
import type { Locale } from './interface-copy';

/** 専用ページの戻るボタン。どのページから来たかで、行き先の名前が変わる */
const BACK_COPY: Record<Locale, { main: string; works: string; articles: string; profile: string; interest: string }> = {
  ja: { main: 'トップへ戻る', works: '作品一覧へ戻る', articles: '記事一覧へ戻る', profile: 'プロフィールへ戻る', interest: '趣味のページへ戻る' },
  zh: { main: '返回首页', works: '返回全部作品', articles: '返回全部文章', profile: '返回个人档案', interest: '返回兴趣页' },
  en: { main: 'Back to portfolio', works: 'Back to all works', articles: 'Back to all articles', profile: 'Back to profile', interest: 'Back to interests' },
};

export function backLabel(from: Page | undefined, locale: Locale) {
  const t = BACK_COPY[locale];
  if (from?.kind === 'works-list') return t.works;
  if (from?.kind === 'analysis-detail') return t.articles;
  if (from?.kind === 'profile-detail') return t.profile;
  if (from?.kind === 'interest-detail') return t.interest;
  return t.main;
}
