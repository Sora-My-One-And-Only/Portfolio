import { touchable } from '../touch';

/** 画面の部品と、うしろの海報とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const deck = {
  /** 作品：いまの落下地点（整数がちょうど正面。間は小数） */
  at: 0,
  /** ゲーム分析：星図で選んだ星 */
  star: 0,
};
export type Egg = 'pilot' | 'ship' | 'rabbit' | 'flag';
export const { touch, onTouch, say, said, watchLine } = touchable<Egg>();

/** 支援を呼ぶときの、方向の並び。飾りなので、打つ必要はない */
export type Way = 'u' | 'd' | 'l' | 'r';
export const CODES: Record<string, Way[]> = {
  about: ['u', 'd', 'r'], works: ['d', 'd', 'u', 'r'], analysis: ['l', 'r', 'u'], contact: ['u', 'u', 'd', 'l'],
  intro: ['u', 'r', 'd', 'd'], qa: ['l', 'r', 'l', 'u'], playlog: ['d', 'l', 'd', 'u', 'r'], skills: ['r', 'd', 'l', 'u'],
};
/** 番号から決まる並び（作品と記事） */
export const codeOf = (n: number, long = 5): Way[] => Array.from({ length: long }, (_, i) => 'udlr'[Math.floor(Math.abs(Math.sin((n + 1) * 12.9898 + i * 78.233) * 43758.5453)) % 4] as Way);
