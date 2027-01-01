import { compactGraphics } from '../lib/graphics';
import type { ProjectSpec } from './works/types';
import { ARCANE_CHRONICLE } from './works/arcane-chronicle';
import { SUNDERPLATE } from './works/sunderplate';
import { DESTINY_BREAKER } from './works/destiny-breaker';
import { LEVEL_BUILDER } from './works/level-builder';
import { GS_PARTICLE_STUDIO } from './works/gs-particle-studio';

export type { ProjectSpec } from './works/types';

const lite = compactGraphics();
function card(project: ProjectSpec, preview: URL): ProjectSpec {
  return lite ? { ...project, fullImage: project.image, image: preview.href } : project;
}

/** 縦の長さが画像で決まる欄は、読み込み前にも表紙の分だけ場所を空ける。 */
export function cardSize(project: ProjectSpec) {
  if (project.id === ARCANE_CHRONICLE.id) return lite ? { width: 640, height: 380 } : { width: 1376, height: 816 };
  if (!lite && project.id === SUNDERPLATE.id) return { width: 1560, height: 878 };
  return lite ? { width: 640, height: 360 } : { width: 1344, height: 756 };
}

// 先頭の作品から順にトップページにも掲載する。
export const PROJECTS_DATA: ProjectSpec[] = [
  card(ARCANE_CHRONICLE, new URL('../assets/compact/cards/arcane-chronicle.webp', import.meta.url)),
  card(SUNDERPLATE, new URL('../assets/compact/cards/sunderplate.webp', import.meta.url)),
  card(DESTINY_BREAKER, new URL('../assets/compact/cards/destiny-breaker.webp', import.meta.url)),
  card(LEVEL_BUILDER, new URL('../assets/compact/cards/level-design.webp', import.meta.url)),
  card(GS_PARTICLE_STUDIO, new URL('../assets/compact/cards/boss-behavior.webp', import.meta.url)),
];
