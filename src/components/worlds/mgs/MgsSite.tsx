import type { FC } from 'react';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { EGGS } from '../../../lib/mgs/link';
import { MGS_WORLD } from '../../../lib/stage/mgs/world';
import '../../../styles/world-mgs.css';
import '../../../styles/world-mgs-sections.css';
import '../../../styles/world-mgs-wide.css';
import '../../../styles/world-mgs-pages.css';
import '../../../styles/world-mgs-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { MgsAbout } from './MgsAbout';
import { MgsAnalysis } from './MgsAnalysis';
import { MgsSpot, MgsVoice } from './MgsBits';
import { MgsContact } from './MgsContact';
import { MgsCover } from './MgsCover';
import { MgsEnding } from './MgsEnding';
import { MgsHeader } from './MgsHeader';
import { BOX_CUT, MgsTurns } from './MgsTurns';
import { MgsWorks } from './MgsWorks';

/**
 * 合金装备5 の世界。「だれも、それが来たところを見ていない。けれど、それが気に入ったものは、みんな家に着いている」話なので、主人公は、ただの段ボール箱。
 * 日の沈んだ谷から、夜明けの海まで、章が替わるたびに、見る人も箱をかぶって、持ち手の穴から地面を見ながら、次の場所まで歩いていく
 */
const MgsSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="mgs" spec={MGS_WORLD} still={0} cut={BOX_CUT} header={<><MgsTurns page={nav.page} /><MgsHeader {...props} />{main && <><MgsVoice locale={locale} />{EGGS.map(egg => <MgsSpot key={egg} egg={egg} label={MGS_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <MgsCover locale={locale} />
      <MgsAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <MgsWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <MgsAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <MgsContact locale={locale} />
      <MgsEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default MgsSite;
