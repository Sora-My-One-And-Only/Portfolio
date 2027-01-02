import { useEffect, type RefObject } from 'react';

/**
 * ボタンから開いた小さな枠を、外を押したときと、Esc で閉じる。
 * 閉じるのに使った Esc は、うしろの画面（銀河を外から見る画面など）まで閉じないよう、使い終えた印を付ける。
 */
export function useDismiss(root: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const outside = ({ target }: Event) => { if (!root.current?.contains(target as Node)) close(); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [root, open, close]);
}
