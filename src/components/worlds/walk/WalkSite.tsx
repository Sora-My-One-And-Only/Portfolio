import type { FC } from 'react';
import { WALK_WORDS } from '../../../content/world-words/walk';
import { WALK_WORLD } from '../../../lib/stage/walk/world';
import type { Egg } from '../../../lib/walk/link';
import '../../../styles/world-walk.css';
import '../../../styles/world-walk-sections.css';
import '../../../styles/world-walk-pages.css';
import '../../../styles/world-walk-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { WalkAbout } from './WalkAbout';
import { WalkAnalysis } from './WalkAnalysis';
import { WalkSpot, WalkVoice } from './WalkBits';
import { WalkContact } from './WalkContact';
import { WalkCover } from './WalkCover';
import { WalkEnding } from './WalkEnding';
import { WalkHeader } from './WalkHeader';
import { PEEK_CUT, WalkTurns } from './WalkTurns';
import { WalkWorks } from './WalkWorks';

/** 隠したものは、版面と一緒に動かさず、画面に直に置く（版面が傾いても、押す所がずれないように） */
const EGGS: Egg[] = ['radio', 'horn', 'balloon', 'flare'];
/**
 * Big Walk の世界。「友だちと、遠くまで歩く。近ければ聞こえて、離れたら、手を振るしかない」話なので、
 * ページは 1 本の道で、章は途中の場所。版面は道の上に立っていて、友だちが、持ったり、運んだり、指したりする
 */
const WalkSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="walk" spec={WALK_WORLD} still={2} cut={PEEK_CUT} header={<><WalkTurns page={nav.page} /><WalkHeader {...props} />{main && <><WalkVoice locale={locale} />{EGGS.map(egg => <WalkSpot key={egg} egg={egg} label={WALK_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <WalkCover locale={locale} />
      <WalkAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <WalkWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <WalkAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <WalkContact locale={locale} />
      <WalkEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default WalkSite;
