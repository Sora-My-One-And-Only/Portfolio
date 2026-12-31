import type { FC } from 'react';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import type { Egg } from '../../../lib/control/link';
import { CONTROL_WORLD } from '../../../lib/stage/control/world';
import '../../../styles/world-control.css';
import '../../../styles/world-control-sections.css';
import '../../../styles/world-control-wide.css';
import '../../../styles/world-control-pages.css';
import '../../../styles/world-control-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ControlAbout } from './ControlAbout';
import { ControlAnalysis } from './ControlAnalysis';
import { ControlSpot, ControlVoice } from './ControlBits';
import { ControlContact } from './ControlContact';
import { ControlCover } from './ControlCover';
import { ControlEnding } from './ControlEnding';
import { ControlHeader } from './ControlHeader';
import { BLOCK_CUT, ControlTurns } from './ControlTurns';
import { ControlWorks } from './ControlWorks';

const EGGS: Egg[] = ['loose', 'fridge', 'duck', 'slide', 'hotline', 'board'];
/**
 * CONTROL の世界。「説明のつかないものでも、番号を付けて、綴じて、棚に入れる」役所の話なので、ページぜんたいが、1 枚の石の壁でできている。
 * 建物は、ひとりでに動く。章が変わるたびに、何百もの石が出入りして、次の部屋になる
 */
const ControlSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="control" spec={CONTROL_WORLD} still={0} cut={BLOCK_CUT} header={<><ControlTurns page={nav.page} locale={locale} /><ControlHeader {...props} />{main && <><ControlVoice locale={locale} />{EGGS.map(egg => <ControlSpot key={egg} egg={egg} label={CONTROL_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <ControlCover locale={locale} />
      <ControlAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <ControlWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <ControlAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <ControlContact locale={locale} />
      <ControlEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default ControlSite;
