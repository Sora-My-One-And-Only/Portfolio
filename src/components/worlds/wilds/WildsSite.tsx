import type { FC } from 'react';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { WILDS_WORLD } from '../../../lib/stage/wilds/world';
import type { Egg } from '../../../lib/wilds/link';
import '../../../styles/world-wilds-shapes.css';
import '../../../styles/world-wilds.css';
import '../../../styles/world-wilds-sections.css';
import '../../../styles/world-wilds-pages.css';
import '../../../styles/world-wilds-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { WildsAbout } from './WildsAbout';
import { WildsAnalysis } from './WildsAnalysis';
import { WildsSpot, WildsVoice } from './WildsBits';
import { WildsContact } from './WildsContact';
import { WildsCover } from './WildsCover';
import { WildsEnding } from './WildsEnding';
import { WildsHeader } from './WildsHeader';
import { HERD_CUT, WildsTurns } from './WildsTurns';
import { WildsWorks } from './WildsWorks';

const EGGS: Egg[] = ['sneeze', 'roast', 'post', 'roar', 'flare', 'barrel'];
/**
 * モンスターハンターワイルズの世界。「土地のほうが、飢えたり、怒ったり、花を咲かせたりする」話なので、ページは、ひとつの草原の、荒れた季節から実りの季節まで。
 * スクロールが、そのまま風になる：草も、貼り紙も、つるした札も、同じ風になびく
 */
const WildsSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="wilds" spec={WILDS_WORLD} still={1} cut={HERD_CUT} header={<><WildsTurns page={nav.page} /><WildsHeader {...props} />{main && <><WildsVoice locale={locale} />{EGGS.map(egg => <WildsSpot key={egg} egg={egg} label={WILDS_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <WildsCover locale={locale} />
      <WildsAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <WildsWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <WildsAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <WildsContact locale={locale} />
      <WildsEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default WildsSite;
