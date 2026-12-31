import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { WorldMark } from '../WorldMark';
import { Cell, Leaf, Sfx } from './HifiBits';

/** 表紙：1 枚の大きな絵。青い街の前へ、うさぎが飛び出してくる。下の 3 つの小さな格子が、1、2、3 と数えて、4 で、大きく鳴る */
export const HifiCover: FC<{ locale: Locale }> = ({ locale }) => (
  <Leaf id="top">
    <h1 className="sr-only">Sora Studio</h1>
    <Cell name="city" quad="0,0 1,0.012 0.995,1 0.004,0.988" />
    <i className="hf-hero" data-place="hero" aria-hidden="true" /><i className="hf-mob" data-place="mob" aria-hidden="true" />
    <WorldMark world="hifi" className="hf-mark" />
    <div className="hf-count" aria-hidden="true"><Cell name="foot" land={2} quad="0,0 1,0.03 0.86,1 0,0.97" /><Cell name="pick" land={3} quad="0.14,0 1,0.02 0.86,1 0,0.98" /><Cell name="heads" land={4} quad="0.14,0.02 1,0 1,0.98 0,1" /></div>
    <Sfx className="hf-jaan" land={4}>{HIFI_WORDS[locale].cover}</Sfx>
    <p className="hf-cap hf-job" data-land={1}>{EDITORIAL_COPY[locale].titleMain}</p>
    <p className="hf-say hf-tagline" data-land={3}>{HIFI_WORDS[locale].tagline}</p>
  </Leaf>
);
