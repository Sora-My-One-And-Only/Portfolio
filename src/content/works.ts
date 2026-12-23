import type { ProjectSpec } from './works/types';
import { ARCANE_CHRONICLE } from './works/arcane-chronicle';
import { SUNDERPLATE } from './works/sunderplate';
import { DESTINY_BREAKER } from './works/destiny-breaker';
import { LEVEL_BUILDER } from './works/level-builder';
import { GS_PARTICLE_STUDIO } from './works/gs-particle-studio';

export type { ProjectSpec } from './works/types';

// 先頭の作品から順にトップページにも掲載する。
export const PROJECTS_DATA: ProjectSpec[] = [
  ARCANE_CHRONICLE,
  SUNDERPLATE,
  DESTINY_BREAKER,
  LEVEL_BUILDER,
  GS_PARTICLE_STUDIO,
];
