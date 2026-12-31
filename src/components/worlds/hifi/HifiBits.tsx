import { useLayoutEffect, useRef, useSyncExternalStore, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/hifi/link';
import { Spot } from '../Spot';

/** 1 章 = 漫画の 1 ページ。広い窓では、画面に留めて、その場でめくる */
export const Leaf: FC<{ id: string; children: ReactNode }> = ({ id, children }) => <section id={id} className={`hf-chapter hf-${id}`}><div className="hf-stage"><div className="hf-in">{children}</div></div></section>;
/** 漫画の格子。中の立体の場面は、うしろの画布が、同じ場所に描く（lib/stage/hifi/cells が、場所と形を読む）。quad は四隅の場所（幅と高さの割合）。land は、何番目に着くか */
export const Cell: FC<{ name: string; land?: number; quad?: string; className?: string; children?: ReactNode }> = ({ name, land = 0, quad, className = '', children }) => <div className={`hf-cell ${className}`} data-cell={name} data-land={land} data-quad={quad}>{children}</div>;
/** 題名：斜めに切られて、上下が少しずれた、太い字 */
export const Title: FC<{ children: string; land?: number }> = ({ children, land = 0 }) => <h2 className="hf-title" data-land={land}><Split>{children}</Split></h2>;
export const Split: FC<{ children: string }> = ({ children }) => <span className="hf-split" data-text={children}>{children}</span>;
/** 描き文字の擬音：白い太い字に、墨のふち。絵の一部なので、読み上げない */
export const Sfx: FC<{ className?: string; land?: number; children: string }> = ({ className = '', land, children }) => <span className={`hf-sfx ${className}`} data-land={land} aria-hidden="true"><b data-text={children}>{children}</b></span>;
/** 四角い説明の枠（黄色か白） */
export const Cap: FC<{ className?: string; land?: number; children: ReactNode }> = ({ className = '', land = 1, children }) => <div className={`hf-cap ${className}`} data-land={land}>{children}</div>;
export const HifiSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="hf-spot" touch={touch} />;
/** ひとこと：漫画の吹き出し。話すものの頭の上に出る */
export const HifiVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = (document.querySelector('.hf-header')?.getBoundingClientRect().bottom ?? 0) + height + 10;
    one.style.left = `${Math.max(width / 2 + 14, Math.min(wide - width / 2 - 14, line.x))}px`; one.style.top = `${Math.max(top, line.y)}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="hf-voice">{line && <span key={line.word}>{HIFI_WORDS[locale][line.word] as string}</span>}</p>;
};
