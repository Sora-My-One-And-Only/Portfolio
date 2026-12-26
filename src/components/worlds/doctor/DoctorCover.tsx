import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { WorldMark } from '../WorldMark';
import { Band } from './DoctorBits';

/** 表紙：夜の病院の前。ベッドのうさぎから、心電線が右へ伸び、七つめの拍で、袖を着た長い耳が、ぼたんを押す */
export const DoctorCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="hb-chapter hb-top">
    <div className="hb-stage"><Band />
      <div className="hb-in"><div className="hb-win">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="hb-name"><WorldMark world="doctor" className="hb-mark" /><p className="hb-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="hb-tagline">{DOCTOR_WORDS[locale].tagline}</p></div>
      </div></div>
    </div>
  </section>
);
