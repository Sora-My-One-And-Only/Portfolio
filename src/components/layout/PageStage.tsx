import { useRef, type ComponentType, type FC, type ReactNode } from 'react';
import { ChoiceContext, type ChapterChoices } from '../../hooks/useChapterChoice';
import { AnimatePresence, motion } from 'motion/react';
import type { Navigation } from '../../hooks/useNavigation';
import type { SectionScroll } from '../../hooks/useSectionScroll';
import { backLabel } from '../../content/back-copy';
import { GAME_ANALYSES, type GameAnalysis } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works/types';
import { GITHUB_USERNAME } from '../../content/personal';
import type { ProfileTopic } from '../../content/profile';
import type { InterestIconId } from '../../content/profile/interests';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { chapterOf } from '../../lib/navigation';
import { GameAnalysisPage } from '../analysis/GameAnalysisPage';
import { AllWorksPage } from '../works/AllWorksPage';
import { IdeaBookPage } from '../ideas/IdeaBookPage';
import { WorkDetailSubPage } from '../works/WorkDetailSubPage';
import { ProfileDetailPage } from '../profile/ProfileDetailPage';
import { InterestDetailPage } from '../profile/interests/InterestDetailPage';
import { SubPageTransition, type PageCut } from './SubPageTransition';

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
  onBack: () => void;
  onSelect: (id: string) => void;
}

export interface ProfilePageProps {
  locale: Locale;
  topic: ProfileTopic;
  backLabel: string;
  onBack: () => void;
  onTopic: (topic: ProfileTopic) => void;
  onOpenInterest: (id: InterestIconId) => void;
}

/** ゲームの世界が、自分の版面に差し替えるページ。渡さなければ、いつものサイトと同じページを出す */
export interface StageViews {
  Work: ComponentType<WorkPageProps>;
  Article: ComponentType<ArticlePageProps>;
  Profile?: ComponentType<ProfilePageProps>;
}

/** いつものサイトのトップページは、その場で現れて消えるだけ */
const FADE = { duration: 0.4, ease: EASE_OUT_EXPO };
const MAIN_CUT: PageCut = { from: { opacity: 0 }, rest: () => ({ opacity: 1, transition: FADE }), gone: () => ({ opacity: 0, transition: FADE }) };

/** トップページ（children）と専用ページの切り替え。いつものサイトでも、ゲームの世界のページでも、同じものを使う。cut は、その世界だけの入れ替わり方 */
export const PageStage: FC<{ nav: Navigation; scroll: SectionScroll; views?: StageViews; cut?: PageCut; children: ReactNode }> = ({ nav, scroll, views, cut, children }) => {
  const { page, locale, from, openSpecPage, openIdeaBookPage, openProfilePage, openInterestPage, openAnalysisPage } = nav;
  // どのページも、開いた所へ戻す（トップページから直に開いたものは、一覧を通らずに、見ていた所へ）
  const back = {
    backLabel: backLabel(from?.page, locale),
    onBack: () => (from && from.page.kind !== 'main' ? nav.goBack() : scroll.backToMainAt(chapterOf(page), from?.at, from?.left)),
  };
  const choices = useRef<ChapterChoices>({});
  const stage = { cut, resume: nav.resume };
  const Profile = views?.Profile ?? ProfileDetailPage;
  const article = page.kind === 'analysis-detail' ? GAME_ANALYSES.find(({ id }) => id === page.id) : undefined;

  return (
    <AnimatePresence mode="wait">
      {page.kind === 'works-list' && (
        <SubPageTransition key="works-list" {...stage}>
          <AllWorksPage {...back} locale={locale} onOpenSpec={openSpecPage} onOpenIdeaBook={openIdeaBookPage} />
        </SubPageTransition>
      )}

      {page.kind === 'idea-book' && (
        <SubPageTransition key="idea-book" {...stage}>
          <IdeaBookPage {...back} locale={locale} />
        </SubPageTransition>
      )}

      {page.kind === 'spec-detail' && (
        <SubPageTransition key="spec-detail" {...stage}>
          {views ? (
            <views.Work {...back} project={page.project} locale={locale} play={page.play} onSelect={(proj) => openSpecPage(proj)} />
          ) : (
            <WorkDetailSubPage
              {...back}
              project={page.project}
              locale={locale}
              githubUsername={GITHUB_USERNAME}
              startPlaying={page.play}
              onSelectProject={(proj) => openSpecPage(proj)}
            />
          )}
        </SubPageTransition>
      )}

      {page.kind === 'profile-detail' && (
        <SubPageTransition key="profile-detail" {...stage}>
          <Profile
            {...back}
            locale={locale}
            topic={page.topic}
            onTopic={(topic) => nav.turnTo({ kind: 'profile-detail', topic })}
            onOpenInterest={openInterestPage}
          />
        </SubPageTransition>
      )}

      {page.kind === 'interest-detail' && (
        <SubPageTransition key="interest-detail" {...stage}>
          <InterestDetailPage
            {...back}
            locale={locale}
            id={page.id}
            onSelect={(id) => nav.turnTo({ kind: 'interest-detail', id })}
            onOpenPlaylog={() => openProfilePage('playlog')}
          />
        </SubPageTransition>
      )}

      {page.kind === 'analysis-detail' && (
        <SubPageTransition key="analysis-detail" {...stage}>
          {views && article ? (
            <views.Article {...back} article={article} locale={locale} onSelect={openAnalysisPage} />
          ) : (
            <GameAnalysisPage {...back} locale={locale} focusId={page.id} onSelect={openAnalysisPage} />
          )}
        </SubPageTransition>
      )}

      {page.kind === 'main' && (
        <motion.main
          key="main"
          ref={scroll.mainRef}
          variants={{ ...(cut ?? MAIN_CUT) }}
          initial="from"
          animate="rest"
          exit="gone"
          className="relative z-10"
        >
          <ChoiceContext.Provider value={choices}>{children}</ChoiceContext.Provider>
        </motion.main>
      )}
    </AnimatePresence>
  );
};
