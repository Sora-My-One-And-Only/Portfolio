import type { FC } from 'react';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import type { Egg } from '../../../lib/miside/link';
import { MISIDE_WORLD } from '../../../lib/stage/miside/world';
import '../../../styles/world-miside.css';
import '../../../styles/world-miside-sections.css';
import '../../../styles/world-miside-wide.css';
import '../../../styles/world-miside-pages.css';
import '../../../styles/world-miside-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { MisideAbout } from './MisideAbout';
import { MisideAnalysis } from './MisideAnalysis';
import { MisideSpot, MisideVoice } from './MisideBits';
import { MisideContact } from './MisideContact';
import { MisideCover } from './MisideCover';
import { MisideEnding } from './MisideEnding';
import { MisideHeader } from './MisideHeader';
import { CURTAIN_CUT, MisideTurns } from './MisideTurns';
import { MisideWorks } from './MisideWorks';

const EGGS: Egg[] = ['glass', 'closet', 'curtain', 'blank', 'selfie', 'tap'];
/**
 * 米塔（MiSide）の世界。「かわいい携帯ゲームが、部屋へ招いてくれる。戸を開けても、また同じ部屋で、来るたびに、あなたのことが少しずつ増えている」話なので、
 * どの章も、同じ 1 つの部屋。スクロールすると、壁をすべり抜けて、となりの、まったく同じ部屋へ移る。変わるのは、時間と、壁に掛かっているものだけ
 */
const MisideSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="miside" spec={MISIDE_WORLD} still={0} cut={CURTAIN_CUT} header={<><MisideTurns page={nav.page} /><MisideHeader {...props} />{main && <><MisideVoice locale={locale} />{EGGS.map(egg => <MisideSpot key={egg} egg={egg} label={MISIDE_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <MisideCover locale={locale} />
      <MisideAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <MisideWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <MisideAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <MisideContact locale={locale} />
      <MisideEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default MisideSite;
