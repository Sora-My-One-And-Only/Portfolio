import type { ProjectSpec } from './works/types';
import { ARCANE_CHRONICLE } from './works/arcane-chronicle';
import { SUNDERPLATE } from './works/sunderplate';
import { DESTINY_BREAKER } from './works/destiny-breaker';
import { LEVEL_BUILDER } from './works/level-builder';
import { GS_PARTICLE_STUDIO } from './works/gs-particle-studio';

export type { ProjectSpec } from './works/types';

/** 縦の長さが画像で決まる欄は、読み込み前にも表紙の分だけ場所を空ける。 */
export function cardSize(project: ProjectSpec) {
  if (project.id === ARCANE_CHRONICLE.id) return { width: 1376, height: 816 };
  if (project.id === SUNDERPLATE.id) return { width: 1560, height: 878 };
  return { width: 1344, height: 756 };
}

// 先頭の作品から順にトップページにも掲載する。
export const PROJECTS_DATA: ProjectSpec[] = [
  ARCANE_CHRONICLE,
  SUNDERPLATE,
  DESTINY_BREAKER,
  LEVEL_BUILDER,
  GS_PARTICLE_STUDIO,
];
