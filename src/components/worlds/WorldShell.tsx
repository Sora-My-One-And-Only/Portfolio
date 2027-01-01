import type { CSSProperties, FC, ReactNode, RefObject } from 'react';
import { FRONT_WORKS } from '../../content/front-page';
import type { Runner, SceneSpec, Staged } from '../../lib/scene/runner';
import type { WorldId } from '../../lib/worlds';
import { PageStage, type StageViews } from '../layout/PageStage';
import type { PageCut } from '../layout/SubPageTransition';
import { SceneBackdrop } from './SceneBackdrop';
import type { WorldSiteProps } from './sites';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ページに出す作品の数。作品の章を画面に留めておく長さは、CSS が、この数から決める（作品を足しても、書き直さなくていい） */
const COUNT = { '--works': FRONT_WORKS.length } as CSSProperties;

/** どの世界のページにも要る骨組み：背景の景色と、専用ページの切り替え。ヘッダーと章は、世界ごとに作ったものを渡す */
export const WorldShell: FC<WorldSiteProps & {
  id: WorldId;
  spec: SceneSpec | Staged;
  /** 専用ページを開いている間、景色が止まっている場所（章の番号） */
  still: number;
  runner?: RefObject<Runner | null>;
  header: ReactNode;
  /** 章が縦に流れていく世界か（彩蛋の押す所の、出し方が変わる。styles/world-eggs.css） */
  flows?: boolean;
  views?: StageViews;
  /** この世界だけの、ページの入れ替わり方 */
  cut?: PageCut;
  children: ReactNode;
}> = ({ nav, scroll, id, spec, still, runner, header, flows, views, cut, children }) => (
  <div className={`world world-${id}${flows ? ' world-flows' : ''}`} style={COUNT}>
    <SceneBackdrop spec={spec} still={nav.page.kind === 'main' ? null : still} runner={runner} />
    {header}
    <PageStage nav={nav} scroll={scroll} views={views} cut={calm ? undefined : cut}>{children}</PageStage>
  </div>
);
