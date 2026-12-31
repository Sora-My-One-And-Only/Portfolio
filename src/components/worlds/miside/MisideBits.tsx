import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/miside/link';
import { Spot } from '../Spot';

/** 題名：場面があれば、同じ所に、布で縫って綿を詰めた字が掛かる（lib/stage/miside/layout が、場所と大きさを読む） */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="mi-title"><span>{children}</span></h2>;
/** 縦に長い画面で、部屋が見える帯（lib/stage/miside/world が読む） */
export const Band: FC = () => <i className="mi-band" data-band aria-hidden="true" />;
export const MisideSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="mi-spot" touch={touch} />;
/** 彼女のひとこと：ふきだし */
export const MisideVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const one = box.current; if (!line || !one) return; const { width, height } = one.getBoundingClientRect(); one.style.left = `${Math.max(width / 2 + 18, Math.min(innerWidth - width / 2 - 28, line.x))}px`; one.style.top = `${Math.max(height / 2 + 78, Math.min(innerHeight - height - 74, line.y - height * 0.7))}px`; }, [line, locale]);
  return <p role="status" ref={box} className="mi-voice">{line && <span key={line.word}>{MISIDE_WORDS[locale][line.word]}</span>}</p>;
};
