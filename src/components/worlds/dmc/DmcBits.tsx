import { compactGraphics } from '../../../lib/graphics';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/dmc/link';
import { forge, type Metal, type Steel } from '../../../lib/dmc/steel';
import { rest } from '../../../lib/rest';
import { Spot } from '../Spot';

/** 刻むときの大きさ（px）。画面では、字の大きさに合わせて、伸び縮みする */
const SIZE = compactGraphics() ? 64 : 118, FONT: Record<Locale, string> = { ja: "900 SIZEpx 'Noto Serif JP'", zh: "900 SIZEpx 'Noto Serif SC'", en: "400 SIZEpx 'New Rocker'" };
const made = new Map<string, Promise<Steel>>(); let line: Promise<unknown> = Promise.resolve();
/** 同じ字は、1 度しか刻まない。まとめて刻むと画面が止まるので、1 語ずつ、間を空けて刻む */
function struck(text: string, font: string, cut: number | undefined, metal: Metal, bold: number, gap: number) { const key = [text, font, cut, metal, bold, gap].join('/'); let one = made.get(key); if (!one) { one = line.then(rest, rest).then(() => forge(text, font.replace('SIZEpx', 'SIZE'), SIZE, { cut, metal, bold, gap })); line = one; made.set(key, one); } return one; }
const plate = ({ url, wide, high }: Steel) => ({ '--steel': `url(${url})`, '--sw': `${(wide / SIZE).toFixed(3)}em`, '--sh': `${(high / SIZE).toFixed(3)}em` });
/** 刀が通る所：最後の 1 文字か、その手前。字数が多いほど、右へ寄せる */
const where = (text: string, locale: Locale) => 1 - (locale === 'en' ? 1.9 : 1.28) / Math.max(locale === 'en' ? 5 : 2.6, [...text].length);

/** 刻んだ鋼の字。絵ができるまでは、ふつうの字で読める */
export const SteelText: FC<{ children: string; font: string; cut?: number; metal?: Metal; bold?: number; gap?: number }> = ({ children, font, cut, metal = 'steel', bold = 0, gap = 0 }) => {
  const [one, setOne] = useState<Steel | null>(null);
  useEffect(() => { let here = true; void struck(children, font, cut, metal, bold, gap).then(steel => { if (here) setOne(steel); }); return () => { here = false; }; }, [children, font, cut, metal, bold, gap]);
  return <span className="dm-steel" data-done={one ? '' : undefined} style={one ? plate(one) as CSSProperties : undefined}>{children}</span>;
};
/** 題名：鋼の字の、終わりのほうを、斜めに切り落としてある */
export const Title: FC<{ locale: Locale; children: string }> = ({ locale, children }) => <h2 className="dm-title"><SteelText font={FONT[locale]} cut={where(children, locale)} bold={locale === 'en' ? 0.012 : 0} gap={locale === 'en' ? 0.01 : 0.02}>{children}</SteelText></h2>;
/** 章の等級。飾りなので、読み上げない */
export const Rank: FC<{ mark: string; metal?: Metal }> = ({ mark, metal = 'steel' }) => <i className="dm-rank" data-long={mark.length > 1 || undefined} aria-hidden="true"><SteelText font={FONT.en} cut={{ SSS: 0.80, B: 0.92 }[mark] ?? 0.70} metal={metal} bold={0.016} gap={mark.length > 1 ? -0.10 : 0}>{mark}</SteelText></i>;
/** ほかの部品が書いた題名（[data-word]）を、鋼の字に替える */
export const SteelWords: FC<{ locale: Locale; children: ReactNode }> = ({ locale, children }) => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { let here = true; const words = [...box.current!.querySelectorAll<HTMLElement>('[data-word]')]; words.forEach((word, i) => { const text = word.dataset.word!; word.classList.add('dm-steel'); void struck(text, FONT[locale], i === words.length - 1 ? where(text, locale) : undefined, 'steel', locale === 'en' ? 0.012 : 0, locale === 'en' ? 0.01 : 0.02).then(steel => { if (!here) return; for (const [name, value] of Object.entries(plate(steel))) word.style.setProperty(name, value); word.dataset.done = ''; }); }); return () => { here = false; }; }, [locale]);
  return <div className="dm-title" ref={box}>{children}</div>;
};
/** 縦に長い画面で、場面が見えている帯（lib/stage/dmc/world が読む） */
export const Band: FC = () => <i className="dm-band" data-band aria-hidden="true" />;
export const DmcSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="dm-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に、斜めに切った黒い札で出る */
export const DmcVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const one = box.current; if (!line || !one) return; const { width, height } = one.getBoundingClientRect(); one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 24, line.x))}px`; one.style.top = `${Math.max(104, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`; }, [line, locale]);
  return <p role="status" ref={box} className="dm-voice">{line && <span key={line.word}>{DMC_WORDS[locale][line.word]}</span>}</p>;
};

/** 絵の入れ替え：古い絵が、斜めにすぱっと切れて、2 つに分かれて滑り落ち、うしろから新しい絵が見える。tilt は、切る線の傾き（高さに対する %） */
export const CutPicture: FC<{ now: string; before: string | null; tilt: number; focus?: string; wide: number; high: number }> = ({ now, before, tilt, focus, wide, high }) => {
  const style = { '--k': `${tilt}%`, '--way': tilt > 0 ? 1 : -1, '--lean': `${(-Math.atan(tilt * 2 / 100 * high / wide) * 180 / Math.PI).toFixed(1)}deg`, objectPosition: focus } as CSSProperties;
  return <span className="dm-cut" style={style}><img src={now} alt="" width={wide} height={high} draggable={false} />{before && <span key={before + now} aria-hidden="true">{['up', 'down'].map(half => <img key={half} className={`dm-${half}`} src={before} alt="" width={wide} height={high} draggable={false} />)}<i /></span>}</span>;
};
