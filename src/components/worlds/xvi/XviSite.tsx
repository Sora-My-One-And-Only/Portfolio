import type { FC } from 'react';
import { XVI_WORLD } from '../../../lib/stage/xvi/world';
import type { Page } from '../../../lib/navigation';
import '../../../styles/world-xvi.css';
import '../../../styles/world-xvi-sections.css';
import '../../../styles/world-xvi-pages.css';
import '../../../styles/world-xvi-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { XviAbout } from './XviAbout';
import { XviAnalysis } from './XviAnalysis';
import { XviContact } from './XviContact';
import { XviCover } from './XviCover';
import { XviEnding } from './XviEnding';
import { XviHeader } from './XviHeader';
import { XviLine } from './XviLine';
import { SHATTER_CUT, XviTurns } from './XviTurns';
import { XviWorks } from './XviWorks';

/** 専用ページを開いている間、うしろに見せる場所（章の番号） */
const ASIDE: Partial<Record<Page['kind'], number>> = { 'profile-detail': 1, 'interest-detail': 1, 'works-list': 0, 'spec-detail': 0, 'analysis-detail': 4, 'idea-book': 4 };

/**
 * FINAL FANTASY XVI の世界。人に力を与え、人を食べつくす結晶を、1 つずつ砕いていく話なので、
 * ページの真ん中に、窓より高い結晶を 1 つだけ置いた：読み進むほど火が走って割れ、最後には、なくなって、朝が来る
 */
const XviSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="xvi" spec={XVI_WORLD} still={ASIDE[nav.page.kind] ?? 4} cut={SHATTER_CUT} header={<><XviTurns page={nav.page} /><XviHeader {...props} /><XviLine locale={locale} /></>}>
      <XviCover locale={locale} />
      <XviAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <XviWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <XviAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <XviContact locale={locale} />
      <XviEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default XviSite;
