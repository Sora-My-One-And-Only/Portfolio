import { useRef, useState, type CSSProperties, type FC, type MouseEvent } from 'react';
import { soundFX } from '../../../lib/sound';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { CutText, longest } from './CutText';
import { PersonaRabbit } from './PersonaRabbit';
import { useArrived } from './useArrived';

/** 下の縁から顔を出す、仮面のうさぎたち：[左からの割合, 大きさ, 傾き] */
const CROWD: [number, number, number][] = [[4, 1.1, -12], [19, 0.82, 7], [31, 1.24, -5], [47, 0.9, 10], [59, 1.16, -8], [74, 0.86, 6], [85, 1.2, 12]];

/** お礼：ページぜんたいが、赤い紙になる。言葉は 1 字ずつ貼ってあり、押すと裏返る。ぜんぶ裏返すと、みんなが跳び上がる */
export const PersonaEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => {
  const ref = useRef<HTMLElement>(null), here = useArrived(ref, 0.3), [party, setParty] = useState(0);
  const flip = (event: MouseEvent<HTMLButtonElement>) => {
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>('.ps-l')];
    // キーボードで押したときは、まだ裏返っていない字を、はじめから順に
    const one = (event.target as Element).closest<HTMLElement>('.ps-l') ?? (event.detail ? null : all.find(each => each.dataset.back === undefined));
    if (!one) return;
    if (one.dataset.back === undefined) one.dataset.back = ''; else delete one.dataset.back;
    soundFX.playBlip(300 + all.indexOf(one) * 30);
    if (all.some(each => each.dataset.back === undefined)) return;
    soundFX.playDone();
    setParty(n => n + 1);
    window.setTimeout(() => { for (const each of all) delete each.dataset.back; }, 1600);
  };
  const words = thanksWords(locale);
  return (
    <section id="ending" ref={ref} className="ps-sheet ps-ending">
      <i className="ps-tear" aria-hidden="true" />
      <i className="ps-ending-star" aria-hidden="true" />
      <h2 style={{ '--many': Math.max(...words.map(longest)) } as CSSProperties}><button type="button" onClick={flip} aria-label={words.join('')}>{here && words.map((word, i) => <CutText key={word} text={word} locale={locale} ransom seed={i * 13 + 5} />)}</button></h2>
      <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
      <div className="ps-crew" key={party} data-party={party > 0 || undefined} aria-hidden="true">
        {CROWD.map(([x, size, tilt], i) => <span key={x} style={{ '--x': x, '--size': size, '--tilt': `${tilt}deg`, '--n': i } as CSSProperties}><PersonaRabbit /></span>)}
      </div>
      <WorldColophon world="persona" locale={locale} />
    </section>
  );
};
