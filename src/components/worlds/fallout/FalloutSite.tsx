import type { FC } from 'react';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import type { Egg } from '../../../lib/fallout/link';
import { FALLOUT_WORLD } from '../../../lib/stage/fallout/world';
import '../../../styles/world-fallout.css';
import '../../../styles/world-fallout-sections.css';
import '../../../styles/world-fallout-wide.css';
import '../../../styles/world-fallout-pages.css';
import '../../../styles/world-fallout-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { FalloutAbout } from './FalloutAbout';
import { FalloutAnalysis } from './FalloutAnalysis';
import { FalloutSpot, FalloutVoice } from './FalloutBits';
import { FalloutContact } from './FalloutContact';
import { FalloutCover } from './FalloutCover';
import { FalloutEnding } from './FalloutEnding';
import { FalloutHeader } from './FalloutHeader';
import { FalloutTurns, TUNE_CUT } from './FalloutTurns';
import { FalloutWorks } from './FalloutWorks';

const EGGS: Egg[] = ['car', 'dinner', 'plush', 'till', 'mail', 'dog'];
/**
 * 辐射4 の世界。「広告が約束した明日は来なかった。だから、拾ったもので、自分で建てた」話なので、ページは、1 枚の大きな広告板でできている。
 * 章が替わるたびに、新しい広告が上から貼られ、破れて、その向こうに、同じ場所の、二百年後が見える。最後の 1 枚がはがれ落ちると、もう広告はない
 */
const FalloutSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="fallout" spec={FALLOUT_WORLD} still={0} cut={TUNE_CUT} header={<><FalloutTurns page={nav.page} locale={locale} /><FalloutHeader {...props} />{main && <><FalloutVoice locale={locale} />{EGGS.map(egg => <FalloutSpot key={egg} egg={egg} label={FALLOUT_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <FalloutCover locale={locale} />
      <FalloutAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <FalloutWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <FalloutAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <FalloutContact locale={locale} />
      <FalloutEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default FalloutSite;
