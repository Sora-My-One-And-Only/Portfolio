import { useEffect, useState } from 'react';
import { GAME_ANALYSES } from '../content/game-analysis';
import { PROJECTS_DATA, type ProjectSpec } from '../content/works';
import type { ProfileTopic } from '../content/profile';
import type { InterestIconId } from '../content/profile/interests';
import { chapterOf, pageAddress, parseAddress, samePlace, type Page } from '../lib/navigation';
import { visit } from '../lib/engagement';
import { beyondSection, sectionStrip } from '../lib/section-top';
import { soundFX } from '../lib/sound';
import { useLocale } from './useSiteSettings';

function usePageTracking(page: Page) {
  const item = page.kind === 'spec-detail' ? `work:${page.project.id}` as const
    : page.kind === 'analysis-detail' && page.id ? `analysis:${page.id}` as const : null;
  useEffect(() => {
    if (item) visit(item);
  }, [item]);
}

/** 来た道の 1 つ分。at は、そのページで見ていた所（トップページでは、章の頭からの距離） */
interface Step { page: Page; at: number; left?: number }
interface Place { page: Page; trail: Step[]; /** 戻ってきたページで、見ていた所 */ resume: number }

/**
 * いま開いているページと、そこまで来た道。戻るときは、必ず、開いた所へ戻す：
 * トップページから直に開いた記事は、一覧を通らずに、トップページの見ていた所へ。一覧から開いた記事は、一覧の見ていた所へ。
 */
export function useNavigation() {
  const [initial] = useState(() => parseAddress(new URL(location.href), PROJECTS_DATA, GAME_ANALYSES));
  const [{ page, trail, resume }, setPlace] = useState<Place>({ page: initial.page, trail: [], resume: 0 });
  const { locale, setLocale } = useLocale(initial.locale);

  usePageTracking(page);
  useEffect(() => {
    const url = pageAddress(new URL(location.href), page, locale);
    if (location.href !== url.href) history.replaceState(history.state, '', url);
  }, [page, locale]);

  // 遷移音はここで一度だけ鳴らす。ヘッダーからの章移動には専用の音を使う。
  function navigate(next: Page) {
    soundFX.playPageTurn();
    if (samePlace(page, next)) return setPlace({ page: next, trail, resume: 0 });
    const chapter = chapterOf(next);
    const at = page.kind === 'main' ? beyondSection(chapter) : window.scrollY;
    const left = page.kind === 'main' ? sectionStrip(chapter)?.scrollLeft : undefined;
    setPlace({ page: next, trail: [...trail, { page, at, left }], resume: 0 });
  }

  return {
    page, locale, setLocale, resume,
    /** 1 つ前のページ。直接リンクで開いたときは undefined */
    from: trail.at(-1),
    showMain: () => setPlace({ page: { kind: 'main' }, trail: [], resume: 0 }),
    /** 1 つ前の専用ページへ戻る。トップページへ戻るときは、章まで送る SectionScroll の backToMainAt を使う */
    goBack() {
      const last = trail.at(-1);
      if (!last) return;
      soundFX.playPageTurn('back');
      setPlace({ page: last.page, trail: trail.slice(0, -1), resume: last.at });
    },
    /** 同じページの中の、ほかのタブへ。遷移音は鳴らさない（タブが自分の音を鳴らす） */
    turnTo: (next: Page) => setPlace({ page: next, trail, resume: 0 }),
    openWorksListPage: () => navigate({ kind: 'works-list' }),
    openSpecPage: (project: ProjectSpec, play = false) => navigate({ kind: 'spec-detail', project, play }),
    openIdeaBookPage: () => navigate({ kind: 'idea-book' }),
    openProfilePage: (topic: ProfileTopic) => navigate({ kind: 'profile-detail', topic }),
    openInterestPage: (id: InterestIconId) => navigate({ kind: 'interest-detail', id }),
    openAnalysisPage: (id?: string) => navigate({ kind: 'analysis-detail', id }),
  };
}

export type Navigation = ReturnType<typeof useNavigation>;
