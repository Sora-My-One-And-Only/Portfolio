import type { PageCut } from '../../components/layout/SubPageTransition';

/**
 * ページの入れ替わり。水をふくませた広い筆が、紙を左から右へひと払いして、前の文章を連れていく。次の文章は、筆の通った跡から、墨がしみて現れる。
 * 筆の色は、うしろの紙（arcane-paper.ts）が描き、文章は、筆の先と同じ所で、マスクが消していく。どちらも同じ時計と同じ緩急（swing）を使うので、ずれない
 */

/** 払いきるまで（秒）。そのあと、水の跡が乾くまでは DRY */
const OUT = 0.5, DRY = 1.5;
/** 筆の向き。CSS の linear-gradient の角度と同じ決まり（0 が上、時計回り） */
const LEAN = 105;
/** 筆の先のぼかし（払う長さに対する、百分率） */
const SOFT = 7;

/** 手の動き：すっと入って、払い抜ける */
const swing = (t: number) => (t < 0.5 ? 2 * t * t * (0.55 + 0.9 * t) : 1 - (1 - t) ** 1.7 * 1.62) ;
let since = -9999;

/** いまの筆の先（0 が左上の外、1 が右下の外）。乾ききったら null */
export function brushing(): number | null {
  const t = (performance.now() - since) / 1000;
  return t > OUT + DRY ? null : t < OUT ? swing(t / OUT) : 1 + (t - OUT) * 1.5;
}

const wiped = (front: number) => `linear-gradient(${LEAN}deg, rgba(0, 0, 0, 0) ${front - SOFT}%, rgba(0, 0, 0, 1) ${front}%)`;
export const ARCANE_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1 }),
  gone: () => {
    since = performance.now();
    // マスクは、いま見えている画面の分だけ。長いページの全体には掛けない
    return { maskImage: [wiped(0), wiped(100 + SOFT)], maskPosition: `0px ${Math.round(scrollY)}px`, transition: { duration: OUT, ease: swing, maskPosition: { duration: 0 } } };
  },
};

const lean = LEAN * Math.PI / 180;
/** 筆の跡の色。p は画面の px、extent は画面の大きさ。CSS のグラデーションと同じ目もりで測る */
export const SWEEP = `
uniform vec2 sweep;
vec3 swept(vec2 p, vec2 extent) {
  if (sweep.y < 0.0) return vec3(0.0);
  const vec2 way = vec2(${Math.sin(lean).toFixed(4)}, ${(-Math.cos(lean)).toFixed(4)});
  vec2 d = p - extent * 0.5;
  float t = 0.5 + dot(d, way) / dot(extent, abs(way)), across = dot(d, vec2(-way.y, way.x)) / extent.y;
  // 毛の筋は、払う向きに長く伸びる
  float hair = noise(vec2(t * 2.2 + 3.0, across * 17.0)) * 0.6 + noise(vec2(t * 4.6, across * 61.0 + 9.0)) * 0.4;
  float past = sweep.x - t + (hair - 0.5) * 0.075 - 0.01;
  if (past <= 0.0) return vec3(0.0);
  // 先には色がたまり、うしろは水が引いて、乾いていく
  float wet = 0.62 * exp(-past * 34.0) + (0.20 + 0.42 * hair * hair) * exp(-past * 2.7) * smoothstep(1.5, 0.7, past);
  return dye(int(sweep.y), 0.2 + 0.6 * hair) * wet * 0.72;
}
`;
