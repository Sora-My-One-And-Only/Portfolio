import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：表紙と同じ崖。結晶はもうなく、海の向こうから日が昇る */
export const XviEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="xv-ending">
    <div className="xv-thanks"><ThanksTitle locale={locale} /><i className="xv-fuse" aria-hidden="true" /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="xvi" locale={locale} />
  </section>
);
