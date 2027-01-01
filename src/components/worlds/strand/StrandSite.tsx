import { useEffect, useRef, useState, type FC } from 'react';
import { CurrentSection } from '../../../hooks/useActiveSection';
import '../../../styles/world-strand.css';
import '../../../styles/world-strand-sections.css';
import '../../../styles/world-strand-pages.css';
import '../../../styles/world-strand-profile.css';
import { useScanCues } from '../../../hooks/useScanCues';
import { SCAN_SECONDS } from '../../../lib/scene/strand-scan';
import { STRAND_TERRAIN } from '../../../lib/scene/strand-terrain';
import type { Runner } from '../../../lib/scene/runner';
import { soundFX } from '../../../lib/sound';
import { chapterOf } from '../../../lib/navigation';
import { PageStage, type StageViews } from '../../layout/PageStage';
import { SceneBackdrop } from '../SceneBackdrop';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';
import { StrandAbout } from './StrandAbout';
import { StrandAnalysis } from './StrandAnalysis';
import { StrandArticlePage } from './StrandArticlePage';
import { StrandContact } from './StrandContact';
import { StrandCover } from './StrandCover';
import { StrandEnding } from './StrandEnding';
import { StrandRoute } from './StrandRoute';
import { StrandWorkPage } from './StrandWorkPage';
import { StrandProfilePage } from './profile/StrandProfilePage';
import { StrandWorks } from './StrandWorks';

const VIEWS: StageViews = { Work: StrandWorkPage, Article: StrandArticlePage, Profile: StrandProfilePage };

/**
 * DEATH STRANDING の世界。ページ全体が 1 本の配達の道のりで、スクロールすると、曇った谷を奥へ歩いていく。
 * 左の縦の線が道のり（章は中継地点）、プロフィールは谷に立つ立体映像、作品は走査で現れる図版、連絡先で黒いタールの海に着き、日が暮れて、お礼で終わる。
 */
const StrandSite: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const { page, locale } = nav;
  const runner = useRef<Runner | null>(null);
  // 走査は、前の印が消えきるまで出せない。その間だけ数が 0 でなくなり、出るたびに増える
  const [scans, setScans] = useState(0);
  const scan = () => { runner.current?.pulse(); };
  const noted = useScanCues(page, scan);
  useEffect(() => {
    if (!scans) return;
    const timer = window.setTimeout(() => setScans(0), SCAN_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [scans]);

  return (
    <div className="world world-strand world-flows">
      <SceneBackdrop spec={STRAND_TERRAIN} still={page.kind === 'main' ? null : 1.6} runner={runner} onPulse={() => { noted(); setScans(count => count + 1); }} />
      <CurrentSection scroll={scroll}>{active => <StrandRoute
        locale={locale}
        current={page.kind === 'main' ? active : chapterOf(page)}
        away={page.kind !== 'main'}
        onTop={scroll.handleLogoClick}
        onNavigate={scroll.scrollToSection}
      />}</CurrentSection>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
      <PageStage nav={nav} scroll={scroll} views={VIEWS}>
        <StrandCover locale={locale} resting={scans > 0} onScan={() => { soundFX.playWorld('special'); scan(); }} />
        <StrandAbout locale={locale} onOpenProfile={nav.openProfilePage} onTurn={() => soundFX.playTurn()} />
        <StrandWorks
          locale={locale}
          onOpen={nav.openSpecPage}
          onOpenList={nav.openWorksListPage}
          onOpenIdeas={nav.openIdeaBookPage}
        />
        <StrandAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
        <StrandContact locale={locale} />
        <StrandEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
      </PageStage>
    </div>
  );
};

export default StrandSite;
