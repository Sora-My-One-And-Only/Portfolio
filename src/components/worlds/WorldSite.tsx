import { lazy, Suspense, type FC } from 'react';
import type { WorldId } from '../../lib/worlds';
import { WORLD_SITES, type WorldSiteProps } from './sites';

const SITES = { strand: lazy(WORLD_SITES.strand), cyber: lazy(WORLD_SITES.cyber) } satisfies Record<WorldId, unknown>;

/** 選んだゲームの世界のページ。版面・書体・色・背景・ヘッダーは、世界ごとにまるごと別に作ってある */
export const WorldSite: FC<WorldSiteProps & { world: WorldId }> = ({ world, ...props }) => {
  const Site = SITES[world];
  return <Suspense fallback={null}><Site {...props} /></Suspense>;
};
