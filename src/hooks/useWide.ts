import { useMemo, useSyncExternalStore } from 'react';

/** 画面の条件（CSS の @media と同じ書き方）に当てはまるか。変わると、描き直す */
export function useMedia(rule: string) {
  const { watch, look } = useMemo(() => {
    const query = matchMedia(rule);
    return { watch: (refresh: () => void) => { query.addEventListener('change', refresh); return () => query.removeEventListener('change', refresh); }, look: () => query.matches };
  }, [rule]);
  return useSyncExternalStore(watch, look, look);
}

/** 広い版面で見ているか。CSS だけでは替えられないもの（画布に描く字の向き・並べる数など）を、狭い画面と分けるのに使う */
export const useWide = () => useMedia('(min-width: 1024px)');
