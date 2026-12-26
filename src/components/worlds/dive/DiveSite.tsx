import type { FC } from 'react';
import { DIVE_WORLD } from '../../../lib/stage/dive/world';
import '../../../styles/world-dive.css';
import '../../../styles/world-dive-sections.css';
import '../../../styles/world-dive-pages.css';
import '../../../styles/world-dive-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { DiveAbout } from './DiveAbout';
import { DiveAnalysis } from './DiveAnalysis';
import { DiveContact } from './DiveContact';
import { DiveCover } from './DiveCover';
import { DiveEnding } from './DiveEnding';
import { DiveHeader } from './DiveHeader';
import { DiveLine } from './DiveLine';
import { DiveTurns, HATCH_CUT } from './DiveTurns';
import { DiveWorks } from './DiveWorks';

/**
 * HELLDIVERS 2 の世界。だれも生きて帰らない戦争を、とびきりの笑顔で売りこむ話なので、
 * ページは、上から下へ 6 枚貼った、募集の海報にした。降下ポッドだけは、海報をまたいで右側を落ちつづけ、作品の章で、地面に刺さって開く
 */
const DiveSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="dive" spec={DIVE_WORLD} still={3} cut={HATCH_CUT} header={<><DiveTurns page={nav.page} /><DiveHeader {...props} /><DiveLine locale={locale} /></>}>
      <DiveCover locale={locale} />
      <DiveAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <DiveWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <DiveAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <DiveContact locale={locale} />
      <DiveEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default DiveSite;
