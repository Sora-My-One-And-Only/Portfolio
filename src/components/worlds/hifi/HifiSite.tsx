import type { FC } from 'react';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import type { Egg } from '../../../lib/hifi/link';
import { HIFI_COMIC } from '../../../lib/stage/hifi/world';
import '../../../styles/world-hifi.css';
import '../../../styles/world-hifi-sections.css';
import '../../../styles/world-hifi-wide.css';
import '../../../styles/world-hifi-pages.css';
import '../../../styles/world-hifi-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { HifiAbout } from './HifiAbout';
import { HifiAnalysis } from './HifiAnalysis';
import { HifiSpot, HifiVoice } from './HifiBits';
import { HifiContact } from './HifiContact';
import { HifiCover } from './HifiCover';
import { HifiEnding } from './HifiEnding';
import { HifiHeader } from './HifiHeader';
import { HifiTurns, SLAM_CUT } from './HifiTurns';
import { HifiWorks } from './HifiWorks';

const EGGS: Egg[] = ['player', 'coffee', 'sweep', 'deck', 'badge', 'wave'];
/**
 * Hi-Fi RUSH の世界。「世界のすべてが、同じ拍に乗っている」話なので、楼も、題名も、ページのめくれ方も、たった 1 つの拍の上で動く。
 * 見た目は、立体を墨の線と網点で描いた漫画：1 章が 1 ページで、格子の中に、動く場面がある
 */
const HifiSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="hifi" spec={HIFI_COMIC} still={0} cut={SLAM_CUT} header={<><HifiTurns page={nav.page} /><HifiHeader {...props} />{main && <><HifiVoice locale={locale} />{EGGS.map(egg => <HifiSpot key={egg} egg={egg} label={HIFI_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <HifiCover locale={locale} />
      <HifiAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <HifiWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <HifiAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <HifiContact locale={locale} />
      <HifiEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default HifiSite;
