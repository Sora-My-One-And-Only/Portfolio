import { useEffect } from 'react';

/**
 * 画面に留めて入れ替える章（CSS で --pinned を付けた section）へ、Tab で入ったら、その章が現れきる所まで送る。
 * まだ現れていない章のボタンも、透けているだけで焦点は入るため、送らないと、どこにいるのか分からなくなる。
 */
export function useFocusedChapter() {
  useEffect(() => {
    const follow = (event: FocusEvent) => {
      const one = event.target as HTMLElement, chapter = one.closest('section');
      if (!chapter || !one.matches(':focus-visible')) return;
      const style = getComputedStyle(chapter);
      if (!style.getPropertyValue('--pinned')) return;
      const { top, bottom } = chapter.getBoundingClientRect();
      if (top > 1 || bottom < innerHeight - 1) scrollTo({ top: top + scrollY - parseFloat(style.scrollMarginTop) });
    };
    // 章の中で、さらに歩く先を決めている所（LastWorks の walkTo）が、あとから上書きできるように、先に受け取る
    addEventListener('focusin', follow, true);
    return () => removeEventListener('focusin', follow, true);
  }, []);
}
