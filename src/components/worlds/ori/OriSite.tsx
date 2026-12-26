import type { FC } from 'react';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { EGGS } from '../../../lib/stage/ori/acts';
import { ORI_WORLD } from '../../../lib/stage/ori/world';
import '../../../styles/world-ori.css';
import '../../../styles/world-ori-sections.css';
import '../../../styles/world-ori-wide.css';
import '../../../styles/world-ori-pages.css';
import '../../../styles/world-ori-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { OriAbout } from './OriAbout';
import { OriAnalysis } from './OriAnalysis';
import { OriSpot, OriVoice } from './OriBits';
import { OriContact } from './OriContact';
import { OriCover } from './OriCover';
import { OriEnding } from './OriEnding';
import { OriHeader } from './OriHeader';
import { BRANCH_CUT, OriTurns } from './OriTurns';
import { OriWorks } from './OriWorks';

/**
 * 奥日の世界。「小さな光が、深い森を抜けていく」話なので、章は、森の中の別々の場所にある。
 * スクロールすると、光のうさぎが、走り、跳び、滑り、もぐり、昇って、次の場所へ連れていく。文章も、森と一緒に動く
 */
const OriSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="ori" spec={ORI_WORLD} still={0} cut={BRANCH_CUT} header={<><OriTurns page={nav.page} /><OriHeader {...props} />{main && <><OriVoice locale={locale} />{EGGS.map(egg => <OriSpot key={egg} egg={egg} label={ORI_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <OriCover locale={locale} />
      <OriAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <OriWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <OriAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <OriContact locale={locale} />
      <OriEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default OriSite;
