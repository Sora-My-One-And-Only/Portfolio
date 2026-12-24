import { useLayoutEffect } from 'react';

/** 中身（key）が替わったら、すぐにページの先頭から見せる */
export function useStartAtTop(key: string) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key]);
}
