import type { FC } from 'react';
import { GHOST_LAND } from '../../../lib/scene/ghost-land';
import '../../../styles/world-ghost.css';
import '../../../styles/world-ghost-eggs.css';
import '../../../styles/world-ghost-emaki.css';
import '../../../styles/world-ghost-pages.css';
import '../../../styles/world-ghost-screen.css';
import '../../../styles/world-ghost-sections.css';
import '../../../styles/world-ghost-phone.css';
import type { WorldSiteProps } from '../sites';
import { WorldShell } from '../WorldShell';
import { GhostAbout } from './GhostAbout';
import { GhostAnalysis } from './GhostAnalysis';
import { GhostArticlePage } from './GhostArticlePage';
import { GhostBird } from './GhostBird';
import { GhostContact } from './GhostContact';
import { GhostCover } from './GhostCover';
import { GhostEnding } from './GhostEnding';
import { GhostHeader } from './GhostHeader';
import { GhostTracks } from './GhostTracks';
import { CHAPTERS_CUT, GhostTurns, PAPER_CUT } from './GhostTurns';
import { GhostWorkPage } from './GhostWorkPage';
import { GhostWorks } from './GhostWorks';

const VIEWS = { Work: GhostWorkPage, Article: GhostArticlePage };

/**
 * GHOST OF YŌTEI の世界。何もない紙に、1 本の筆で書いていく。風が、草と葉と紙を動かし、次の道を教える。
 * 章の一覧は右端に立てた巻物、プロフィールは掛け軸、作品は六曲一双の屏風、記事は絵巻、連絡先は折った手紙、お礼は銀杏の木。
 */
const GhostSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  return (
    <WorldShell {...props} id="ghost" spec={GHOST_LAND} still={1.5} views={VIEWS} cut={main ? CHAPTERS_CUT : PAPER_CUT}
      header={<><GhostHeader {...props} /><GhostTurns page={nav.page} />{main && <><GhostTracks /><GhostBird /></>}</>}>
      <GhostCover locale={locale} />
      <GhostAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <GhostWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <GhostAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <GhostContact locale={locale} />
      <GhostEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default GhostSite;
