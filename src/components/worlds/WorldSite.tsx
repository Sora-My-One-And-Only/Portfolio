import { lazy, Suspense, type ComponentType, type FC, type LazyExoticComponent } from 'react';
import type { WorldId } from '../../lib/worlds';
import { WORLD_SITES, type WorldSiteProps } from './sites';
import { useWorldSounds } from './useWorldSounds';
import { useActiveSection } from '../../hooks/useActiveSection';

const SITES = Object.fromEntries(Object.entries(WORLD_SITES).map(([id, load]) => [id, lazy(load)])) as Record<WorldId, LazyExoticComponent<ComponentType<WorldSiteProps>>>;

const WorldAudio: FC<Pick<WorldSiteProps, 'nav' | 'scroll'> & { world: WorldId }> = ({ world, nav, scroll }) => {
  useWorldSounds(world, useActiveSection(scroll), nav.page.kind === 'main');
  return null;
};

/** 選んだゲームの世界のページ。版面・書体・色・背景・ヘッダーは、世界ごとにまるごと別に作ってある */
export const WorldSite: FC<WorldSiteProps & { world: WorldId }> = ({ world, ...props }) => {
  const Site = SITES[world];
  return <>
    <WorldAudio world={world} nav={props.nav} scroll={props.scroll} />
    <Suspense fallback={null}><Site {...props} /></Suspense>
  </>;
};
