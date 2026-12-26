import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { WorldMark } from '../WorldMark';
import { Band } from './SiegeBits';

/** 表紙：板を打ちつけた戸口の前。すきまから、外の日が射してくる。ときどき、だれかが外を通る */
export const SiegeCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="sg-chapter sg-top">
    <div className="sg-stage"><Band />
      <div className="sg-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="sg-name">
          <WorldMark world="siege" className="sg-mark" />
          <p className="sg-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="sg-tagline">{SIEGE_WORDS[locale].tagline}</p>
        </div>
      </div>
    </div>
  </section>
);
