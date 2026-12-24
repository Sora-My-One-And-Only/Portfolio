import type { FC, RefObject } from 'react';
import { StudioMark } from '../common/StudioMark';

/** 抜け出そうとした人には、もっとねじれた姿で会わせる */
const PORTRAITS = [
  new URL('../../assets/illustrations/nightmare-rabbit.webp', import.meta.url).href,
  new URL('../../assets/illustrations/nightmare-rabbit-bent.webp', import.meta.url).href,
];

/**
 * 悪夢の間だけ、表紙のうさぎの代わりにいるもの（絵は、いつものマークを元に GPT で描いた）。
 * 同じ場所・同じ画風（黒 1 色の切り抜き）のまま、形だけがおかしくなっているように見せる。
 * 息をしていて、ときどき、いつものマークに戻りかける（動きは styles/omote-nightmare.css）。
 */
export const NightmareRabbit: FC<{ rabbitRef: RefObject<HTMLDivElement | null>; /** 抜け出そうとした回数 */ tries: number }> = ({ rabbitRef, tries }) => (
  <div ref={rabbitRef} data-near={tries || undefined} className="omote-nightmare w-44 h-44 sm:w-68 sm:h-68 -my-2 sm:-my-4" aria-hidden="true">
    <img src={PORTRAITS[Math.min(tries, PORTRAITS.length - 1)]} alt="" width={900} height={900} draggable={false} />
    <StudioMark className="omote-nightmare-mask" />
  </div>
);
