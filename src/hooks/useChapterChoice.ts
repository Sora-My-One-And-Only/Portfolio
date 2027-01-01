import { createContext, useContext, useLayoutEffect, useState, type RefObject } from 'react';

type Chapter = 'works' | 'analysis';
export type ChapterChoices = Partial<Record<Chapter, number>>;
export const ChoiceContext = createContext<RefObject<ChapterChoices> | null>(null);

/** 詳細ページにいる間だけ外れる章の選択を、同じ PageStage に戻るまで覚えておく。 */
export function useChapterChoice(chapter: Chapter, initial = 0) {
  const saved = useContext(ChoiceContext);
  const [choice, setChoice] = useState(() => saved?.current[chapter] ?? initial);
  useLayoutEffect(() => {
    if (saved) saved.current[chapter] = choice;
  }, [saved, chapter, choice]);
  return [choice, setChoice] as const;
}
