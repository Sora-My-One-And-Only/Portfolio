import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { WorldMark } from '../WorldMark';
import { Band } from './MgsBits';

/** 表紙：日の沈んだ谷。崖のふちに、だれのものか分からない箱が 1 つ。探照灯が来ると、耳が引っこむ */
export const MgsCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="mg-chapter mg-top">
    <div className="mg-stage"><Band />
      <div className="mg-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="mg-name"><WorldMark world="mgs" className="mg-mark" /><p className="mg-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="mg-tagline">{MGS_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
