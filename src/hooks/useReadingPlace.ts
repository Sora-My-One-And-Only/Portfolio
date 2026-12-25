import { useEffect, useState, type RefObject } from 'react';
import { animateScrollTo } from '../lib/smooth-scroll';

/** 目を置く高さ。画面の上から、この割合の所を、いま読んでいる所とみなす */
const EYE = 0.4;

/**
 * 記事を、見出しで区切った何番目まで読んだか。0 は、最初の見出しより前。
 * 細かい進み具合は、描き直さずに済むよう、root に CSS の変数 --at（区切りの番号＋その中の割合）で渡す。
 */
export function useReadingPlace(root: RefObject<HTMLElement | null>, body: RefObject<HTMLElement | null>, article: string) {
  const [place, setPlace] = useState(0);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const measure = () => {
      if (!root.current || !body.current) return;
      const eye = innerHeight * EYE;
      const bounds = body.current.getBoundingClientRect();
      const stops = [bounds.top, ...[...body.current.querySelectorAll('h3')].map(h => h.getBoundingClientRect().top), bounds.bottom];
      // 最後の見出しのあとが短いと、終わりまで動かしても目の高さに届かない。ページの底では、読み終えたことにする
      const ended = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const last = stops.length - 2;
      const now = ended ? last : Math.min(last, Math.max(0, stops.filter(top => top <= eye).length - 1));
      const inside = ended ? 1 : Math.min(1, Math.max(0, (eye - stops[now]) / Math.max(1, stops[now + 1] - stops[now])));
      root.current.style.setProperty('--at', (now + inside).toFixed(4));
      setPlace(now);
      // 本文が、画面の上から下までを占めている間
      setReading(bounds.top < innerHeight * 0.24 && bounds.bottom > innerHeight * 0.86);
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    // 図版が読みこまれたり、書体や言語が替わったりすると、見出しの高さが変わる
    const watch = new ResizeObserver(measure);
    watch.observe(body.current!);
    return () => {
      window.removeEventListener('scroll', measure);
      watch.disconnect();
    };
  }, [root, body, article]);

  /** 区切りの頭へ動かす */
  const jump = (to: number) => {
    const target = to === 0 ? body.current : body.current?.querySelectorAll('h3')[to - 1];
    if (target) animateScrollTo(target.getBoundingClientRect().top + scrollY - innerHeight * 0.16);
  };

  return { place, reading, jump };
}
