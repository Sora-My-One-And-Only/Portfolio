import type { FC } from 'react';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import type { Egg } from '../../../lib/mario/link';
import { MARIO_SHEET } from '../../../lib/stage/mario/world';
import '../../../styles/world-mario.css';
import '../../../styles/world-mario-sections.css';
import '../../../styles/world-mario-wide.css';
import '../../../styles/world-mario-pages.css';
import '../../../styles/world-mario-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { MarioAbout } from './MarioAbout';
import { MarioAnalysis } from './MarioAnalysis';
import { MarioSpot, MarioVoice } from './MarioBits';
import { MarioContact } from './MarioContact';
import { MarioCover } from './MarioCover';
import { MarioEnding } from './MarioEnding';
import { MarioHeader } from './MarioHeader';
import { CAP_CUT, MarioTurns } from './MarioTurns';
import { MarioWorks } from './MarioWorks';

const EGGS: Egg[] = ['cab', 'wall', 'case', 'dance', 'spin', 'post', 'photo'];
/**
 * 超级马力欧 奥德赛 の世界。「かぶったものが、動きだす」帽子の話なので、ページは、4 色で刷った、平たい旅の手引き。
 * 本物は、赤い帽子ひとつだけ：載られたものは、紙から起き上がって、本物になり、帽子が去ると、また絵に戻る
 */
const MarioSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="mario" spec={MARIO_SHEET} still={0} cut={CAP_CUT} header={<><MarioTurns page={nav.page} /><MarioHeader {...props} />{main && <><MarioVoice locale={locale} />{EGGS.map(egg => <MarioSpot key={egg} egg={egg} label={MARIO_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <MarioCover locale={locale} />
      <MarioAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <MarioWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <MarioAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <MarioContact locale={locale} />
      <MarioEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default MarioSite;
