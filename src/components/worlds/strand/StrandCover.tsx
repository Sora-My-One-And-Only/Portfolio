import type { CSSProperties, FC } from 'react';
import { Radar } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WORLD_COPY } from '../../../content/worlds';
import { STRAND_WORDS } from '../../../content/world-words/strand';
import { SCAN_SECONDS } from '../../../lib/scene/strand-scan';
import { Egg } from '../Egg';
import { WorldMark } from '../WorldMark';

/** 表紙：谷の入口。ボタンを押すと、走査の波がもう一度、地面を走る。印が消えきるまで（resting）は押せず、ボタンの中が、左から満ちていく */
export const StrandCover: FC<{ locale: Locale; resting: boolean; onScan: () => void }> = ({ locale, resting, onScan }) => {
  const c = EDITORIAL_COPY[locale];
  return (
    <section id="top" className="st-cover">
      <div className="st-cover-mark st-fog">
        <h1 className="sr-only">Sora Studio</h1>
        <WorldMark world="strand" day className="w-full" />
      </div>
      <div className="st-cover-foot">
        <p className="st-cover-role">{c.titleMain}</p>
        <button type="button" className="st-scan" aria-disabled={resting} onClick={() => { if (!resting) onScan(); }} style={{ '--rest': `${SCAN_SECONDS}s` } as CSSProperties}>
          <Radar className="h-4 w-4" strokeWidth={1.5} /><span>{WORLD_COPY[locale].scan}</span>
        </button>
      </div>
      <Egg name="sign" label={STRAND_WORDS[locale].sign} room={0} size={150} />
    </section>
  );
};
