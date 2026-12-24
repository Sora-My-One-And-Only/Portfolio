import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';

/** 表紙：草木に覆われた試験室の、奥の壁に映る標志。壁の穴の向こうに、次の部屋が見えている */
export const PortalCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="pt-room-section pt-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <div className="pt-stage">
      <div className="pt-cover-mark" data-sheet="mark"><WorldMark world="portal" day /></div>
      <p className="pt-cover-role">{EDITORIAL_COPY[locale].titleMain}</p>
    </div>
  </section>
);
