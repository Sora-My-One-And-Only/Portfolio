import { lazy, Suspense, type ComponentType, type FC, type LazyExoticComponent } from 'react';
import type { WorldId } from '../../lib/worlds';
import { WORLD_SITES, type WorldSiteProps } from './sites';
import { useWorldSounds } from './useWorldSounds';

const SITES = Object.fromEntries(Object.entries(WORLD_SITES).map(([id, load]) => [id, lazy(load)])) as Record<WorldId, LazyExoticComponent<ComponentType<WorldSiteProps>>>;

/** 選んだゲームの世界のページ。版面・書体・色・背景・ヘッダーは、世界ごとにまるごと別に作ってある */
export const WorldSite: FC<WorldSiteProps & { world: WorldId }> = ({ world, ...props }) => {
  const Site = SITES[world];
  useWorldSounds(world, props.scroll.activeNavSection, props.nav.page.kind === 'main');
  return <Suspense fallback={null}><Site {...props} /></Suspense>;
};
