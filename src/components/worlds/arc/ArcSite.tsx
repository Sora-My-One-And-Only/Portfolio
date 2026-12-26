import type { FC } from 'react';
import { ARC_WORLD } from '../../../lib/stage/arc/world';
import '../../../styles/world-arc.css';
import '../../../styles/world-arc-sections.css';
import '../../../styles/world-arc-pages.css';
import '../../../styles/world-arc-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ArcAbout } from './ArcAbout';
import { ArcAnalysis } from './ArcAnalysis';
import { ArcContact } from './ArcContact';
import { ArcCover } from './ArcCover';
import { ArcEnding } from './ArcEnding';
import { ArcHeader } from './ArcHeader';
import { ArcLine } from './ArcLine';
import { ArcTurns, SWEEP_CUT } from './ArcTurns';
import { ArcWorks } from './ArcWorks';

/**
 * ARC Raiders の世界。「上へ行って、背負えるだけ拾って、いつ帰るかを知る」話なので、ページも、上から下りていって、最後に地下の家へ着く 1 枚の海報にした。
 * 4 本の色帯が、途切れずに走って、そのまま版面になる。うしろの場面は、data-run の付いた部品の場所を量って、帯と物を置く
 */
const ArcSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="arc" spec={ARC_WORLD} still={2} cut={SWEEP_CUT} header={<><ArcTurns page={nav.page} /><ArcHeader {...props} /><ArcLine locale={locale} /></>}>
      <ArcCover locale={locale} />
      <ArcAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <ArcWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <ArcAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <ArcContact locale={locale} />
      <ArcEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default ArcSite;
