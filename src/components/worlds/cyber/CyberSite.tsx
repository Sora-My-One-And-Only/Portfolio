import type { FC } from 'react';
import { CurrentSection } from '../../../hooks/useActiveSection';
import '../../../styles/world-cyber.css';
import '../../../styles/world-cyber-sections.css';
import { CYBER_CITY } from '../../../lib/scene/cyber-city';
import { PageStage } from '../../layout/PageStage';
import { SceneBackdrop } from '../SceneBackdrop';
import type { WorldSiteProps } from '../sites';
import { CyberAbout } from './CyberAbout';
import { CyberPower } from './CyberAds';
import { CyberAnalysis } from './CyberAnalysis';
import { CyberContact } from './CyberContact';
import { CyberCover } from './CyberCover';
import { CyberEnding } from './CyberEnding';
import { CyberMenu } from './CyberMenu';
import { CyberWorks } from './CyberWorks';

/**
 * Cyberpunk 2077 の世界。雨の夜の街を進み続ける景色の上に、斜めに切った黄色い板と、ゲーム内のメニューの版面を重ねる。
 * プロフィールは開閉する斜めの札、作品は依頼の一覧と詳細、分析は大小の違うタイル、連絡先は画面いっぱいの黄色い板、お礼は夜の通りの上の大きな題名。
 */
const CyberSite: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const { page, locale } = nav;
  return (
    <div className="world world-cyber world-flows">
      <SceneBackdrop spec={CYBER_CITY} still={page.kind === 'main' ? null : 2.2} />
      <CyberPower />
      <CurrentSection scroll={scroll}>{active => <CyberMenu
        locale={locale}
        current={page.kind === 'main' ? active : ''}
        onTop={scroll.handleLogoClick}
        onNavigate={scroll.scrollToSection}
        onLocaleChange={nav.setLocale}
        onLeave={onLeave}
      />}</CurrentSection>
      <PageStage nav={nav} scroll={scroll}>
        <CyberCover locale={locale} />
        <CyberAbout locale={locale} onOpenProfile={nav.openProfilePage} />
        <CyberWorks
          locale={locale}
          onOpen={nav.openSpecPage}
          onOpenList={nav.openWorksListPage}
          onOpenIdeas={nav.openIdeaBookPage}
        />
        <CyberAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
        <CyberContact locale={locale} />
        <CyberEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
      </PageStage>
    </div>
  );
};

export default CyberSite;
