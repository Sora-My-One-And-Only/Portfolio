/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * サイト全体の骨組み：言語・昼夜・サウンドの状態、どのページを表示するか（トップ／専用ページ）、
 * スクロール位置に応じたヘッダーの表示。各区画の中身は components/ 以下にある。
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import type { Locale } from './content/interface-copy';
import { PROJECTS_DATA, type ProjectSpec } from './content/works';
import { GAME_ANALYSES } from './content/game-analysis';
import { visit } from './lib/engagement';
import { EDITORIAL_COPY } from './content/site-copy';
import type { InterestIconId, ProfileTopic } from './content/profile';
import { GITHUB_USERNAME } from './content/personal';
import { soundFX, type SoundEngineSnapshot } from './lib/sound';
import { EASE_OUT_EXPO } from './lib/motion';
import { animateScrollTo, animateSpringScrollTo, cancelActiveSmoothScroll } from './lib/smooth-scroll';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { BackToTopButton } from './components/layout/BackToTopButton';
import { SubPageTransition } from './components/layout/SubPageTransition';
import { CursorLight } from './components/layout/CursorLight';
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

type ActivePageView = 'main' | 'works-list' | 'spec-detail' | 'profile-detail' | 'analysis-detail' | 'idea-book' | 'interest-detail';

/** 固定ヘッダーの高さ。章へ移動するとき、この分だけ上にずらす */
const HEADER_OFFSET = 56;

/** スクロール中に「いまどの章か」を判定する順（下の章から調べる） */
const NAV_SECTION_IDS = ['contact', 'analysis', 'works', 'about'];

// GitHub Pages でも再読み込みできるよう、詳細ページはクエリで表す。
const fromDisk = location.protocol === 'file:';
const query = new URLSearchParams(fromDisk && location.hash ? location.hash.slice(1) : location.search);
const initialProject = PROJECTS_DATA.find(p => p.id === query.get('work'));
const initialArticle = GAME_ANALYSES.find(a => a.id === query.get('analysis'));
const lang = query.get('lang');

