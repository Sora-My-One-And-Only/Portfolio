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
  ghost: () => import('./ghost/GhostSite'),
  astro: () => import('./astro/AstroSite'),
  persona: () => import('./persona/PersonaSite'),
  nier: () => import('./nier/NierSite'),
  zelda: () => import('./zelda/ZeldaSite'),
  xvi: () => import('./xvi/XviSite'),
  dive: () => import('./dive/DiveSite'),
  arc: () => import('./arc/ArcSite'),
  scarlet: () => import('./scarlet/ScarletSite'),
  ryza: () => import('./ryza/RyzaSite'),
  walk: () => import('./walk/WalkSite'),
  gta6: () => import('./gta6/Gta6Site'),
  rdr2: () => import('./rdr2/Rdr2Site'),
  wilds: () => import('./wilds/WildsSite'),
  siege: () => import('./siege/SiegeSite'),
  sifu: () => import('./sifu/SifuSite'),
  ori: () => import('./ori/OriSite'),
  doctor: () => import('./doctor/DoctorSite'),
  dmc: () => import('./dmc/DmcSite'),
  arcane: () => import('./arcane/ArcaneSite'),
  control: () => import('./control/ControlSite'),
  fallout: () => import('./fallout/FalloutSite'),
  miside: () => import('./miside/MisideSite'),
  mgs: () => import('./mgs/MgsSite'),
  splat: () => import('./splat/SplatSite'),
  hifi: () => import('./hifi/HifiSite'),
  mario: () => import('./mario/MarioSite'),
  kirby: () => import('./kirby/KirbySite'),
  forest: () => import('./forest/ForestSite'),
  pt: () => import('./pt/PtSite'),
};
