import { compactGraphics } from '../../../lib/graphics';
import { COMPACT_STREET } from '../../../lib/stage/last/compact';
import { useState, type FC } from 'react';
import { LAST_STREET } from '../../../lib/stage/last/street';
import '../../../styles/world-last.css';
import '../../../styles/world-last-sections.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { LastAbout } from './LastAbout';
import { LastAnalysis } from './LastAnalysis';
import { LastContact } from './LastContact';
import { LastCover } from './LastCover';
import { LastEnding } from './LastEnding';
import { LastWorks } from './LastWorks';
import { Seasons } from './Seasons';

/**
 * The Last of Us の世界。人のいなくなった 1 本の通りで、1 年が過ぎる。章の間は真っ暗になり、季節の名前だけが出て、次の季節が開く。
 * 夏は水びたしの通り、秋は横へ歩いて見る紅葉の壁、冬は吹雪、春は花と無線機。最後は、夕暮れの椅子とギター。
 */
const LastSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  // 画面を回すたびに素材一式を読み直さない。横長になった時の描画先は SceneBackdrop が切り替える。
  const [street] = useState(() => compactGraphics(true) ? COMPACT_STREET : LAST_STREET);
  useFocusedChapter();
  return (
    <WorldShell {...props} id="last" spec={street} still={1.4} flows header={<Seasons {...props} />}>
      <LastCover locale={locale} onGo={scroll.scrollToSection} />
      <LastAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <LastWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <LastAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <LastContact locale={locale} />
      <LastEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default LastSite;
