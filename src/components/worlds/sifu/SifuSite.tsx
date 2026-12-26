import type { FC } from 'react';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import type { Egg } from '../../../lib/sifu/link';
import { SIFU_WORLD } from '../../../lib/stage/sifu/world';
import '../../../styles/world-sifu.css';
import '../../../styles/world-sifu-sections.css';
import '../../../styles/world-sifu-wide.css';
import '../../../styles/world-sifu-pages.css';
import '../../../styles/world-sifu-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { SifuAbout } from './SifuAbout';
import { SifuAnalysis } from './SifuAnalysis';
import { SifuSpot, SifuVoice } from './SifuBits';
import { SifuContact } from './SifuContact';
import { SifuCover } from './SifuCover';
import { SifuEnding } from './SifuEnding';
import { SifuHeader } from './SifuHeader';
import { PAINT_CUT, SifuTurns } from './SifuTurns';
import { SifuWorks } from './SifuWorks';

const EGGS: Egg[] = ['coins', 'dummy', 'bottle', 'shadow', 'cup', 'beard'];
/**
 * 師父の世界。「一手が、一筆になり、一生になる」話なので、ページは流れず、章ごとに、太い筆で、まるごと塗り替わる。
 * どの章にも同じうさぎがいて、章が進むほど、耳の先から白くなり、ひげが伸びていく。色は、1 章に 1 色
 */
const SifuSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="sifu" spec={SIFU_WORLD} still={1} cut={PAINT_CUT} header={<><SifuTurns page={nav.page} /><SifuHeader {...props} />{main && <><SifuVoice locale={locale} />{EGGS.map(egg => <SifuSpot key={egg} egg={egg} label={SIFU_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <SifuCover locale={locale} />
      <SifuAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <SifuWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <SifuAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <SifuContact locale={locale} />
      <SifuEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default SifuSite;
