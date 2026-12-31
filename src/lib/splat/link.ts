import type { SplatWord } from '../../content/world-words/splat';
import { touchable } from '../touch';

/** 広い版面の条件。world-splat-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
type Rgb = [number, number, number];
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
/** 墨の色の組（明るい墨には黒い字、濃い墨には白い字を載せる）。はじめの 1 組は、標志と同じ色。作品を替えると、壁じゅうの墨が、その作品の組に替わる */
export const PAIRS = ([['#f4ec1c', '#4a20f0'], ['#c3f02c', '#8a12c9'], ['#ffa31a', '#1746e6'], ['#ff8fc4', '#0b6b4f'], ['#35ead0', '#c4124e']] as const).map(([a, b]) => ({ a, b, light: rgb(a), deep: rgb(b) }));
/** 画面の部品と、うしろの壁とのやりとり。部品が書き、壁が毎コマ読む */
export const link = {
  /** 作品：見せている番号（墨の色の組も、これで決まる）と、押した所（画面の上の px。そこから色が広がる） */ work: 0, from: null as [number, number] | null,
  /** 分析：見せている番号 */ tale: 0,
  /** 連絡先：ボタンを指している */ call: false,
};
/** 場面に隠した彩蛋：墨の中を泳ぐ耳・読めない看板・回る水まき・着地の印・チョコの兔の、耳から／しっぽから・審判 */
export type Egg = 'fin' | 'sign' | 'spray' | 'beacon' | 'ears' | 'tail' | 'judge';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
/** x・y は、話すものの頭の上（壁の上の px） */
export interface Line { egg: Egg; word: SplatWord; x: number; y: number }
export const say = (line: Line | null) => eggs.say(line);
