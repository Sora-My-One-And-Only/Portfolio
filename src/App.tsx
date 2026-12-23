/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { useNavigation } from './hooks/useNavigation';
import { useSectionScroll } from './hooks/useSectionScroll';
import { useTheme } from './hooks/useSiteSettings';
import { useOmote } from './hooks/useOmote';
import { EDITORIAL_COPY } from './content/site-copy';
import { GITHUB_USERNAME } from './content/personal';
import { EASE_OUT_EXPO } from './lib/motion';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { BackToTopButton } from './components/layout/BackToTopButton';
import { SubPageTransition } from './components/layout/SubPageTransition';
import { CursorLight } from './components/layout/CursorLight';
import { OmoteEntrance } from './components/omote/OmoteEntrance';
import { CoverSection } from './components/home/CoverSection';
import { AboutSection } from './components/home/AboutSection';
import { WorksSection } from './components/home/WorksSection';
import { ContactSection } from './components/home/ContactSection';
import { EndingCreditsSection } from './components/home/EndingCreditsSection';
import { GameAnalysisSection } from './components/analysis/GameAnalysisSection';
import { GameAnalysisPage } from './components/analysis/GameAnalysisPage';
import { AllWorksPage } from './components/works/AllWorksPage';
import { IdeaBookPage } from './components/ideas/IdeaBookPage';
import { WorkDetailSubPage } from './components/works/WorkDetailSubPage';
import { ProfileDetailPage } from './components/profile/ProfileDetailPage';
import { InterestDetailPage } from './components/profile/interests/InterestDetailPage';


export default function App() {
  const {
    page, locale, setLocale, showMain, openSpecPage, openWorksListPage,
    openIdeaBookPage, openProfilePage, openInterestPage, openAnalysisPage,
  } = useNavigation();
  const omote = useOmote(page.kind === 'main');
  const { darkMode, handleToggleTheme } = useTheme(omote.sealed ? omote.lampOut : undefined);
  const scroll = useSectionScroll(page.kind === 'main', showMain);
  const {
    mainRef, smoothScrollY, vh, isHeaderVisible, activeNavSection, showBackToTop,
    handleLogoClick, scrollToSection, backToMainAt, returnToTop,
  } = scroll;
  const c = EDITORIAL_COPY[locale];

  // 表版：うさぎの名前を呼ぶまでは、こちらだけを見せる
  if (omote.sealed) {
    return (
      <>
        <CursorLight />
        <OmoteEntrance locale={locale} onLocaleChange={setLocale} omote={omote} scroll={scroll} />
      </>
    );
  }

  return (
    <div className="min-h-screen theme-surface font-normal relative">
      {/* 画面全体の地の色（配色の変数に合わせて、ほかの要素と同じ速さで色が移る） */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 bg-console-canvas" />
      <CursorLight />

      <SiteHeader
        visible={isHeaderVisible}
        currentSection={page.kind === 'main' ? activeNavSection : null}
        locale={locale}
        darkMode={darkMode}
        onLogoClick={handleLogoClick}
        onNavigate={scrollToSection}
        onLocaleChange={setLocale}
        onToggleTheme={handleToggleTheme}
      />

      {/* トップページと専用ページの切り替え */}
      <AnimatePresence mode="wait">
        {page.kind === 'works-list' && (
          <SubPageTransition key="works-list">
            <AllWorksPage
              locale={locale}
              onBackToMain={() => backToMainAt('works')}
              onOpenSpec={(proj, play = false) => openSpecPage(proj, play, 'works-list')}
              onOpenIdeaBook={() => openIdeaBookPage('works-list')}
            />
          </SubPageTransition>
        )}

        {page.kind === 'idea-book' && (
          <SubPageTransition key="idea-book">
            <IdeaBookPage
              locale={locale}
              fromWorksList={page.from === 'works-list'}
              onBack={() => (page.from === 'works-list' ? openWorksListPage() : backToMainAt('works'))}
            />
          </SubPageTransition>
        )}

        {page.kind === 'spec-detail' && (
          <SubPageTransition key="spec-detail">
            <WorkDetailSubPage
              project={page.project}
              locale={locale}
              githubUsername={GITHUB_USERNAME}
              startPlaying={page.play}
              backLabel={page.from === 'works-list' ? c.backToAllWorks : undefined}
              onBackToMain={() =>
                page.from === 'works-list' ? openWorksListPage() : backToMainAt('works')
              }
              onSelectProject={(proj) => openSpecPage(proj, false, page.from)}
            />
          </SubPageTransition>
        )}

        {page.kind === 'profile-detail' && (
          <SubPageTransition key="profile-detail">
            <ProfileDetailPage
              locale={locale}
              initialTopic={page.topic}
              onBackToMain={() => backToMainAt('about')}
              onOpenInterest={openInterestPage}
            />
          </SubPageTransition>
        )}

        {page.kind === 'interest-detail' && (
          <SubPageTransition key="interest-detail">
            <InterestDetailPage
              locale={locale}
              initialId={page.id}
              onBack={() => openProfilePage('intro')}
              onOpenPlaylog={() => openProfilePage('playlog')}
            />
          </SubPageTransition>
        )}

        {page.kind === 'analysis-detail' && (
          <SubPageTransition key="analysis-detail">
            <GameAnalysisPage
              locale={locale}
              focusId={page.id}
              onSelect={openAnalysisPage}
              onBackToMain={() => backToMainAt('analysis')}
            />
          </SubPageTransition>
        )}

        {page.kind === 'main' && (
          <motion.main
            key="main"
            ref={mainRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className="relative z-10"
          >
            <CoverSection smoothScrollY={smoothScrollY} vh={vh} />
            <AboutSection locale={locale} onOpenProfile={openProfilePage} />
            <WorksSection locale={locale} onOpenWorksList={openWorksListPage}
              onOpenIdeaBook={() => openIdeaBookPage('main')}
              onOpenSpec={openSpecPage}
            />
            <GameAnalysisSection locale={locale} onOpen={openAnalysisPage} />
            <ContactSection locale={locale} />
            <EndingCreditsSection locale={locale} onReplay={() => scrollToSection('top')} />
          </motion.main>
        )}
      </AnimatePresence>

      <BackToTopButton
        visible={showBackToTop}
        locale={locale}
        onClick={returnToTop}
      />

      <SiteFooter locale={locale} onReseal={() => { showMain(); omote.reseal(); }} />
    </div>
  );
}
