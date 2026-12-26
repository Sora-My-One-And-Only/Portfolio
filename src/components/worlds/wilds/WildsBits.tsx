import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/wilds/link';
import { Spot } from '../Spot';

/** 題名：下に、標志と同じ、金の線と、水の輪が広がる */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="mw-title">{children}</h2>;
/** 釘・封蝋・骨の札・革ひも。絵は、場面のほうが、模型から起こして貼る（lib/stage/wilds/props） */
export const Prop: FC<{ of: string; className?: string }> = ({ of, className }) => <canvas data-prop={of} width={2} height={2} className={className} aria-hidden="true" />;
/** 縦に長い画面で、場面が見えている帯。この真ん中に、見せたいものが来る（lib/stage/bands） */
export const Band: FC = () => <i className="mw-band" data-band aria-hidden="true" />;
export const WildsSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="mw-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に、切れ端の紙で出る */
export const WildsVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect();
    one.style.left = `${Math.max(width / 2 + 12, Math.min(innerWidth - width / 2 - 24, line.x))}px`; one.style.top = `${Math.max(98, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="mw-voice">{line && <span key={line.word}>{WILDS_WORDS[locale][line.word]}</span>}</p>;
};
