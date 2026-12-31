import type { FC } from 'react';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import type { Egg } from '../../../lib/kirby/link';
import { KIRBY_STREET } from '../../../lib/stage/kirby/world';
import '../../../styles/world-kirby.css';
import '../../../styles/world-kirby-sections.css';
import '../../../styles/world-kirby-wide.css';
import '../../../styles/world-kirby-pages.css';
import '../../../styles/world-kirby-phone.css';
import '../../../styles/world-kirby-still.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { KirbyAbout } from './KirbyAbout';
import { KirbyAnalysis } from './KirbyAnalysis';
import { KirbySpot, KirbyVoice } from './KirbyBits';
import { KirbyContact } from './KirbyContact';
import { KirbyCover } from './KirbyCover';
import { KirbyEnding } from './KirbyEnding';
import { KirbyHeader } from './KirbyHeader';
import { GULP_CUT, KirbyTurns } from './KirbyTurns';
import { KirbyWorks } from './KirbyWorks';

const EGGS: Egg[] = ['drive', 'drop', 'tube', 'gacha', 'nap', 'ring', 'float'];
/**
 * 星之卡比 探索发现 の世界。小さくてやわらかいものが、自分よりずっと大きな、忘れられた物を、ひと口でほおばると、それが、また役に立つ、という話。
 * ページは 1 本の通りで、章ごとに 1 つの古い物があり、もちが飛び移るたびに、その物の正面が、作品や記事の額になる。正午に始まって、日の暮れた街灯の下で終わる
 */
const KirbySite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="kirby" spec={KIRBY_STREET} still={0} cut={GULP_CUT} header={<><KirbyTurns page={nav.page} /><KirbyHeader {...props} />{main && <><KirbyVoice locale={locale} />{EGGS.map(egg => <KirbySpot key={egg} egg={egg} label={KIRBY_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <KirbyCover locale={locale} />
      <KirbyAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <KirbyWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <KirbyAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <KirbyContact locale={locale} />
      <KirbyEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default KirbySite;
