import { useLayoutEffect, useRef, useSyncExternalStore, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { FOREST_WORDS, type Islander } from '../../../content/world-words/forest';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/forest/link';
import { Spot } from '../Spot';

/** 島の 1 か所 = 1 章。広い窓では、文章が、島と一緒に、地平線の向こうから回ってくる。band は、狭い窓で、島の絵が見える帯 */
export const Isle: FC<{ id: string; children: ReactNode }> = ({ id, children }) => (
  <section id={id} className={`fr-chapter fr-${id}`}><div className="fr-hold" data-hold><div className="fr-view"><div className="fr-band" data-band />{children}</div></div></section>
);
/** 島の地面に立っている層。ahead は、章の線から奥への離れ（m） */
export const Ply: FC<{ ahead?: number; children: ReactNode }> = ({ ahead = 0, children }) => <div className="fr-ply" data-ply={ahead}>{children}</div>;
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="fr-title">{children}</h2>;
/** 話す人の、名札の付いた、ふんわりした枠 */
export const Talk: FC<{ who: Islander; locale: Locale; className: string; children: ReactNode }> = ({ who, locale, className, children }) => <div className={`fr-talk ${className}`} data-seat="talk"><span className="fr-name" data-who={who}>{FOREST_WORDS[locale].names[who]}</span>{children}</div>;
export const ForestSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="fr-spot" touch={touch} />;
/** 彩蛋のひとこと。話す人の頭の上に出る。頭の上に、文章や額がある人は、横に出す */
export const ForestVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = (document.querySelector('.fr-header')?.getBoundingClientRect().bottom ?? 0) + height + 10;
    const to = line.to ?? 0, x = line.x + to * (width / 2 + 8), y = line.y + (to && height / 2);
    one.style.left = `${Math.max(width / 2 + 14, Math.min(wide - width / 2 - 14, x))}px`; one.style.top = `${Math.max(top, y)}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="fr-voice" data-to={line?.to}>{line && <span key={line.word}>{FOREST_WORDS[locale][line.word]}</span>}</p>;
};
