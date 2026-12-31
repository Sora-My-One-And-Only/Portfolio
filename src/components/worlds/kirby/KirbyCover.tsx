import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import { WorldMark } from '../WorldMark';
import { Side } from './KirbyBits';

/** 表紙：正午の通り。草に埋もれた小さな車を、もちが、ひと口でほおばる */
export const KirbyCover: FC<{ locale: Locale }> = ({ locale }) => (
  <Side id="top">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="kirby" className="kb-mark" />
    <div className="kb-slogan"><p className="kb-tagline">{KIRBY_WORDS[locale].tagline}</p><p className="kb-job">{EDITORIAL_COPY[locale].titleMain}</p></div>
  </Side>
);
