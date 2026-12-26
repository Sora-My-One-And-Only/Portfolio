import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { said, touch, watchLine, type OriEgg, type Line } from '../../../lib/ori/link';
import { Spot } from '../Spot';

/** 題名：光で書いた、筆の字 */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="or-title"><span>{children}</span></h2>;
/** 縦に長い画面で、場面が見えている帯（lib/stage/ori/world が読む） */
export const Band: FC = () => <i className="or-band" data-band aria-hidden="true" />;
export const OriSpot: FC<{ egg: OriEgg; label: string }> = props => <Spot {...props} className="or-spot" touch={touch} />;
/** 場面の中の声。うさぎの頭の上に、光の字で出る */
export const OriVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect();
    one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 28, line.x))}px`; one.style.top = `${Math.max(110, Math.min(innerHeight - height - 74, line.y - height * 0.55 - 34))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="or-voice" data-word={line?.word}>{line && <span key={line.word}>{ORI_WORDS[locale][line.word]}</span>}</p>;
};
