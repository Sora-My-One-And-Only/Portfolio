import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/control/link';
import { Spot } from '../Spot';

/** 題名を、行に分ける。英語は 1 語ずつ、日本語の長い題名は「ゲーム」のうしろで折る */
export const linesOf = (text: string, locale: Locale) => (locale === 'en' ? text.split(' ') : text.length > 7 && text.startsWith('ゲーム') ? ['ゲーム', text.slice(3)] : [text]);
/** 1 行の幅の目安（字の大きさを 1 として） */
const widthOf = (line: string, locale: Locale) => (locale === 'en' ? [...line.toUpperCase()].reduce((sum, c) => sum + ({ I: 0.30, J: 0.52, L: 0.52, F: 0.56, E: 0.58, T: 0.58, S: 0.62, P: 0.64, M: 0.92, W: 1.06, O: 0.84, C: 0.80, G: 0.84, D: 0.76, ' ': 0.28 }[c] ?? 0.70), 0) : [...line].length);
/** 題名：壁いっぱいの、白い大きな字。場面があれば、同じ字を、石にじかに塗る（lib/stage/control/signs が写し取る） */
export const Title: FC<{ locale: Locale; children: string }> = ({ locale, children }) => { const lines = linesOf(children, locale); return <h2 className="ct-title" data-slab="title" style={{ '--n': Math.max(...lines.map(one => widthOf(one, locale))).toFixed(2), '--l': lines.length, '--n1': widthOf(children, locale).toFixed(2) } as CSSProperties}>{lines.map((line, i) => <span key={line} data-line>{line}{i < lines.length - 1 && locale === 'en' ? ' ' : ''}</span>)}</h2>; };
/** 縦に長い画面で、場面が見えている帯（lib/stage/control/world が読む） */
export const Band: FC = () => <i className="ct-band" data-band aria-hidden="true" />;
export const ControlSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="ct-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に出る。逆さの三角の声だけは、白い札に、黒い字 */
export const ControlVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const one = box.current; if (!line || !one) return; const { width, height } = one.getBoundingClientRect(); one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 24, line.x))}px`; one.style.top = `${Math.max(104, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`; }, [line, locale]);
  return <p role="status" ref={box} className="ct-voice">{line && <span key={line.word} data-board={line.word === 'await' || line.word === 'leave' ? '' : undefined}>{CONTROL_WORDS[locale][line.word]}</span>}</p>;
};
