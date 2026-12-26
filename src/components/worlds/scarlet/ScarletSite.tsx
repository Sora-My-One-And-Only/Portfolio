import type { FC } from 'react';
import { SCARLET_WORLD } from '../../../lib/stage/scarlet/world';
import '../../../styles/world-scarlet.css';
import '../../../styles/world-scarlet-sections.css';
import '../../../styles/world-scarlet-pages.css';
import '../../../styles/world-scarlet-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ScarletAbout } from './ScarletAbout';
import { ScarletAnalysis } from './ScarletAnalysis';
import { ScarletContact } from './ScarletContact';
import { ScarletCover } from './ScarletCover';
import { ScarletEnding } from './ScarletEnding';
import { ScarletHeader } from './ScarletHeader';
import { ScarletLine } from './ScarletLine';
import { ScarletTurns, SLIT_CUT } from './ScarletTurns';
import { ScarletWorks } from './ScarletWorks';

/**
 * SCARLET NEXUS の世界。「線をつなげば、自分にはない力を借りられる」話なので、上から垂れた線を、触れた所へ挿すと、そこにだけ色と力が通る。
 * 使う角度は、標志と同じ 60 度だけ。絵は、data-view の付いた部品の場所に描かれ、線は、data-socket の付いた所へ挿さる
 */
const ScarletSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="scarlet" spec={SCARLET_WORLD} still={2} cut={SLIT_CUT} header={<><ScarletTurns page={nav.page} /><ScarletHeader {...props} /><ScarletLine locale={locale} /></>}>
      <ScarletCover locale={locale} />
      <ScarletAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <ScarletWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <ScarletAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <ScarletContact locale={locale} />
      <ScarletEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default ScarletSite;
