import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：小さな船のそばに、見つけたロボットたちが並んで手を振る。5 体ともそろうと、船ごと飛び立つ。お礼の言葉は、器に印刷してある */
export const AstroEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="as-ending">
    <i className="as-ball" data-seat aria-hidden="true" />
    <div className="as-thanks"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="astro" locale={locale} />
  </section>
);
