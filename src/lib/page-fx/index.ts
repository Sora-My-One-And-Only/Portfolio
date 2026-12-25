/**
 * 明かりが割れたあと、ページぜんたいに起きる故障（起こしてよいかは lib/page-stir.ts、きっかけは hooks/usePageStir.ts）。
 * どれも、始まりの姿を触らずに上から重ねるか、印（data-*）を付けるだけにして、remove を呼べば、いつでも元の画面に戻る。
 */
export { draft } from './draft';
export { reach } from './reach';
export { rift } from './rift';
export { rise } from './rise';
export { scrawl } from './scrawl';
export type { PageFx, PageKit, Spot } from './kit';
