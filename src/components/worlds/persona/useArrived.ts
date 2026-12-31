import { useEffect, useState, type RefObject } from 'react';
import { watchView } from '../../../lib/in-view';

/** 画面に入ってきたら true。いちど入ったら、そのまま（字を貼りつける動きなど、1 回だけのもの） */
export function useArrived(ref: RefObject<HTMLElement | null>, share = 0.35) {
  const [here, setHere] = useState(false);
  useEffect(() => {
    if (here || !ref.current) return;
    const view = watchView(entry => { if (entry.isIntersecting) setHere(true); }, { threshold: share });
    view.observe(ref.current);
    return () => view.disconnect();
  }, [ref, share, here]);
  return here;
}
