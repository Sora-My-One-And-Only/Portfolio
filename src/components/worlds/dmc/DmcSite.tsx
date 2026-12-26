import type { FC } from 'react';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import type { Egg } from '../../../lib/dmc/link';
import { DMC_WORLD } from '../../../lib/stage/dmc/world';
import '../../../styles/world-dmc.css';
import '../../../styles/world-dmc-sections.css';
import '../../../styles/world-dmc-wide.css';
import '../../../styles/world-dmc-pages.css';
import '../../../styles/world-dmc-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { DmcAbout } from './DmcAbout';
import { DmcAnalysis } from './DmcAnalysis';
import { DmcSpot, DmcVoice } from './DmcBits';
import { DmcContact } from './DmcContact';
import { DmcCover } from './DmcCover';
import { DmcEnding } from './DmcEnding';
import { DmcHeader } from './DmcHeader';
import { BLADE_CUT, DmcTurns } from './DmcTurns';
import { DmcWorks } from './DmcWorks';

const EGGS: Egg[] = ['pizza', 'throttle', 'jukebox', 'feather', 'phone', 'coin'];
/**
 * Devil May Cry 5 の世界。「勝つのは簡単で、かっこよく勝つのが難しい」話なので、章が変わるたびに、画面を、文章ごと、剣で切る。
 * 切り方は進むほど派手になり、章には、D から SSS までの等級が、鋼の字で付く
 */
const DmcSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="dmc" spec={DMC_WORLD} still={0} cut={BLADE_CUT} header={<><DmcTurns page={nav.page} /><DmcHeader {...props} />{main && <><DmcVoice locale={locale} />{EGGS.map(egg => <DmcSpot key={egg} egg={egg} label={DMC_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <DmcCover locale={locale} />
      <DmcAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <DmcWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <DmcAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <DmcContact locale={locale} />
      <DmcEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default DmcSite;
