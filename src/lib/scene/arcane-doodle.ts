import type { Pen } from '../../components/worlds/WorldCanvas';
import type { Locale } from '../../content/interface-copy';

/** 余白に隠した落書き（彩蛋）1 つ分の、絵と動き。部品は components/worlds/arcane/ArcaneEgg.tsx */
export interface Doodle {
  /** 1 コマ描く。near は、指されているか */
  draw: (pen: Pen, now: { near: boolean; locale: Locale }) => void;
  /** 押された。box は、押す所の真ん中（章の左上からの px）と、その幅 */
  poke: (box: { x: number; y: number; size: number }) => void;
  /** 鳴らす音（public/audio/worlds/arcane/eggs/）。指されたときに、読んでおく */
  sounds: readonly string[];
}
/** 落書きを作る。calm は、動きを減らす設定か（動かさずに、形だけを変える） */
export type Doodler = (calm: boolean) => Doodle;
/** 魔法のはじける音（eggs/cast）が、鳴り始めてから、いちばん強くなるまで（秒） */
export const CRACK = 0.03;
/** 時計が、いま、その時刻を通り過ぎたか。動きに合わせて、1 度だけ鳴らすのに使う */
export const struck = (before: number, now: number, at: number) => before < at && now >= at;
