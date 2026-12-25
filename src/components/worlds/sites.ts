import type { ComponentType } from 'react';
import type { Navigation } from '../../hooks/useNavigation';
import type { SectionScroll } from '../../hooks/useSectionScroll';
import type { WorldId } from '../../lib/worlds';

export interface WorldSiteProps {
  nav: Navigation;
  scroll: SectionScroll;
  /** 標志の画面へ戻る */
  onLeave: () => void;
}

/** 世界ごとのページ。どれも大きいので、その世界に入るときにだけ読みこむ */
export const WORLD_SITES: Record<WorldId, () => Promise<{ default: ComponentType<WorldSiteProps> }>> = {
  strand: () => import('./strand/StrandSite'),
  cyber: () => import('./cyber/CyberSite'),
  portal: () => import('./portal/PortalSite'),
  outer: () => import('./outer/OuterSite'),
  well: () => import('./well/WellSite'),
  ring: () => import('./ring/RingSite'),
  sky: () => import('./sky/SkySite'),
  kratos: () => import('./kratos/KratosSite'),
  pair: () => import('./pair/PairSite'),
  rift: () => import('./rift/RiftSite'),
  rebirth: () => import('./rebirth/RebirthSite'),
  rescue: () => import('./rescue/RescueSite'),
  last: () => import('./last/LastSite'),
};
