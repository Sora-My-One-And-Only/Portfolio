import { useLayoutEffect, useRef, useSyncExternalStore, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { PT_WORDS } from '../../../content/world-words/pt';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/pt/link';
import SIZES from '../../../lib/pt/titles.json';
import { Spot } from '../Spot';

/** 廊下の 1 周 = 1 章。広い窓では、文章が、廊下の壁に貼りついていて、歩くと、壁と一緒に近づいてくる（動かすのは lib/stage/pt/sheets.ts）。band は、狭い窓で、廊下が見える帯 */
export const Lap: FC<{ id: string; children: ReactNode; over?: ReactNode; /** 順に見ていくものの数。歩く長さが、これで決まる */ many?: number }> = ({ id, children, over, many = 1 }) => (
  <section id={id} className={`hw-lap hw-${id}`} style={{ '--many': many } as React.CSSProperties}><div className="hw-hold" data-hold><div className="hw-view"><div className="hw-band" data-band /><div className="hw-wall">{children}</div>{over}</div></div></section>
);
const INKS = import.meta.glob<string>('../../../assets/worlds/pt/title-*.webp', { eager: true, query: '?url', import: 'default' });
/** 1 字の大きさを 1 としたときの、絵の画素 */
const UNIT = 230;
type Name = keyof typeof SIZES;
const Ink: FC<{ name: Name; locale: Locale; alt: string; kind?: string }> = ({ name, locale, alt, kind }) => {
  const [wide, high, up, down] = SIZES[name][locale] as [number, number, number, number];
  return <img className="hw-ink" data-kind={kind} src={INKS[`../../../assets/worlds/pt/title-${name}-${locale}.webp`]} alt={alt} width={wide} height={high} draggable={false} style={{ '--w': (wide / UNIT).toFixed(3), '--up': (up / 100).toFixed(3), '--down': (down / 100).toFixed(3) } as React.CSSProperties} />;
};
/** 壁に、白いペンキで書いた題名。標志の SORA と、同じ刷毛の字（絵は scripts/make-pt-titles.py）。two は、2 行に分けて書いたもの（狭い列のため。どちらを出すかは CSS が決める） */
export const Title: FC<{ name: Name; locale: Locale; two?: Name; children: string }> = ({ name, locale, two, children }) => <h2 className="hw-title"><Ink name={name} locale={locale} alt={children} kind={two && 'one'} />{two && <Ink name={two} locale={locale} alt={children} kind="two" />}</h2>;
/** 折り返してよい所で分けた文。英語だけ、間に空きを入れる（日本語と中国語は、読点のうしろが広く空いてしまう） */
export const Parted: FC<{ parts: readonly string[]; locale: Locale; quiet?: boolean }> = ({ parts, locale, quiet }) => parts.map((part, i) => <span key={i} aria-hidden={quiet || undefined}>{part}{locale === 'en' ? ' ' : ''}</span>);
export const PtSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="hw-spot" touch={touch} />;
/** 彩蛋のひとこと。声だけが、細い字幕になって、聞こえた所のそばに出る */
export const PtVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = (document.querySelector('.hw-header')?.getBoundingClientRect().bottom ?? 0) + 8, to = line.to ?? 0;
    one.style.left = `${Math.max(width / 2 + 16, Math.min(wide - width / 2 - 16, line.x + to * (width / 2 + 10)))}px`; one.style.top = `${Math.max(top, Math.min(innerHeight - height - 14, line.y - (to ? height / 2 : height)))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="hw-voice">{line && <span key={line.word}>{PT_WORDS[locale][line.word]}</span>}</p>;
};
