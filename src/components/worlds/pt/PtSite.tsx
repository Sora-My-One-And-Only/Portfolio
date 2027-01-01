import type { FC } from 'react';
import { PT_WORDS } from '../../../content/world-words/pt';
import type { Egg } from '../../../lib/pt/link';
import { PT_HALL } from '../../../lib/stage/pt/world';
import '../../../styles/world-pt.css';
import '../../../styles/world-pt-sections.css';
import '../../../styles/world-pt-wide.css';
import '../../../styles/world-pt-phone.css';
import '../../../styles/world-pt-pages.css';
import '../../../styles/world-pt-still.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { PtAbout } from './PtAbout';
import { PtAnalysis } from './PtAnalysis';
import { PtSpot, PtVoice } from './PtBits';
import { PtContact } from './PtContact';
import { PtCover } from './PtCover';
import { PtEnding } from './PtEnding';
import { PtHeader } from './PtHeader';
import { GATE_CUT, PtTurns } from './PtTurns';
import { PtWorks } from './PtWorks';

const EGGS: Egg[] = ['lamp', 'photo', 'bag', 'clock', 'gap', 'dark', 'phone', 'door'];
/**
 * P.T. の世界。ドアを開けても、また同じ廊下に出る。変わっているのは、見ていなかったところだけ、という話。
 * ページは、L 字の廊下 1 本でできていて、送ると、その廊下を歩いていく。突き当たりのうさぎの戸をくぐるたびに、次の章の、同じ廊下に出る
 */
const PtSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main'; useFocusedChapter();
  return (
    <WorldShell {...props} id="pt" spec={PT_HALL} still={0} cut={GATE_CUT} header={<><PtTurns page={nav.page} /><PtHeader {...props} />{main && <><PtVoice locale={locale} />{EGGS.map(egg => <PtSpot key={egg} egg={egg} label={PT_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <PtCover locale={locale} />
      <PtAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <PtWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <PtAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <PtContact locale={locale} />
      <PtEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default PtSite;
