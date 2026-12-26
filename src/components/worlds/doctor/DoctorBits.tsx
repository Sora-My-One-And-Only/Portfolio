import { useLayoutEffect, useRef, useSyncExternalStore, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { brush } from '../../../lib/doctor/brush';
import { said, touch, watchLine, type DoctorEgg, type Line } from '../../../lib/doctor/link';
import { Spot } from '../Spot';

/** 赤い筆で書きなぐった題名（字を描くのは lib/doctor/brush）。中の、[data-word] か [data-ink] の語ごとに描く */
export const Inked: FC<{ children: ReactNode; text: string }> = ({ children, text }) => { const box = useRef<HTMLDivElement>(null); useLayoutEffect(() => brush(box.current!), [text]); return <div className="hb-title" ref={box}>{children}</div>; };
export const Title: FC<{ children: string }> = ({ children }) => <Inked text={children}><h2><span data-ink={children}>{children}</span></h2></Inked>;
/** 縦に長い画面で、場面が見えている帯（lib/stage/doctor/world が読む） */
export const Band: FC = () => <i className="hb-band" data-band aria-hidden="true" />;
export const DoctorSpot: FC<{ egg: DoctorEgg; label: string }> = props => <Spot {...props} className="hb-spot" touch={touch} />;
/** 場面の中の声。うさぎの頭の上に、白い吹き出しで出る */
export const DoctorVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect(), x = Math.max(width / 2 + 14, Math.min(innerWidth - width / 2 - 28, line.x));
    one.style.left = `${x}px`; one.style.top = `${Math.max(104, Math.min(innerHeight - height - 74, line.y - height * 0.5 - 14))}px`; one.style.setProperty('--tail', `${Math.max(18, Math.min(width - 18, line.x - x + width / 2))}px`);
  }, [line, locale]);
  return <p role="status" ref={box} className="hb-voice" data-word={line?.word}>{line && <span key={line.word}>{DOCTOR_WORDS[locale][line.word]}</span>}</p>;
};
