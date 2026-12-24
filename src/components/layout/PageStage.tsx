import type { ComponentType, FC, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Navigation } from '../../hooks/useNavigation';
import type { SectionScroll } from '../../hooks/useSectionScroll';
import { ANALYSIS_COPY, GAME_ANALYSES, type GameAnalysis } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';
import { ALL_WORKS_COPY } from '../../content/works/copy';
import type { ProjectSpec } from '../../content/works/types';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { GITHUB_USERNAME } from '../../content/personal';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { GameAnalysisPage } from '../analysis/GameAnalysisPage';
import { AllWorksPage } from '../works/AllWorksPage';
import { IdeaBookPage } from '../ideas/IdeaBookPage';
import { WorkDetailSubPage } from '../works/WorkDetailSubPage';
import { ProfileDetailPage } from '../profile/ProfileDetailPage';
import { InterestDetailPage } from '../profile/interests/InterestDetailPage';
import { SubPageTransition } from './SubPageTransition';

export interface WorkPageProps {
  project: ProjectSpec;
  locale: Locale;
  /** 開いてすぐに遊び始める */
  play: boolean;
  backLabel: string;
  onBack: () => void;
  onSelect: (project: ProjectSpec) => void;
}

export interface ArticlePageProps {
  article: GameAnalysis;
  locale: Locale;
  backLabel: string;
  /** 記事の一覧へ戻る */
  onBack: () => void;
  onSelect: (id: string) => void;
}

/** ゲームの世界が、自分の版面に差し替えるページ。渡さなければ、いつものサイトと同じページを出す */
export interface StageViews {
  Work: ComponentType<WorkPageProps>;
  Article: ComponentType<ArticlePageProps>;
}

/** トップページ（children）と専用ページの切り替え。いつものサイトでも、ゲームの世界のページでも、同じものを使う */
export const PageStage: FC<{ nav: Navigation; scroll: SectionScroll; views?: StageViews; children: ReactNode }> = ({ nav, scroll, views, children }) => {
  const { page, locale, openSpecPage, openWorksListPage, openIdeaBookPage, openProfilePage, openInterestPage, openAnalysisPage } = nav;
  const { mainRef, backToMainAt } = scroll;
  const article = page.kind === 'analysis-detail' ? GAME_ANALYSES.find(({ id }) => id === page.id) : undefined;

  return (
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
          {views ? (
            <views.Work
              project={page.project}
              locale={locale}
              play={page.play}
              backLabel={page.from === 'works-list' ? EDITORIAL_COPY[locale].backToAllWorks : ALL_WORKS_COPY[locale].back}
              onBack={() => (page.from === 'works-list' ? openWorksListPage() : backToMainAt('works'))}
              onSelect={(proj) => openSpecPage(proj, false, page.from)}
            />
          ) : (
            <WorkDetailSubPage
              project={page.project}
              locale={locale}
              githubUsername={GITHUB_USERNAME}
              startPlaying={page.play}
              backLabel={page.from === 'works-list' ? EDITORIAL_COPY[locale].backToAllWorks : undefined}
              onBackToMain={() => (page.from === 'works-list' ? openWorksListPage() : backToMainAt('works'))}
              onSelectProject={(proj) => openSpecPage(proj, false, page.from)}
            />
          )}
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
          {views && article ? (
            <views.Article
              article={article}
              locale={locale}
              backLabel={ANALYSIS_COPY[locale].allPosts}
              onBack={() => openAnalysisPage()}
              onSelect={openAnalysisPage}
            />
          ) : (
            <GameAnalysisPage
              locale={locale}
              focusId={page.id}
              onSelect={openAnalysisPage}
              onBackToMain={() => backToMainAt('analysis')}
            />
          )}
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
          {children}
        </motion.main>
      )}
    </AnimatePresence>
  );
};
