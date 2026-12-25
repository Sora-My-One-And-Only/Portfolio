import type { FC } from 'react';
import { RESCUE_NIGHT } from '../../../lib/stage/rescue/world';
import '../../../styles/world-rescue.css';
import '../../../styles/world-rescue-sections.css';
import '../../../styles/world-rescue-eggs.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { RescueAbout } from './RescueAbout';
import { RescueAnalysis } from './RescueAnalysis';
import { RescueContact } from './RescueContact';
import { RescueCover } from './RescueCover';
import { RescueEnding } from './RescueEnding';
import { RescueWorks } from './RescueWorks';
import { Shortcuts } from './Shortcuts';
import { Swallowed } from './Swallowed';

/**
 * バイオハザード RE:4 の世界。ページは流れず、ゲームの画面のように、1 章ずつその場で入れ替わる（.rs-screen）。
 * 懐中電灯で照らす夜の村から始まり、教会、アタッシュケース、武器商人、タイプライターを通って、朝の海で終わる。
 */
const RescueSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  useFocusedChapter();
  return (
    <WorldShell {...props} id="rescue" spec={RESCUE_NIGHT} still={4} header={<><Shortcuts {...props} /><Swallowed locale={locale} /></>}>
      <RescueCover locale={locale} onGo={scroll.scrollToSection} />
      <RescueAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <RescueWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <RescueAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <RescueContact locale={locale} />
      <RescueEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default RescueSite;
