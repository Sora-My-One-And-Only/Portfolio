import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/mario/link';
import { Spot } from '../Spot';

/** 手引きの 1 面 = 1 章。広い窓では、大きな 1 枚の紙の上に、少しずつ傾けて並べてある。over は、紙の上の物に貼る部品（画布より手前。sticky の中に置くと、重なりがそこで閉じて、画布の下に隠れるので、外に置く） */
export const Side: FC<{ id: string; over?: ReactNode; children: ReactNode }> = ({ id, over, children }) => <section id={id} className={`mo-chapter mo-${id}`}><div className="mo-stage"><div className="mo-in">{children}</div></div>{over && <div className="mo-over">{over}</div>}</section>;
/** 白い縁の、刷った写真 */
export const Photo: FC<{ name: string; src: string; size: [number, number] }> = ({ name, src, size: [w, h] }) => <figure className={`mo-photo mo-photo-${name}`} aria-hidden="true"><img src={src} alt="" width={w} height={h} draggable={false} decoding="async" /></figure>;
/** 1 文字ずつ、別のインクで、少し傾けて刷った字。重なった所は、色が混ざる */
export const Letters: FC<{ words: string[] }> = ({ words }) => {
  let n = 0;
  return <span className="mo-letters" aria-hidden="true">{words.map((word, k) => <span key={k} className="mo-word">{[...word].map((letter, i) => <i key={i} style={{ '--n': n++ } as CSSProperties}>{letter}</i>)}</span>)}</span>;
};
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="mo-title" aria-label={children}><Letters words={children.split(' ')} /></h2>;
/** 紙の上の物が載る場所 */
export const Seat: FC<{ name: string }> = ({ name }) => <i className={`mo-seat mo-seat-${name}`} data-place={name} aria-hidden="true" />;
export const MarioSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="mo-spot" touch={touch} />;
/** ひとこと：紙を切り抜いた吹き出し。話すものの、帽子の上に出る */
export const MarioVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = (document.querySelector('.mo-header')?.getBoundingClientRect().bottom ?? 0) + height + 10;
    one.style.left = `${Math.max(width / 2 + 14, Math.min(wide - width / 2 - 14, line.x))}px`; one.style.top = `${Math.max(top, line.y)}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="mo-voice">{line && <span key={line.word}>{MARIO_WORDS[locale][line.word] as string}</span>}</p>;
};
