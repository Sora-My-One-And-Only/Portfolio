import type { Uniforms } from '../finale/gl';
import type { Seat } from './landing';

/** 1 コマ分の時刻 */
export interface Moment {
  /** 標志を押してからの秒数。ページの用意ができるまでは、進み続けて待つ */
  time: number;
  /** 0 は世界の入口の中、1 はページが開ききった所 */
  arrive: number;
  /** 着き始めた時刻。まだなら null */
  since: number | null;
  /** ページから入口へ戻る、はじめの半分か（arrive が 1 から 0 へ減っていく間） */
  leaving: boolean;
  /** いま見えているページの標志の場所。touches のない道のりと、標志が見えていないときは null */
  seat: Seat | null;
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
  /** 飛んでいるものが、ページの標志に重なる所（arrive）。書くと、それまでページの標志を隠し、ここで入れ替える（landing.ts） */
  touches?: number;
  load?: (gl: WebGL2RenderingContext) => Record<string, WebGLTexture>;
  /** 読みこんでいる絵がそろったか。書かなければ、待たない */
  prepared?: () => boolean;
  uniforms?: (put: Uniforms, gl: WebGL2RenderingContext, now: Moment) => void;
}
