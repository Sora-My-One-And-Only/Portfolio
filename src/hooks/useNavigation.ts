import { useEffect, useState } from 'react';
import { GAME_ANALYSES } from '../content/game-analysis';
import { PROJECTS_DATA, type ProjectSpec } from '../content/works';
import type { ProfileTopic } from '../content/profile';
import type { InterestIconId } from '../content/profile/interests';
import { pageAddress, parseAddress, type Page, type WorksOrigin } from '../lib/navigation';
import { visit } from '../lib/engagement';
import { soundFX } from '../lib/sound';
import { useLocale } from './useSiteSettings';

function usePageTracking(page: Page) {
  const item = page.kind === 'spec-detail' ? `work:${page.project.id}` as const
    : page.kind === 'analysis-detail' && page.id ? `analysis:${page.id}` as const : null;
  useEffect(() => {
    if (item) visit(item);
  }, [item]);
}

export function useNavigation() {
  const [initial] = useState(() => parseAddress(new URL(location.href), PROJECTS_DATA, GAME_ANALYSES));
  const [page, setPage] = useState(initial.page);
  const { locale, setLocale } = useLocale(initial.locale);

  usePageTracking(page);
  useEffect(() => {
    const url = pageAddress(new URL(location.href), page, locale);
    if (location.href !== url.href) history.replaceState(history.state, '', url);
  }, [page, locale]);

  // 遷移音はここで一度だけ鳴らす。ヘッダーからの章移動には専用の音を使う。
  function navigate(next: Page) {
    soundFX.playPageTurn();
    setPage(next);
  }

  function openWorksListPage() {
    navigate({ kind: 'works-list' });
    window.scrollTo({ top: 0 });
  }

  return {
    page, locale, setLocale, openWorksListPage,
    showMain: () => setPage({ kind: 'main' }),
    openSpecPage: (project: ProjectSpec, play = false, from: WorksOrigin = 'main') =>
      navigate({ kind: 'spec-detail', project, play, from }),
    openIdeaBookPage: (from: WorksOrigin) => navigate({ kind: 'idea-book', from }),
    openProfilePage: (topic: ProfileTopic) => navigate({ kind: 'profile-detail', topic }),
    openInterestPage: (id: InterestIconId) => navigate({ kind: 'interest-detail', id }),
    openAnalysisPage: (id?: string) => navigate({ kind: 'analysis-detail', id }),
  };
}

export type Navigation = ReturnType<typeof useNavigation>;
