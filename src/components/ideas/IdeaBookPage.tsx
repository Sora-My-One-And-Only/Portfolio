import { useEffect, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { IDEA_BOOK_COPY, IDEAS_NEWEST_FIRST } from '../../content/idea-book';
import { SubPageFrame } from '../common/SubPageFrame';
import { IdeaCard } from './IdeaCard';
import { useShelf } from '../common/ReaderTools';

/**
 * 「アイデア帳」の専用ページ。日付・月の区切り・タグ・説明文は出さず、
 * アイデアだけを並べてスクロールで読む。
 */
export const IdeaBookPage: FC<{
  locale: Locale;
  /** 作品一覧から開いたときは「作品一覧へ戻る」にする */
  fromWorksList?: boolean;
  onBack: () => void;
}> = ({ locale, fromWorksList = false, onBack }) => {
  const t = IDEA_BOOK_COPY[locale];
  const shelf = useShelf(locale, IDEAS_NEWEST_FIRST, i => `idea:${i.id}`, false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <SubPageFrame
      backLabel={fromWorksList ? t.backToAllWorks : t.back}
      onBack={onBack}
      tag={`${t.tag} // ${t.count(IDEAS_NEWEST_FIRST.length)}`}
      title={t.title}
    >
      {shelf.controls}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shelf.entries.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} locale={locale} />
        ))}
      </div>
    </SubPageFrame>
  );
};
