/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useNavigation } from './hooks/useNavigation';
import { useSectionScroll } from './hooks/useSectionScroll';
import { useTheme } from './hooks/useSiteSettings';
import { useOmote } from './hooks/useOmote';
import { useWorld } from './hooks/useWorld';
import { isWorld, WORLD_DARK } from './lib/worlds';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { BackToTopButton } from './components/layout/BackToTopButton';
import { PageStage } from './components/layout/PageStage';
import { CursorLight } from './components/layout/CursorLight';
import { OmoteEntrance } from './components/omote/OmoteEntrance';
import { CoverSection } from './components/home/CoverSection';
import { AboutSection } from './components/home/AboutSection';
import { WorksSection } from './components/home/WorksSection';
import { ContactSection } from './components/home/ContactSection';
import { EndingCreditsSection } from './components/home/EndingCreditsSection';
import { GameAnalysisSection } from './components/analysis/GameAnalysisSection';
import { WorldSite } from './components/worlds/WorldSite';

export default function App() {
  const nav = useNavigation();
  const {
    page, locale, setLocale, showMain, openSpecPage, openWorksListPage,
    openIdeaBookPage, openProfilePage, openAnalysisPage,
  } = nav;
  const omote = useOmote(page.kind === 'main');
  const scroll = useSectionScroll(page.kind === 'main', showMain);
  const worlds = useWorld(locale, { sealed: omote.sealed, showMain, land: () => scroll.landAt('about') });
  /** 表紙の標志から入った、ゲームの世界。表版の間は開かない */
  const world = !omote.sealed && isWorld(worlds.world) ? worlds.world : null;
  const { darkMode, handleToggleTheme } = useTheme(omote.sealed ? omote.lampOut : world ? WORLD_DARK[world] : undefined);
  const {
    smoothScrollY, vh, isHeaderVisible, activeNavSection, showBackToTop,
    handleLogoClick, scrollToSection, returnToTop,
  } = scroll;
  /**
   * 里版は、表紙の 1 画面だけで始まり、どこへも行けない。作品や記事への直接リンクで来た人には、はじめから開けておく。
   * 流れている標志を押すと、その世界へ入る。原版の標志は、このいつものサイトへ、ほかは、そのゲームの世界のページへつながる
   * （まだページのない標志は、押しても何も起きない）。開発中は、アドレスに #open を付けても、中を確かめられる。
   */
  const [direct] = useState(() => page.kind !== 'main' || (import.meta.env.DEV && location.hash.includes('open')));
  const open = direct || worlds.world === 'sora';

  // 表版：うさぎの名前を呼ぶまでは、こちらだけを見せる
  if (omote.sealed) {
    return (
      <>
        <CursorLight />
        <OmoteEntrance locale={locale} onLocaleChange={setLocale} omote={omote} scroll={scroll} />
      </>
    );
  }

  if (world) {
    return (
      <>
        <CursorLight />
        <WorldSite world={world} nav={nav} scroll={scroll} onLeave={worlds.leave} />
      </>
    );
  }

  if (!open) {
    return (
      <>
        <CursorLight />
        <main><CoverSection locked smoothScrollY={smoothScrollY} vh={vh} locale={locale} onEnter={worlds.enter} /></main>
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

      <PageStage nav={nav} scroll={scroll}>
        <CoverSection smoothScrollY={smoothScrollY} vh={vh} locale={locale} onEnter={worlds.enter} />
        <AboutSection locale={locale} onOpenProfile={openProfilePage} />
        <WorksSection locale={locale} onOpenWorksList={openWorksListPage}
          onOpenIdeaBook={() => openIdeaBookPage('main')}
          onOpenSpec={openSpecPage}
        />
        <GameAnalysisSection locale={locale} onOpen={openAnalysisPage} />
        <ContactSection locale={locale} />
        <EndingCreditsSection locale={locale} onReplay={() => scrollToSection('top')} />
      </PageStage>

      <BackToTopButton
        visible={showBackToTop}
        locale={locale}
        onClick={returnToTop}
      />

      <SiteFooter locale={locale} onReseal={() => { showMain(); worlds.forget(); omote.reseal(); }} />
    </div>
  );
}
