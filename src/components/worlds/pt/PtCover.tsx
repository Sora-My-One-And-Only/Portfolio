import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PT_WORDS } from '../../../content/world-words/pt';
import { modest } from '../../../lib/ident/device.js';
import { WorldMark } from '../WorldMark';
import { Lap, Parted } from './PtBits';

/** 表紙：廊下の突き当たりに、標志と同じ、うさぎの形の戸。標志は、その戸に、ぴったり重ねて置く。標志の持っている壁と床は、廊下のものと重なって見えるので、戸と文字だけを残す（平らな標志は、床の光までが絵なので、切らない） */
export const PtCover: FC<{ locale: Locale }> = ({ locale }) => (
  <Lap id="top" over={<div className="hw-greet"><p className="hw-tagline"><Parted parts={PT_WORDS[locale].tagline} locale={locale} /></p><p className="hw-job">{EDITORIAL_COPY[locale].titleMain}</p></div>}>
    <h1 className="sr-only">Sora Studio</h1><WorldMark world="pt" className={`hw-mark${modest() ? '' : ' hw-mark-cut'}`} />
  </Lap>
);
