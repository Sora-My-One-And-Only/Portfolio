import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Scar } from './KratosEggs';
import { Relief } from './Relief';

/** お礼：いちばん高い山の頂。父と子が灰を風に返し、夜明けの光が、壁の全部の彫り物を照らす */
export const KratosEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="kr-section kr-ending">
    <Relief piece="summit" className="kr-summit" lit />
    <Relief piece="tail" className="kr-tail" over />
    <div data-soot="0.5"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <div className="kr-colophon" data-soot="0.6"><WorldColophon world="kratos" locale={locale} /></div>
    <Scar at="end" locale={locale} />
  </section>
);
