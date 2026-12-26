import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/rdr2/link';
import type { Sketch } from '../../../lib/stage/rdr2/sketch';
import { Spot } from '../Spot';

/** 場面を刷る所。中身は、うしろの画布（lib/stage/rdr2/world）が描く */
export const Pane: FC<{ of: string }> = ({ of }) => <i className="rd-pane" data-view={of} aria-hidden="true" />;
/** 題名：手で彫った木活字。左から順に刷られて出る */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="rd-title"><span>{children}</span></h2>;
/** 日記の、鉛筆画。絵は、場面のほうが、模型から起こして貼る */
export const Drawing: FC<{ of: Sketch }> = ({ of }) => <canvas data-sketch={of} width={660} height={540} aria-hidden="true" />;
/** 木を彫った字の、ふちの欠け（章の題名と、それより小さい表紙の職種の 2 通り） */
const CUTS = [['rd-cut', 5], ['rd-cut-2', 3]] as const;
export const Chisel: FC = () => (
  <svg width="0" height="0" aria-hidden="true" className="rd-chisel">{CUTS.map(([id, deep]) => <filter key={id} id={id} x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale={deep} xChannelSelector="R" yChannelSelector="G" /></filter>)}</svg>
);
export const Rdr2Spot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="rd-spot" touch={touch} />;
/** 場面の中の声。話すものの頭の上に、黒い紙片で出る */
export const Rdr2Voice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    const { width, height } = one.getBoundingClientRect();
    one.style.left = `${Math.max(width / 2 + 12, Math.min(innerWidth - width / 2 - 24, line.x))}px`; one.style.top = `${Math.max(104, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="rd-voice">{line && <span key={line.word}>{RDR2_WORDS[locale][line.word]}</span>}</p>;
};
