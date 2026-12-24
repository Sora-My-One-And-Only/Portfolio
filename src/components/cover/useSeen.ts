import { useEffect, useState, type RefObject } from 'react';

/**
 * 一度でも画面に入ったか。表紙の絵は、組み立てるだけで画面が引っかかるほど重いので、見えるまでは作らない
 * （標志からいつものサイトへ入ると、表紙は画面の上へ外れた所にできる）。
 */
export function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    const view = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setSeen(true); });
    view.observe(ref.current);
    return () => view.disconnect();
  }, [ref, seen]);
  return seen;
}
