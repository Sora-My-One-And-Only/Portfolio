import type { FC } from 'react';
import { PORTAL_CHAMBERS } from '../../../lib/stage/portal/world';
import '../../../styles/world-portal.css';
import '../../../styles/world-portal-sections.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { PortalAbout } from './PortalAbout';
import { PortalAnalysis } from './PortalAnalysis';
import { PortalContact } from './PortalContact';
import { PortalCover } from './PortalCover';
import { PortalEnding } from './PortalEnding';
import { PortalNav } from './PortalNav';
import { PortalWorks } from './PortalWorks';

/**
 * Portal 2 の世界。章の 1 つずつが試験室で、読み進めると、壁の穴をくぐって、ほんとうに次の部屋へ抜ける（lib/stage/gate.ts）。
 * 広い画面では、文字も作品も、部屋の中のパネルや端末に貼ってあり、カメラと一緒に動く。縦に長い画面では、ふつうに流れる。
 */
const PortalSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="portal" spec={PORTAL_CHAMBERS} still={2} flows header={<PortalNav {...props} />}>
      <PortalCover locale={locale} />
      <PortalAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <PortalWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <PortalAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <PortalContact locale={locale} />
      <PortalEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default PortalSite;
