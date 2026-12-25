import { useEffect, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { IDEA_BOOK_COPY, IDEAS_NEWEST_FIRST } from '../../content/idea-book';
import { SubPageFrame } from '../common/SubPageFrame';
import { IdeaCard } from './IdeaCard';

/**
 * 「アイデア帳」の専用ページ。日付・月の区切り・タグ・説明文は出さず、
 * アイデアだけを並べてスクロールで読む。
 */
export const IdeaBookPage: FC<{
  locale: Locale;
  backLabel: string;
  onBack: () => void;
}> = ({ locale, backLabel, onBack }) => {
  const t = IDEA_BOOK_COPY[locale];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <SubPageFrame
      backLabel={backLabel}
      onBack={onBack}
      tag={`${t.tag} // ${t.count(IDEAS_NEWEST_FIRST.length)}`}
      title={t.title}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {IDEAS_NEWEST_FIRST.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} locale={locale} />
        ))}
      </div>
    </SubPageFrame>
  );
};
