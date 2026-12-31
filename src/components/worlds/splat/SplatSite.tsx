import type { FC } from 'react';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { SPLAT_WALL } from '../../../lib/scene/splat-wall';
import type { Egg } from '../../../lib/splat/link';
import '../../../styles/world-splat.css';
import '../../../styles/world-splat-sections.css';
import '../../../styles/world-splat-wide.css';
import '../../../styles/world-splat-pages.css';
import '../../../styles/world-splat-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { SplatAbout } from './SplatAbout';
import { SplatAnalysis } from './SplatAnalysis';
import { SplatSpot, SplatVoice } from './SplatBits';
import { SplatContact } from './SplatContact';
import { SplatCover } from './SplatCover';
import { SplatEnding } from './SplatEnding';
import { SplatHeader } from './SplatHeader';
import { FLOOD_CUT, SplatTurns } from './SplatTurns';
import { SplatWorks } from './SplatWorks';

const EGGS: Egg[] = ['fin', 'sign', 'spray', 'beacon', 'ears', 'tail', 'judge'];
/**
 * スプラトゥーン 3 の世界。「塗った所が、自分の場所になり、道になり、住みかになる」話なので、
 * 白い街の壁に、章へ着くたびに墨が塗られ、文章は、その墨の上に載る。塗ったものは、ずっと残る。墨の道を、兔が、耳だけを出して泳いで、ついてくる
 */
const SplatSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="splat" spec={SPLAT_WALL} still={0} flows cut={FLOOD_CUT} header={<><SplatTurns page={nav.page} /><SplatHeader {...props} />{main && <><SplatVoice locale={locale} />{EGGS.map(egg => <SplatSpot key={egg} egg={egg} label={SPLAT_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <SplatCover locale={locale} />
      <SplatAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <SplatWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <SplatAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <SplatContact locale={locale} />
      <SplatEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default SplatSite;
