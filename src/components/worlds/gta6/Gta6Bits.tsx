import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { GTA6_WORDS, type Gta6Word } from '../../../content/world-words/gta6';
import { useMedia } from '../../../hooks/useWide';
import { covers, placed, pocket, type Quad, sheet } from '../../../lib/gta6/covers';
import { said, touch, watchLine, WIDE, type Egg } from '../../../lib/gta6/link';
import { Spot } from '../Spot';

const Quads = createContext<Record<string, Quad>>({});
/** 1 枚の表紙の台。n は章の番号。升の場所は lib/gta6/covers が決めて、場面も、同じものを使う */
export const Board: FC<{ n: number; children: ReactNode }> = ({ n, children }) => {
  const wide = useMedia(WIDE), [size, setSize] = useState(sheet);
  useEffect(() => { const read = () => setSize(sheet()); read(); addEventListener('resize', read); return () => removeEventListener('resize', read); }, []);
  const quads = useMemo(() => (wide ? covers(size.w, size.h)[n] : pocket[n]), [wide, size.w, size.h, n]);
  return <div className="vi-board" data-board={n}><Quads.Provider value={quads}>{children}</Quads.Provider></div>;
};
/** 升の場所の CSS。割り付けにない升（スマホの文章など）は、ふつうに並ぶ */
export const usePlace = (id: string) => { const quads = useContext(Quads); return (quads[id] ? placed(quads[id]) : undefined) as CSSProperties | undefined; };
/** 文章の升。soft：となりの升が広がったら、押されて縮む */
export const Tile: FC<{ id: string; className: string; children: ReactNode; soft?: boolean }> = ({ id, className, children, soft }) => <div className={`vi-tile ${className}`} style={usePlace(id)} data-tile={id} data-soft={soft || undefined}>{children}</div>;
/** 題名：看板の太い字。白に、濃い紫のふち */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="vi-title">{children}</h2>;
export const Gta6Spot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="vi-spot" touch={touch} />;
/** 声を、押したものの、どちら側に置くか（下が正）。飛行船は、電光掲示に出るので、読み上げだけにする */
const SIDE: Record<Egg, number> = { gator: 1, neon: -1, horn: -1, blimp: 0 };
/** 場面の中の声。言ったもののすぐそばに、升のふちをまたいで出る */
export const Gta6Voice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said), box = useRef<HTMLParagraphElement>(null), word = line?.word, egg = line?.egg;
  useLayoutEffect(() => {
    const at = egg && document.querySelector(`.vi-spot[data-spot="${egg}"]`)?.getBoundingClientRect(), one = box.current; if (!at || !one) return;
    const { width, height } = one.getBoundingClientRect(), x = at.x + at.width / 2, y = at.y + at.height / 2 + SIDE[egg] * (at.height * 0.5 + height * 0.55);
    one.style.left = `${Math.max(width / 2 + 12, Math.min(innerWidth - width / 2 - 24, x))}px`; one.style.top = `${Math.max(90, Math.min(innerHeight - height - 12, y))}px`;
  }, [word, egg, locale]);
  return <p role="status" ref={box} className={egg && !SIDE[egg] ? 'sr-only' : 'vi-voice'}>{egg && <span key={word} data-egg={egg}>{GTA6_WORDS[locale][word as Gta6Word].replace(/ +★ +/, ' / ')}</span>}</p>;
};
