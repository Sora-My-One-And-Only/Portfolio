import type { Uniforms } from '../finale/gl';

/** 1 コマ分の時刻 */
export interface Moment {
  /** 標志を押してからの秒数。ページの用意ができるまでは、進み続けて待つ */
  time: number;
  /** 0 は世界の入口の中、1 はページが開ききった所 */
  arrive: number;
  /** 着き始めた時刻。まだなら null */
  since: number | null;
}

/** 1 つの世界へ入るまでの道のり。絵は 1 枚のシェーダーで描き、表紙から、途切れずに、その世界のページへつなぐ */
export interface Passage {
  fragment: string;
  /** 表紙が、もうどこにも見えなくなる時刻（秒）。ここでページを入れ替える */
  inside: number;
  /** ページの用意ができていても、これより早くは着かない（秒） */
  soonest: number;
  /** 着き始めてから、開ききるまで（秒） */
  opens: number;
  load?: (gl: WebGL2RenderingContext) => Record<string, WebGLTexture>;
  uniforms?: (put: Uniforms, gl: WebGL2RenderingContext, now: Moment) => void;
}
