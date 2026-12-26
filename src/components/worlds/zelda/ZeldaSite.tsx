import type { FC } from 'react';
import { ZELDA_WORLD } from '../../../lib/stage/zelda/world';
import type { Page } from '../../../lib/navigation';
import '../../../styles/world-zelda.css';
import '../../../styles/world-zelda-sections.css';
import '../../../styles/world-zelda-pages.css';
import '../../../styles/world-zelda-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ZeldaAbout } from './ZeldaAbout';
import { ZeldaAnalysis } from './ZeldaAnalysis';
import { ZeldaContact } from './ZeldaContact';
import { ZeldaCover } from './ZeldaCover';
import { ZeldaEnding } from './ZeldaEnding';
import { ZeldaHeader } from './ZeldaHeader';
import { ZeldaLine } from './ZeldaLine';
import { DOOR_CUT, ZeldaTurns } from './ZeldaTurns';
import { ZeldaWorks } from './ZeldaWorks';

/** 専用ページを開いている間、うしろに見せる場所（章の番号） */
const ASIDE: Partial<Record<Page['kind'], number>> = { 'profile-detail': 1, 'interest-detail': 1, 'works-list': 2, 'spec-detail': 2, 'analysis-detail': 3, 'idea-book': 3 };

/**
 * ゼルダの世界。遠くに何かが見えて、そこへ行く、という遊びを、そのまま目次にした：
 * 表紙の崖から見える 4 つの場所が、4 つの章。スクロールすると、うさぎが耳を広げて、そこまで飛んでいく
 */
const ZeldaSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="zelda" spec={ZELDA_WORLD} still={ASIDE[nav.page.kind] ?? 3} cut={DOOR_CUT} header={<><ZeldaTurns page={nav.page} /><ZeldaHeader {...props} /><ZeldaLine locale={locale} /></>}>
      <ZeldaCover locale={locale} scroll={scroll} />
      <ZeldaAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <ZeldaWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <ZeldaAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <ZeldaContact locale={locale} />
      <ZeldaEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default ZeldaSite;
