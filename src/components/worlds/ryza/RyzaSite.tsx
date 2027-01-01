import type { FC } from 'react';
import { CurrentSection } from '../../../hooks/useActiveSection';
import { RYZA_WORLD } from '../../../lib/stage/ryza/world';
import '../../../styles/world-ryza.css';
import '../../../styles/world-ryza-sections.css';
import '../../../styles/world-ryza-book.css';
import '../../../styles/world-ryza-pages.css';
import '../../../styles/world-ryza-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { RyzaAbout } from './RyzaAbout';
import { RyzaAnalysis } from './RyzaAnalysis';
import { RyzaContact } from './RyzaContact';
import { RyzaCover } from './RyzaCover';
import { RyzaEnding } from './RyzaEnding';
import { RyzaHeader } from './RyzaHeader';
import { RyzaLeaves } from './RyzaLeaves';
import { RyzaLine } from './RyzaLine';
import { RyzaTurns, WHIRL_CUT } from './RyzaTurns';
import { RyzaWorks } from './RyzaWorks';

/** 葉の影が落ちる章（明るい、読む面だけ） */
const SHADY = ['about', 'analysis'];
/**
 * ライザのアトリエの世界。「平常のものを、同じ釜で混ぜると、見たことのないものになる」話なので、どの章も、混ぜる・つなぐ・塗るでできている。
 * 絵は、標志と同じ水粉画：3 段の色と、乾いた筆のかすれと、藍色の線。data-view の付いた部品の場所に描かれる
 */
const RyzaSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="ryza" spec={RYZA_WORLD} still={2} cut={WHIRL_CUT} header={<>
      <RyzaTurns page={nav.page} /><RyzaHeader {...props} />
      <CurrentSection scroll={scroll}>{active => <RyzaLeaves on={main && SHADY.includes(active)} />}</CurrentSection>
      <RyzaLine locale={locale} />
    </>}>
      <RyzaCover locale={locale} />
      <RyzaAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <RyzaWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <RyzaAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <RyzaContact locale={locale} />
      <RyzaEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default RyzaSite;