export default function App() {
  const [locale, setLocale] = useState<Locale>(lang === 'zh' || lang === 'en' ? lang : 'ja');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [soundState, setSoundState] = useState<SoundEngineSnapshot>(() => soundFX.getSnapshot());

  const [activeView, setActiveView] = useState<ActivePageView>(
    initialProject ? 'spec-detail' : initialArticle ? 'analysis-detail' : 'main'
  );
  const [selectedProject, setSelectedProject] = useState<ProjectSpec>(initialProject ?? PROJECTS_DATA[0]);
  const [startPlaying, setStartPlaying] = useState<boolean>(false);
  const [specReturnView, setSpecReturnView] = useState<'main' | 'works-list'>('main');
  const [interestId, setInterestId] = useState<InterestIconId>('game');
  const [ideaBookReturnView, setIdeaBookReturnView] = useState<'main' | 'works-list'>('main');
  const [profileTopic, setProfileTopic] = useState<ProfileTopic>('intro');
  const [analysisFocusId, setAnalysisFocusId] = useState<string | undefined>(initialArticle?.id);

  useEffect(() => {
    const address = new URL(location.href);
    const params = fromDisk ? new URLSearchParams() : address.searchParams;
    params.delete('analysis');
    params.delete('work');
    if (activeView === 'spec-detail') {
      params.set('work', selectedProject.id);
      visit(`work:${selectedProject.id}`);
    } else if (activeView === 'analysis-detail' && analysisFocusId) {
      params.set('analysis', analysisFocusId);
      visit(`analysis:${analysisFocusId}`);
    }
    if (locale === 'ja') params.delete('lang');
    else params.set('lang', locale);
    if (fromDisk) address.hash = params.toString();
    if (location.href !== address.href) history.replaceState(history.state, '', address);
  }, [activeView, selectedProject.id, analysisFocusId, locale]);

  useEffect(() => {
    return soundFX.subscribe((snap) => {
      setSoundState(snap);
    });
  }, []);

  const toggleBgm = () => {
    soundFX.setBgmEnabled(!soundState.bgmEnabled);
    soundFX.playSelect();
  };

  const toggleSfx = () => {
    const next = !soundState.sfxEnabled;
    soundFX.setSfxEnabled(next);
    if (next) {
      soundFX.playPageTurn();
    }
  };

  const handleToggleTheme = () => {
    const nextDark = !darkMode;
    soundFX.playThemeSwitch(nextDark);
    // 色の移り変わりは styles/tokens.css に任せる（@property で登録した配色の変数を html で補間するので、
    // ページのすべての要素・疑似要素・グラデーション・設定ウィンドウ・表紙のキャンバスが同じ速さで変わる）
    document.documentElement.classList.toggle('dark', nextDark);
    setDarkMode(nextDark);
  };

  // 表紙 → 2 画面目の動きは、ばねで補間したスクロール量で動かす
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 72,
    damping: 20,
    mass: 0.55,
    restDelta: 0.1,
  });

  const [vh, setVh] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.max(1, window.innerHeight) : 900
  );
  const [showTopChrome, setShowTopChrome] = useState<boolean>(false);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [activeNavSection, setActiveNavSection] = useState<string>('');
  const prevEnteredMenuRef = useRef<boolean>(false);
  const prevPastSecondScreenRef = useRef<boolean>(false);
  const pendingScrollIdRef = useRef<string | null>(null);

  useEffect(() => {
    const onResize = () => setVh(Math.max(1, window.innerHeight));
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useMotionValueEvent(scrollY, 'change', (latestY) => {
    const enteredMenu = latestY > vh * 0.48;
    if (enteredMenu !== prevEnteredMenuRef.current) {
      prevEnteredMenuRef.current = enteredMenu;
      setShowTopChrome(enteredMenu);
    }

    // 表紙を過ぎたら「トップへ戻る」ボタンを出す
    const pastSecondScreen = latestY > vh * 0.9;
    if (pastSecondScreen !== prevPastSecondScreenRef.current) {
      prevPastSecondScreenRef.current = pastSecondScreen;
      setShowBackToTop(pastSecondScreen);
    }

    // ヘッダーで強調する章を、スクロールに合わせて更新する
    if (activeView === 'main') {
      const probeY = latestY + vh * 0.32;
      for (const secId of NAV_SECTION_IDS) {
        const el = document.getElementById(secId);
        if (el && probeY >= el.offsetTop) {
          setActiveNavSection((prev) => (prev === secId ? prev : secId));
          break;
        }
      }
    }
  });

  const isHeaderVisible = activeView !== 'main' || showTopChrome;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en' : 'ja';
  }, [locale]);

  const c = EDITORIAL_COPY[locale];

  const executeSectionScroll = useCallback((id: string) => {
    if (id === 'top') {
      animateScrollTo(0);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      animateScrollTo(Math.max(0, rect.top + window.scrollY - HEADER_OFFSET));
    }
  }, []);

  // 専用ページからトップへ戻ったとき、目的の章が描画されるのを待ってから移動する
  useEffect(() => {
    if (activeView !== 'main' || !pendingScrollIdRef.current) return;
    const targetId = pendingScrollIdRef.current;
    const deadline = performance.now() + 3000;
    let timerId: number;

    // ページが切り替わった直後なので、アニメーションせずに目的の章へ移動する
    const tryScrollWhenMounted = () => {
      if (targetId === 'top') {
        pendingScrollIdRef.current = null;
        window.scrollTo(0, 0);
        return;
      }
      const el = document.getElementById(targetId);
      if (el) {
        pendingScrollIdRef.current = null;
        cancelActiveSmoothScroll();
        window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET));
      } else if (performance.now() < deadline) {
        timerId = window.setTimeout(tryScrollWhenMounted, 30);
      } else {
        pendingScrollIdRef.current = null;
      }
    };

    timerId = window.setTimeout(tryScrollWhenMounted, 0);
    return () => window.clearTimeout(timerId);
  }, [activeView]);

  const scrollToSection = useCallback(
    (id: string) => {
      soundFX.playSelect();
      setActiveNavSection(id);

      if (activeView !== 'main') {
        pendingScrollIdRef.current = id;
        setActiveView('main');
      } else {
        executeSectionScroll(id);
      }
    },
    [activeView, executeSectionScroll]
  );

  const openSpecPage = (proj: ProjectSpec, play = false, from: 'main' | 'works-list' = 'main') => {
    soundFX.playPageTurn();
    setSelectedProject(proj);
    setStartPlaying(play);
    setSpecReturnView(from);
    setActiveView('spec-detail');
  };

  const openWorksListPage = () => {
    soundFX.playPageTurn();
    setActiveView('works-list');
    window.scrollTo({ top: 0 });
  };

  // アイデア帳は作品の章と作品一覧の 2 か所から開けるので、戻り先を覚えておく
  const openIdeaBookPage = (from: 'main' | 'works-list') => {
    soundFX.playPageTurn();
    setIdeaBookReturnView(from);
    setActiveView('idea-book');
  };

  const openProfilePage = (topic: ProfileTopic) => {
    soundFX.playPageTurn();
    setProfileTopic(topic);
    setActiveView('profile-detail');
  };

  const openInterestPage = (id: InterestIconId) => {
    soundFX.playPageTurn();
    setInterestId(id);
    setActiveView('interest-detail');
  };

  const openAnalysisPage = (analysisId?: string) => {
    soundFX.playPageTurn();
    setAnalysisFocusId(analysisId);
    setActiveView('analysis-detail');
  };

  // 専用ページから戻ったら、開いた章の位置に戻す
  const backToMainAt = (sectionId: string) => {
    pendingScrollIdRef.current = sectionId;
    setActiveView('main');
  };

  const handleLogoClick = () => {
    if (activeView !== 'main') {
      backToMainAt('top');
    } else {
      animateScrollTo(0);
    }
  };

  return (
    <div className="min-h-screen theme-surface font-normal relative">
      {/* 画面全体の地の色（配色の変数に合わせて、ほかの要素と同じ速さで色が移る） */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 bg-console-canvas" />
      <CursorLight />

      <SiteHeader
        visible={isHeaderVisible}
        currentSection={activeView === 'main' ? activeNavSection : null}
        locale={locale}
        darkMode={darkMode}
        bgmEnabled={soundState.bgmEnabled}
        sfxEnabled={soundState.sfxEnabled}
        onLogoClick={handleLogoClick}
        onNavigate={scrollToSection}
        onLocaleChange={setLocale}
        onToggleTheme={handleToggleTheme}
        onToggleBgm={toggleBgm}
        onToggleSfx={toggleSfx}
      />

      {/* トップページと専用ページの切り替え */}
      <AnimatePresence mode="wait">
        {activeView === 'works-list' && (
          <SubPageTransition key="works-list">
            <AllWorksPage
              locale={locale}
              onBackToMain={() => backToMainAt('works')}
              onOpenSpec={(proj, play = false) => openSpecPage(proj, play, 'works-list')}
              onOpenIdeaBook={() => openIdeaBookPage('works-list')}
            />
          </SubPageTransition>
        )}

        {activeView === 'idea-book' && (
          <SubPageTransition key="idea-book">
            <IdeaBookPage
              locale={locale}
              fromWorksList={ideaBookReturnView === 'works-list'}
              onBack={() => (ideaBookReturnView === 'works-list' ? openWorksListPage() : backToMainAt('works'))}
            />
          </SubPageTransition>
        )}

        {activeView === 'spec-detail' && (
          <SubPageTransition key="spec-detail">
            <WorkDetailSubPage
              project={selectedProject}
              locale={locale}
              githubUsername={GITHUB_USERNAME}
              startPlaying={startPlaying}
              backLabel={specReturnView === 'works-list' ? c.backToAllWorks : undefined}
              onBackToMain={() =>
                specReturnView === 'works-list' ? openWorksListPage() : backToMainAt('works')
              }
              onSelectProject={(proj) => openSpecPage(proj, false, specReturnView)}
            />
          </SubPageTransition>
        )}

        {activeView === 'profile-detail' && (
          <SubPageTransition key="profile-detail">
            <ProfileDetailPage
              locale={locale}
              initialTopic={profileTopic}
              onBackToMain={() => backToMainAt('about')}
              onOpenInterest={openInterestPage}
            />
          </SubPageTransition>
        )}

        {activeView === 'interest-detail' && (
          <SubPageTransition key="interest-detail">
            <InterestDetailPage
              locale={locale}
              initialId={interestId}
              onBack={() => openProfilePage('intro')}
              onOpenPlaylog={() => openProfilePage('playlog')}
            />
          </SubPageTransition>
        )}

        {activeView === 'analysis-detail' && (
          <SubPageTransition key="analysis-detail">
            <GameAnalysisPage
              locale={locale}
              focusId={analysisFocusId}
              onSelect={setAnalysisFocusId}
              onBackToMain={() => backToMainAt('analysis')}
            />
          </SubPageTransition>
        )}

        {activeView === 'main' && (
          <motion.main
            key="main"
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
            <EndingCreditsSection locale={locale} onScrollToSection={scrollToSection} />
          </motion.main>
        )}
      </AnimatePresence>

      <BackToTopButton
        visible={showBackToTop}
        locale={locale}
        onClick={() => {
          setActiveNavSection('');
          animateSpringScrollTo(0);
        }}
      />

      <SiteFooter locale={locale} />
    </div>
  );
}
