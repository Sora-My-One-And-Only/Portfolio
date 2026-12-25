import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { SkySheet } from './SkyVoyage';

/** お礼：雲の海に沈む夕日へ、騎空艇が帰っていく（船は背景に描く） */
export const SkyEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <SkySheet id="ending" className="sk-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="sky" locale={locale} />
  </SkySheet>
);
