import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { useTold } from '../useTold';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { GuitarStrings } from './GuitarStrings';
import { Giraffe } from './LastEggs';

/** お礼：表紙と同じ通りの夕暮れに、椅子とギターが置いてある。画面を横切る 6 本の弦は、なでると鳴る */
export const LastEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="lt-ending" data-guest={useTold('giraffe') || undefined}>
    <Giraffe locale={locale} />
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <GuitarStrings locale={locale} />
    <WorldColophon world="last" locale={locale} />
  </section>
);
