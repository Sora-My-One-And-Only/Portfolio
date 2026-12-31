import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Cell, Leaf } from './HifiBits';

/** お礼：返し。夜の舞台に、バンドの全員。客席のロボットたちが、拍に合わせて、光る棒を振る */
export const HifiEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Leaf id="ending">
    <Cell name="gig" quad="0,0 1,0.008 0.996,1 0.003,0.992" />
    <i className="hf-band-seat" data-place="stage" aria-hidden="true" /><i className="hf-stalls" data-place="stalls" aria-hidden="true" />
    <div className="hf-thanks" data-land={1}><ThanksTitle locale={locale} /></div>
    <div className="hf-bye" data-land={3}><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div>
    <WorldColophon world="hifi" locale={locale} />
  </Leaf>
);
