import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { GuitarStrings } from './GuitarStrings';

/** お礼：表紙と同じ通りの夕暮れに、椅子とギターが置いてある。画面を横切る 6 本の弦は、なでると鳴る */
export const LastEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="lt-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <GuitarStrings locale={locale} />
    <WorldColophon world="last" locale={locale} />
  </section>
);
