import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type FC, type ReactNode, type RefObject } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WALK_WORDS, type WalkWord } from '../../../content/world-words/walk';
import { said, touch, watchLine, type Egg } from '../../../lib/walk/link';
import { useStrolling } from '../../../lib/walk/strolling';
import { watchView } from '../../../lib/in-view';
import { Spot } from '../Spot';

/** 章が画面に入ったら、印を付ける。版面が道の上に立っている間は、遠くで小さく見えているうちは待って、近づいてからにする */
function useArrival(ref: RefObject<HTMLElement | null>) {
  const strolling = useStrolling();
  useEffect(() => {
    const one = ref.current!, chapter = one.closest('section')!, watch = watchView(entry => { if (entry.isIntersecting) { one.setAttribute('data-in', ''); watch.disconnect(); } }, { rootMargin: `0px 0px ${strolling ? -72 : -38}% 0px` });
    watch.observe(chapter);
    return () => watch.disconnect();
  }, [ref, strolling]);
}
/** 題名：字が 1 列になって歩いてくる。最後の 1 字は遅れて、走って追いつき、となりにぶつかる */
export const WalkTitle: FC<{ children: string }> = ({ children }) => {
  const ref = useRef<HTMLHeadingElement>(null), all = [...children.replace(/\s/g, '')].length; let n = -1;
  useArrival(ref);
  return <h2 ref={ref} className="wk-title" aria-label={children}>{children.split(' ').map((word, k) => <span key={k} aria-hidden="true">{[...word].map((letter, i) => { n++; return <b key={i} style={{ '--i': n } as CSSProperties} data-late={(all > 2 && n === all - 1) || undefined} data-bumped={(all > 2 && n === all - 2) || undefined}><i>{letter}</i></b>; })}</span>)}</h2>;
};
/** 道の途中の、1 つの場所。中身の版面（wk-frame）は、広い画面では、場面が、道の上に立てる */
export const Stop: FC<{ id: string; n: number; className: string; children: ReactNode; area?: RefObject<HTMLElement | null>; long?: boolean }> = ({ id, n, className, children, area, long }) => <section id={id} ref={area} className={`wk-stop ${className}`} data-long={long || undefined}><div className="wk-frame" data-frame={n}>{children}</div></section>;
export const WalkSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="wk-spot" touch={touch} />;
/** 友だちの声。文字と場所は、場面が書きこむ。読み上げには、出来事のひとことだけを渡す */
export const WalkVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said);
  return <><p className="wk-voice" data-chat aria-hidden="true" /><p role="status" className="sr-only">{line ? WALK_WORDS[locale][line.word as WalkWord] : ''}</p></>;
};
