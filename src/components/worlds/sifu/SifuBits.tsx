import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/sifu/link';
import { Spot } from '../Spot';

/** 題名：太い字を、太い筆のひとはけの上に置く。字には、筆のかすれが入っている */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="sf-title"><span>{children}</span></h2>;
/** 縦に長い画面で、場面が見えている帯（lib/stage/sifu/world の pane が読む） */
export const Band: FC = () => <i className="sf-band" data-band aria-hidden="true" />;
export const SifuSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="sf-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に、筆のひとはけに乗って出る */
export const SifuVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect();
    one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 28, line.x))}px`; one.style.top = `${Math.max(104, Math.min(innerHeight - height - 74, line.y - height * 0.5))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="sf-voice">{line && <span key={line.word}>{SIFU_WORDS[locale][line.word]}</span>}</p>;
};
