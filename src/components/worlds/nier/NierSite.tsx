import type { FC } from 'react';
import { NIER_WORLD } from '../../../lib/stage/nier/world';
import '../../../styles/world-nier.css';
import '../../../styles/world-nier-sections.css';
import '../../../styles/world-nier-pages.css';
import '../../../styles/world-nier-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { NierAbout } from './NierAbout';
import { NierAnalysis } from './NierAnalysis';
import { NierContact } from './NierContact';
import { NierCover } from './NierCover';
import { NierEnding } from './NierEnding';
import { NierHeader } from './NierHeader';
import { NierLast } from './NierLast';
import { NierTurns, SWARM_CUT } from './NierTurns';
import { NierWorks } from './NierWorks';

/**
 * NieR:Automata の世界。見えているものは、画面も文字も、ぜんぶ機械の中の部品、というつくり。
 * うしろの街は、立方体で複製されたもので、文章の来る所だけ、押されて平らになる。平らになった街路の網目が、界面の地紋になる
 */
const NierSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="nier" spec={NIER_WORLD} still={0} cut={SWARM_CUT} header={<><NierHeader {...props} /><NierTurns page={nav.page} /><NierLast locale={locale} /></>}>
      <NierCover locale={locale} scroll={scroll} />
      <NierAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <NierWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <NierAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <NierContact locale={locale} />
      <NierEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default NierSite;
