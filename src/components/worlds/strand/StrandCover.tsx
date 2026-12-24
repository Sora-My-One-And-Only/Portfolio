import type { FC } from 'react';
import { Radar } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WORLD_COPY } from '../../../content/worlds';
import { WorldMark } from '../WorldMark';

/** 表紙：谷の入口。ボタンを押すと、走査の波がもう一度、地面を走る */
export const StrandCover: FC<{ locale: Locale; onScan: () => void }> = ({ locale, onScan }) => {
  const c = EDITORIAL_COPY[locale];
  return (
    <section id="top" className="st-cover">
      <div className="st-cover-mark">
        <h1 className="sr-only">Sora Studio</h1>
        <WorldMark world="strand" day className="w-full" />
      </div>
      <div className="st-cover-foot">
        <p className="st-cover-role">{c.titleMain}</p>
        <button type="button" className="st-scan" onClick={onScan}>
          <Radar className="h-4 w-4" strokeWidth={1.5} />{WORLD_COPY[locale].scan}
        </button>
      </div>
    </section>
  );
};
