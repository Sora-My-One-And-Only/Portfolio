import type { FC } from 'react';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import type { Egg } from '../../../lib/siege/link';
import { SIEGE_WORLD } from '../../../lib/stage/siege/world';
import '../../../styles/world-siege.css';
import '../../../styles/world-siege-sections.css';
import '../../../styles/world-siege-wide.css';
import '../../../styles/world-siege-pages.css';
import '../../../styles/world-siege-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { SiegeAbout } from './SiegeAbout';
import { SiegeAnalysis } from './SiegeAnalysis';
import { SiegeSpot, SiegeVoice } from './SiegeBits';
import { SiegeContact } from './SiegeContact';
import { SiegeCover } from './SiegeCover';
import { SiegeEnding } from './SiegeEnding';
import { SiegeHeader } from './SiegeHeader';
import { BOARD_CUT, SiegeTurns } from './SiegeTurns';
import { SiegeWorks } from './SiegeWorks';

const EGGS: Egg[] = ['plank', 'drone', 'plush', 'camera', 'rope', 'knock'];
/**
 * レインボーシックス シージの世界。「壁が、道になる」話なので、ページは 1 軒の家で、章と章の間には、かならず壁がある。
 * スクロールすると、壁を破って、まっすぐ奥へ進む。明るいのは、自分で開けた穴のまわりだけ
 */
const SiegeSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="siege" spec={SIEGE_WORLD} still={1} cut={BOARD_CUT} header={<><SiegeTurns page={nav.page} /><SiegeHeader {...props} />{main && <><SiegeVoice locale={locale} />{EGGS.map(egg => <SiegeSpot key={egg} egg={egg} label={SIEGE_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <SiegeCover locale={locale} />
      <SiegeAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <SiegeWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <SiegeAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <SiegeContact locale={locale} />
      <SiegeEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default SiegeSite;
