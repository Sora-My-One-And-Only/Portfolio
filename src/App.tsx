/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, useEffect, useState } from 'react';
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
import { loadGate, OmoteEntrance, UniverseGate } from './components/entrances';
import { CoverSection } from './components/home/CoverSection';
import { AboutSection } from './components/home/AboutSection';
import { WorksSection } from './components/home/WorksSection';
import { ClosingSection } from './components/home/ClosingSection';
import { GameAnalysisSection } from './components/analysis/GameAnalysisSection';
import { WorldSite } from './components/worlds/WorldSite';

export default function App() {
  const nav = useNavigation();
  const {
    page, locale, setLocale, showMain, openSpecPage, openWorksListPage,
    openIdeaBookPage, openProfilePage, openAnalysisPage,
  } = nav;
  const omote = useOmote(page.kind === 'main');
  // 名前を探し始めたら、幕切れで着く先も用意しておく。
  useEffect(() => {
    if (omote.sealed && omote.searching) void loadGate().catch(() => {});
  }, [omote.sealed, omote.searching]);
  // 作品や記事への直接リンクで来た人には、入口を通さずに、いつものサイトを開く
  const [direct] = useState(() => page.kind !== 'main');
  const worlds = useWorld(locale, { sealed: omote.sealed, direct, showMain });
  /** 入口の標志から入った、ゲームの世界。表版の間は開かない */
  const world = !omote.sealed && isWorld(worlds.place) ? worlds.place : null;
  const scroll = useSectionScroll(page.kind === 'main', showMain, world);
  const { darkMode, handleToggleTheme } = useTheme(omote.sealed ? omote.lampOut : world ? WORLD_DARK[world] : undefined);
  const {
    smoothScrollY, vh, isHeaderVisible, activeNavSection, showBackToTop,
    handleLogoClick, scrollToSection, returnToTop,
  } = scroll;

  // 表版：うさぎの名前を呼ぶまでは、こちらだけを見せる
  if (omote.sealed) {
    return (
      <>
        <CursorLight />
        <Suspense fallback={null}>
          <OmoteEntrance locale={locale} onLocaleChange={setLocale} omote={omote} scroll={scroll} />
        </Suspense>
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

  const reseal = () => { showMain(); worlds.forget(); omote.reseal(); };

  // 里版は、宇宙の入口の 1 画面だけで始まる。流れている標志を押すと、その世界へ入る。
  // 原版の標志は、下の、いつものサイトの表紙へ、ほかは、そのゲームの世界のページへつながる（まだページのない標志は、押しても何も起きない）
  if (!worlds.place) {
    return (
      <>
        <CursorLight />
        <Suspense fallback={null}>
          <UniverseGate locale={locale} onEnter={worlds.enter} onNear={worlds.prepare} />
        </Suspense>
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
        onLeave={worlds.leave}
      />

      <PageStage nav={nav} scroll={scroll}>
        <CoverSection smoothScrollY={smoothScrollY} vh={vh} locale={locale} darkMode={darkMode} onLeave={worlds.leave} onGo={scrollToSection} />
        <AboutSection locale={locale} onOpenProfile={openProfilePage} />
        <WorksSection locale={locale} onOpenWorksList={openWorksListPage}
          onOpenIdeaBook={openIdeaBookPage}
          onOpenSpec={openSpecPage}
        />
        <GameAnalysisSection locale={locale} onOpen={openAnalysisPage} />
        <ClosingSection locale={locale} onReplay={() => scrollToSection('top')} onReseal={reseal} />
      </PageStage>

      <BackToTopButton
        visible={showBackToTop}
        compact={page.kind === 'main'}
        locale={locale}
        onClick={returnToTop}
      />

      {/* トップページでは、最後の見開きの奥付が、フッターを兼ねる */}
      {page.kind !== 'main' && <SiteFooter locale={locale} onReseal={reseal} />}
    </div>
  );
}
