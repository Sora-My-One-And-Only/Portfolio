import type { FC, ReactNode, RefObject } from 'react';
import type { Runner, SceneSpec, Staged } from '../../lib/scene/runner';
import type { WorldId } from '../../lib/worlds';
import { PageStage, type StageViews } from '../layout/PageStage';
import { SceneBackdrop } from './SceneBackdrop';
import type { WorldSiteProps } from './sites';

/** どの世界のページにも要る骨組み：背景の景色と、専用ページの切り替え。ヘッダーと章は、世界ごとに作ったものを渡す */
export const WorldShell: FC<WorldSiteProps & {
  id: WorldId;
  spec: SceneSpec | Staged;
  /** 専用ページを開いている間、景色が止まっている場所（章の番号） */
  still: number;
  runner?: RefObject<Runner | null>;
  header: ReactNode;
  views?: StageViews;
  children: ReactNode;
}> = ({ nav, scroll, id, spec, still, runner, header, views, children }) => (
  <div className={`world world-${id}`}>
    <SceneBackdrop spec={spec} still={nav.page.kind === 'main' ? null : still} runner={runner} />
    {header}
    <PageStage nav={nav} scroll={scroll} views={views}>{children}</PageStage>
  </div>
);
