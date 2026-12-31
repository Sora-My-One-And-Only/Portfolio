import type { FC } from 'react';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Letters, Side } from './KirbyBits';

/** お礼：日の暮れた通りの端の、街灯。もちが灯りを含むと、内がわから透けて、まわりの草まで明るくなる。起こされた小さなもちも、その下に集まっている */
export const KirbyEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Side id="ending">
    <div className="kb-page">
      <h2 className="kb-title" aria-label={thanksWords(locale).join('')}><Letters words={thanksWords(locale).flatMap(part => part.split(' '))} /></h2>
      <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    </div>
    <WorldColophon world="kirby" locale={locale} />
  </Side>
);
