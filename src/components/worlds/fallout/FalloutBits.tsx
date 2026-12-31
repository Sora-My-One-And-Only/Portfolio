import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/fallout/link';
import { Spot } from '../Spot';

/** 題名：斜めに切った、赤い帯の上の、白い字。帯は、場面があれば、海報に刷ってある（data-field。lib/stage/fallout/board が読む） */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="fo-title" data-field="tomato 22"><span>{children}</span></h2>;
/** 縦に長い画面で、海報が貼ってある帯（lib/stage/fallout/world が読む） */
export const Band: FC = () => <i className="fo-band" data-band aria-hidden="true" />;
/** 広い画面で、絵の主役を収める所 */
export const Pane: FC = () => <i className="fo-pane" data-pane aria-hidden="true" />;
export const FalloutSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="fo-spot" touch={touch} />;
/** 場面の中の声：広告の吹き出し。給仕の機械だけは、緑に光る字 */
export const FalloutVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const one = box.current; if (!line || !one) return; const { width, height } = one.getBoundingClientRect(); one.style.left = `${Math.max(width / 2 + 18, Math.min(innerWidth - width / 2 - 28, line.x))}px`; one.style.top = `${Math.max(height / 2 + 82, Math.min(innerHeight - height - 74, line.y - height * 0.7))}px`; }, [line, locale]);
  return <p role="status" ref={box} className="fo-voice">{line && <span key={line.word} data-robot={line.egg === 'dinner' || undefined}>{FALLOUT_WORDS[locale][line.word]}</span>}</p>;
};
