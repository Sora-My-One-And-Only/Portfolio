import type { Uniforms } from '../finale/gl';
import { calm } from '../stage/egg';
import { seamAt, type Side } from './pair-ground';

/**
 * 表紙の布の景色は、じつは、舞台の幕：左右のうさぎ（pair-dolls.ts）が、縫い目の糸を 1 本ずつ引き抜くと、
 * 引いた側の裾だけがめくれ、2 本とも抜けると、両側へ開いて、うしろの画用紙（pair-crayon.ts）が見える
 */

/** 裾がめくれる幅（上の端・下の端。画面の幅の半分に対する割合） */
const FLAP = [0.05, 0.40];

/** 幕を寄せる計算。閉じている間は、景色は、元のまま（同じ色）になる */
export const CURTAIN = `/** 幕：x は左、y は右。tug は裾を引かれた分、loose は糸が抜けた高さ、wide は開いた分、tie は束ねた所の [幅, 高さ, 上の広がり, 裾の広がり] */
uniform vec2 tug, loose;
uniform float wide;
uniform vec4 tie;
uniform sampler2D drawing;
/** 布が、横にどれだけ詰まっているか。詰まった所では、細かい模様を、早めに薄くする */
float dense = 1.0;
/** 高さ y での、窓の端から、幕の内側の縁までの長さ。full は、縫ってあるときの長さ */
float hung(float full, float y, float pulled) {
  float bunch = tie.x + tie.z * smoothstep(tie.y, 1.15, y) + tie.w * smoothstep(tie.y, -1.15, y);
  return max(0.01, mix(full - pulled * aspect * mix(${FLAP[1].toFixed(2)}, ${FLAP[0].toFixed(2)}, smoothstep(-1.0, 0.6, y)), bunch, wide));
}
/** 幕のうしろの画用紙。四つに折った跡が残っている。gap は、左右の幕の縁からの距離 */
vec3 sheet(vec2 at, vec2 p, vec2 gap) {
  vec3 c = vec3(0.985, 0.963, 0.908) * (1.0 + 0.010 * sin(p.x * 2.3 + 0.9) * cos(p.y * 1.7));
  vec3 fold = vec3(p.x + 0.012 * p.y, p.y - 0.10 - 0.008 * p.x, 0.0);
  for (int n = 0; n < 2; n++) c *= 1.0 + 0.026 * (step(0.0, fold[n]) * 2.0 - 1.0) * exp(-abs(fold[n]) * 13.0) - 0.055 * exp(-abs(fold[n]) * 240.0);
  vec4 wax = textureLod(drawing, at, 0.0);
  c = c * (1.0 - wax.a) + wax.rgb;
  // 布の落とす陰は、灰色ではなく、布の色を返した、暖かい茶色
  vec2 near = exp(-max(gap, 0.0) * 8.0);
  return c * mix(vec3(1.0), vec3(0.62, 0.50, 0.40), near.x) * mix(vec3(1.0), vec3(0.62, 0.50, 0.40), near.y);
}
`;

/** main の中で、境目からの距離 off が決まったあとに置く。布の上の、もとの場所を探して、p と off を書き換える */
export const GATHER = `float real = off, cover = 1.0, lit = 1.0;
  vec2 hem = vec2(0.0), seen = p;
  bool open = tug.x + tug.y + wide > 0.001;
  if (open) {
    vec2 full = vec2(aspect + seam, aspect - seam), far = vec2(aspect + p.x, aspect - p.x);
    hem = vec2(hung(full.x, p.y, tug.x), hung(full.y, p.y, tug.y)) - far;
    bool left = hem.x > hem.y;
    float inner = left ? hem.x : hem.y, whole = left ? full.x : full.y, reach = left ? far.x : far.y, shown = inner + reach;
    cover = smoothstep(-pixel, pixel, inner);
    // 引かれているだけの間は、縁に近いほど詰まる。開いたら、どこも同じだけ詰まる
    float r = shown / whole, k = clamp(reach / shown, 0.0, 1.0), f = mix(r * k + (1.0 - r) * k * k * k, k, wide);
    dense = max(1.0, mix(r + 3.0 * (1.0 - r) * k * k, 1.0, wide) / r);
    float gather = clamp((dense - 1.0) * 0.32, 0.0, 1.0), wave = f * TAU * 6.0 + 0.5 * p.y;
    f += gather * 0.42 * sin(wave) / (TAU * 6.0);
    lit = (1.0 - gather * (0.30 - 0.30 * cos(wave))) * (1.0 + gather * 0.12 * pow(max(0.0, cos(wave - 0.5)), 6.0));
    // 縁は、折り返して縫ってある
    lit *= 1.0 - 0.30 * smoothstep(0.004, 0.0, abs(inner - 0.016)) - 0.22 * exp(-max(inner, 0.0) * 70.0);
    p.x = left ? f * whole - aspect : aspect - f * whole;
    off = (p.x - seam) / sqrt(1.0 + lean * lean);
    off = left ? min(off, -0.0001) : max(off, 0.0001);
  }`;

