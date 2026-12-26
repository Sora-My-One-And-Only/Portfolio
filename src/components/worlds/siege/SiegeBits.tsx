import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/siege/link';
import { Spot } from '../Spot';

/** 題名：斜めの切り口で、上と下の 2 つに割れている。章に着くと、両側から来て、かみ合う */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="sg-title"><span data-text={children}>{children}</span></h2>;
/** 装備の小物。絵は、場面のほうが、模型から起こして貼る（lib/stage/siege/props） */
export const Prop: FC<{ of: string; className?: string }> = ({ of, className }) => <canvas data-prop={of} width={2} height={2} className={className} aria-hidden="true" />;
/** 縦に長い画面で、場面が見えている帯。この真ん中に、見せたいものが来る（lib/stage/bands） */
export const Band: FC = () => <i className="sg-band" data-band aria-hidden="true" />;
export const SiegeSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="sg-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に、斜めの札で出る */
export const SiegeVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect();
    one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 28, line.x))}px`; one.style.top = `${Math.max(98, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="sg-voice">{line && <span key={line.word}><b>{SIEGE_WORDS[locale][line.word]}</b></span>}</p>;
};
