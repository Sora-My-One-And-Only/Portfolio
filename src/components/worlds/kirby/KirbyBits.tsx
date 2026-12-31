import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties, type FC, type PointerEvent, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/kirby/link';
import { Spot } from '../Spot';

/** 通りの 1 区画 = 1 章。文章は、空に直に書く。band は、通りの絵が見える所（広い窓では、窓いっぱい）で、seat は、その中で、もちの含む物をぴったり重ねる四角 */
export const Side: FC<{ id: string; seat?: ReactNode; children: ReactNode }> = ({ id, seat, children }) => (
  <section id={id} className={`kb-chapter kb-${id}`}><div className="kb-stage"><div className="kb-in"><div className="kb-band" data-band><div className="kb-seat" data-seat>{seat}</div></div>{children}</div></div></section>
);
/** ふれると、その 1 文字だけが、つぶれて、はね返る */
const squash = ({ currentTarget: one, pointerType }: PointerEvent<HTMLElement>) => { if (pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches || one.getAnimations().length) return; one.animate([{ transform: 'none' }, { transform: 'scale(1.22, 0.70)', offset: 0.20 }, { transform: 'scale(0.86, 1.20) translateY(-7%)', offset: 0.46 }, { transform: 'scale(1.07, 0.94)', offset: 0.72 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); };
/** ふくらんだ黄色い字。白い縁と、紺の縁を、どの字の後ろにも通して、ひと続きに見せる */
export const Letters: FC<{ words: string[] }> = ({ words }) => {
  let n = 0;
  return <span className="kb-letters" aria-hidden="true">{words.map((word, k) => <span key={k} className="kb-word">{[...word].map((letter, i) => <i key={i} data-c={letter} style={{ '--n': n++ } as CSSProperties} onPointerEnter={squash}>{letter}</i>)}</span>)}</span>;
};
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="kb-title" aria-label={children}><Letters words={children.split(' ')} /></h2>;
export const KirbySpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="kb-spot" touch={touch} />;
/** ひとこと：ふっくらした吹き出し。話すものの、頭の上に出る */
export const KirbyVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = (document.querySelector('.kb-header')?.getBoundingClientRect().bottom ?? 0) + height + 10;
    one.style.left = `${Math.max(width / 2 + 14, Math.min(wide - width / 2 - 14, line.x))}px`; one.style.top = `${Math.max(top, line.y)}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="kb-voice">{line && <span key={line.word}>{KIRBY_WORDS[locale][line.word] as string}</span>}</p>;
};