/** main の中で、布を塗り終わったあと、縫い目の糸を描く前に置く */
export const UNVEIL = `if (open) {
    c = mix(sheet(uv, seen, -hem), c * lit, cover);
    p = seen;
    off = real;
  }`;

/** 動き方。どれも、0 から 1 へ */
export const EASE = {
  /** 重い布が、行きすぎて、戻る */
  bounce: (k: number) => 1 - Math.exp(-7.5 * k) * (Math.cos(8 * k) + 0.94 * Math.sin(8 * k)),
  /** よいしょ、よいしょと、3 回に分けて */
  heave: (k: number) => { const n = Math.floor(k * 3), f = Math.min(1, (k * 3 - n) / 0.7); return Math.min(1, (n + f * f * (3 - 2 * f)) / 3); },
  smooth: (k: number) => k * k * (3 - 2 * k),
};
/** 頼んだ瞬間から、決まった時間をかけて、目当てまで動く値。動きを減らす設定では、すぐに着く */
export function tween() {
  let from = 0, goal = 0, since = 0, span = 1, ease = EASE.smooth;
  const at = (now: number) => { const k = calm ? 1 : Math.min(1, Math.max(0, (now - since) / span)); return k === 1 ? goal : from + (goal - from) * ease(k); };
  return {
    at,
    aim(next: number, now: number, seconds: number, how = EASE.smooth, wait = 0) {
      if (next === goal) return;
      from = at(now); goal = next; since = now + wait; span = seconds; ease = how;
    },
    /** 途中を飛ばして、その値にする */
    set(value: number) { from = goal = value; },
  };
}

/** 幕の、いまの形。長さは、画面の点 p と同じ */
export interface Hanging { tug: readonly [number, number]; laced: readonly [number, number]; wide: number; tie: readonly [number, number, number, number] }
export const SHUT: Hanging = { tug: [0, 0], laced: [0, 0], wide: 0, tie: [0.2, 0, 0, 0] };

/** 糸が抜けた高さ。0 なら、下の端まで縫ってあり、1 なら、上の端まで抜けている */
export const looseAt = (laced: number) => (laced > 0 ? -1.06 + 2.12 * laced : -9);

export function hang(put: Uniforms, gl: WebGL2RenderingContext, { tug, laced, wide, tie }: Hanging) {
  gl.uniform2f(put('tug'), ...tug);
  gl.uniform2f(put('loose'), looseAt(laced[0]), looseAt(laced[1]));
  gl.uniform1f(put('wide'), wide);
  gl.uniform4f(put('tie'), ...tie);
}

const smoothstep = (from: number, to: number, x: number) => EASE.smooth(Math.min(1, Math.max(0, (x - from) / (to - from))));
/** 高さ y での、幕の内側の縁の、横の位置（シェーダーの hung と同じ形） */
export function hemAt(y: number, side: Side, { tug, wide, tie }: Hanging, aspect: number, chapter: number) {
  const full = aspect - side * seamAt(y, chapter), pulled = tug[side < 0 ? 0 : 1];
  const flap = pulled * aspect * (FLAP[1] + (FLAP[0] - FLAP[1]) * smoothstep(-1, 0.6, y));
  const bunch = tie[0] + tie[2] * smoothstep(tie[1], 1.15, y) + tie[3] * smoothstep(tie[1], -1.15, y);
  return side * (aspect - (full - flap + (bunch - full + flap) * wide));
}
