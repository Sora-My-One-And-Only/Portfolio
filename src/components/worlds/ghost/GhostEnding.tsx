import { useState, type FC } from 'react';
import { GHOST_WORDS } from '../../../content/world-words/ghost';
import { ginkgo, LEAF_GOLDS } from '../../../lib/ghost/ginkgo';
import { INK } from '../../../lib/ghost/ink';
import { wind } from '../../../lib/ghost/wind';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { GhostInk } from './GhostInk';

const DYES = [INK, ...LEAF_GOLDS];

/** お礼：墨の幹に、金の葉が開き、風に乗って、葉がぜんぶ放たれる。木を押すと、もう一度、風が吹く */
export const GhostEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => {
  const [shaken, setShaken] = useState(0);
  return (
    <section id="ending" className="gh-ending">
      <button type="button" className="gh-tree" key={shaken ? 'again' : 'first'} data-shaken={shaken % 2 ? 'a' : shaken ? 'b' : undefined} aria-label={GHOST_WORDS[locale].shake} onClick={() => { setShaken(n => n + 1); wind.gust(3.2); }}>
        <GhostInk ms={2600} dyes={DYES} draw={ginkgo} />
      </button>
      <div className="gh-thanks">
        <ThanksTitle locale={locale} />
        <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
      </div>
      <WorldColophon world="ghost" locale={locale} />
    </section>
  );
};
