import type { FC } from 'react';
import { RING_LAND } from '../../../lib/scene/ring-land';
import '../../../styles/world-ring.css';
import '../../../styles/world-ring-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { RingAbout } from './RingAbout';
import { RingAnalysis } from './RingAnalysis';
import { RingContact } from './RingContact';
import { RingCover } from './RingCover';
import { RingEnding } from './RingEnding';
import { RingMessage } from './RingMessage';
import { RING_CUT, RingMist } from './RingMist';
import { RingWorks } from './RingWorks';

/**
 * ELDEN RING の世界。どこへ行っても、金色の大樹の光が届く。
 * 崖から大樹を望み、祝福で休んで素性を見て、地図を広げ、強敵の間の入口に立ち、石畳のサインで呼びだして、大樹の足もとに着く。
 */
const RingSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <WorldShell {...props} id="ring" spec={RING_LAND} still={1.3} flows cut={RING_CUT} header={<><WorldHeader {...props} className="rg-header" glyph={() => null} /><RingMist page={nav.page} />{nav.page.kind === 'main' && <RingMessage locale={locale} />}</>}>
      <RingCover locale={locale} />
      <RingAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <RingWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <RingAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <RingContact locale={locale} />
      <RingEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default RingSite;
