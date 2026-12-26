import { ramp, type Moment } from './runner';

/**
 * 花の丘の絵（rebirth-hill.webp）を、画面のどこに置くか。景色のシェーダーと、丘に立つ彩蛋が、同じ場所を使う。
 * 長さは、画面の点 p（真ん中が 0、高さの半分が 1）
 */
export interface Hill {
  left: number;
  /** 画面の真ん中から、絵の下の端まで（下向きが正） */
  base: number;
  tall: number;
  aspect: number;
}

/** 絵の横幅は、高さの 1.6 倍。花の咲く辺りでは、横幅が 7.1 m にあたる */
const WIDE = 1.6, SPAN = 7.1;

/** 丘の沈みぐあい（0 で見え、1 で沈みきる） */
export const sinkOf = (chapter: number) => 1.25 * ramp(chapter, 0.05, 0.95);

/** 広い画面では幅いっぱいに、狭い画面では剣が右わきに見えるように置く */
export function hillOf({ aspect, chapter }: Moment): Hill {
  const sink = sinkOf(chapter) * 1.75;
  if (aspect > 1.2) {
    const tall = Math.max(2, aspect * 1.25);
    return { tall, left: -tall * 0.8, base: 1.26 + sink, aspect };
  }
  return { tall: 1.36, left: aspect * 0.7 - 1.36 * 1.272, base: (aspect >= 0.7 ? 1 : 0.9) + sink, aspect };
}

/** 彩蛋の立つ所の組。広い画面・正方形に近い窓・狭い画面で、題名や帯に重ならない所が違う */
export const sizeOf = ({ aspect }: Hill) => (aspect > 1.2 ? 'wide' : aspect > 0.8 ? 'square' : 'slim');

/** 画面の点 p が、丘の絵のどこかを返す GLSL。花だけが、風にゆれる */
export const ON_HILL = `uniform vec3 hillside;
vec2 onHill(vec2 p) {
  vec2 q = vec2(p.x - hillside.x, p.y + hillside.y) / vec2(hillside.z * ${WIDE}, hillside.z);
  q.x += 0.0022 * sin(clock * 1.1 + q.x * 34.0 + q.y * 9.0) * smoothstep(0.30, 0.05, q.y);
  return q;
}`;
export const hillside = ({ left, base, tall }: Hill): [number, number, number] => [left, base, tall];

/** 丘の上の、物が立つ道すじ（手前の花の、すぐうしろ）。絵の中の横の位置と、地面の高さ（どちらも 0〜1） */
const RIDGE = [[0, 0.04], [0.07, 0.056], [0.143, 0.067], [0.215, 0.086], [0.287, 0.101], [0.357, 0.108], [0.43, 0.118], [0.5, 0.143], [0.571, 0.169], [0.642, 0.177], [0.685, 0.172], [0.727, 0.162], [0.784, 0.149], [0.841, 0.133], [0.898, 0.108], [0.955, 0.072], [1, 0.045]];

/** 丘の上の点が、画面のどこに見えるか（左下が (0, 0)、右上が (1, 1)）。x は絵の中の横の位置、up は地面からの高さ（m） */
export function onRidge({ left, base, tall, aspect }: Hill, x: number, up = 0): [number, number] {
  const k = Math.max(1, RIDGE.findIndex(([at]) => at >= x)), [[x0, y0], [x1, y1]] = [RIDGE[k - 1], RIDGE[k]];
  const y = y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  return [((left + x * tall * WIDE) / aspect + 1) / 2, (y * tall - base + 1) / 2 + up * metre({ tall })];
}
/** 丘の上の 1 m が、画面の高さの何倍に見えるか */
export const metre = ({ tall }: Pick<Hill, 'tall'>) => tall * WIDE / SPAN / 2;
/** 絵の中の横の位置のうち、画面に見えている範囲 */
export const acrossOf = ({ left, tall, aspect }: Hill): [number, number] => [(-aspect - left) / (tall * WIDE), (aspect - left) / (tall * WIDE)];
