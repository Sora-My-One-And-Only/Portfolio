import { NOISE } from './kit';

/**
 * ELDEN RING の世界で、場面から場面へ通りすぎる、金色の霧。gapAt は、画面の場所 at の、霧の縁からの距離で、正の所は、もう次の場面。
 * 場面の上に重ねる絵（ring-eggs.ts）も、同じ霧に隠れる
 */
export const RING_GAP = `
float gapAt(vec2 at, float t) {
  vec2 p = (at * 2.0 - 1.0) * vec2(aspect, 1.0);
  return t * 1.36 - 0.18 - (fbm(vec2(p.x * 1.1 + clock * 0.03, p.y * 1.7 - clock * 0.05)) * 0.62 + 0.38 * at.y);
}`;

/**
 * 重ねる絵の塗り。ふつうの絵のほかに、掛ける色（tint）の 1 つを負にすると、別の塗りになる：
 * 赤が負なら、ほかの世界の兔の、青白い幻影。緑が負なら、その色 1 色の、やわらかい塊（土ぼこり）。青が負なら、足すだけの光
 */
export const RING_VEIL = `
  if (ink.r < 0.0) {
    float light = -dot(c.rgb, vec3(0.42, 0.46, 0.12));
    float wisp = 0.62 + 0.52 * fbm(uv * vec2(aspect, 1.0) * 26.0 - vec2(0.0, clock * 0.7));
    c = vec4((vec3(0.74, 0.83, 0.86) * light * 1.7 + vec3(0.16, 0.20, 0.21) * c.a) * wisp, c.a * 0.30 * wisp);
  } else if (ink.g < 0.0) {
    c = vec4(ink.r, -ink.g, ink.b, 1.0) * c.a;
  } else if (ink.b < 0.0) {
    c = vec4(vec3(ink.r, ink.g, -ink.b) * c.a, 0.0);
  }
  float passed = smoothstep(-0.09, 0.09, gapAt(uv, mixing));
  c *= arriving > 0.5 ? passed : 1.0 - passed;`;
export const RING_VEIL_NEEDS = `
uniform float clock, mixing, arriving;
${NOISE}${RING_GAP}`;

/** RING_VEIL の、色の渡し方 */
export const ghost = (glow: number) => [-glow, -glow, -glow] as const;
export const smoke = (r: number, g: number, b: number) => [r, -g, b] as const;
export const shine = (r: number, g: number, b: number) => [r, g, -b] as const;
