import { useLayoutEffect, type FC } from 'react';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { moment } from '../../../lib/forest/clock';
import type { Egg } from '../../../lib/forest/link';
import { dusk } from '../../../lib/forest/almanac';
import { FOREST_ISLAND } from '../../../lib/stage/forest/world';
import '../../../styles/world-forest.css';
import '../../../styles/world-forest-sections.css';
import '../../../styles/world-forest-wide.css';
import '../../../styles/world-forest-phone.css';
import '../../../styles/world-forest-pages.css';
import '../../../styles/world-forest-still.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ForestAbout } from './ForestAbout';
import { ForestAnalysis } from './ForestAnalysis';
import { ForestSpot, ForestVoice } from './ForestBits';
import { ForestContact } from './ForestContact';
import { ForestCover } from './ForestCover';
import { ForestEnding } from './ForestEnding';
import { ForestHeader } from './ForestHeader';
import { ForestTurns, LEAF_CUT } from './ForestTurns';
import { ForestWorks } from './ForestWorks';

const EGGS: Egg[] = ['hive', 'fish', 'gift', 'rock', 'pit', 'clock', 'party'];
/**
 * あつまれ どうぶつの森 の世界。急いでやらなければいけないことは、1 つもない。いつ来ても、島の時刻は、その人の時刻と同じ、という話。
 * ページは、大きな筒に巻いた 1 つの島で、送ると、手前へ回ってくる。空も季節も、訪問者の時計で変わる
 */
const ForestSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  // 景色が届くまでの、仮の空と芝の色。訪問者の時刻に合わせる
  useLayoutEffect(() => { const { hour, day } = moment(), root = document.documentElement.style, tints = dusk(hour, day); tints.forEach((tint, i) => root.setProperty(`--fr-${i}`, tint)); return () => tints.forEach((_, i) => root.removeProperty(`--fr-${i}`)); }, []);
  return (
    <WorldShell {...props} id="forest" spec={FOREST_ISLAND} still={0} cut={LEAF_CUT} header={<><ForestTurns page={nav.page} /><ForestHeader {...props} />{main && <><ForestVoice locale={locale} />{EGGS.map(egg => <ForestSpot key={egg} egg={egg} label={FOREST_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <ForestCover locale={locale} />
      <ForestAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <ForestWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <ForestAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <ForestContact locale={locale} />
      <ForestEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default ForestSite;
