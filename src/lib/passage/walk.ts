import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 CREAM = vec3(0.945, 0.910, 0.835), RED = vec3(0.755, 0.205, 0.035), YELLOW = vec3(0.955, 0.785, 0.270), BLUE = vec3(0.180, 0.370, 0.640), LIGHT = vec3(-0.45, 0.62, 0.64);
/** 手で切り抜いたような、いびつな円。ふちまでの距離（中は負） */
float disc(vec2 q, float r, float seed) { float a = atan(q.y, q.x); return length(q) - r * (1.0 + 0.030 * sin(a * 3.0 + seed) + 0.016 * sin(a * 7.0 + seed * 2.3) + 0.008 * sin(a * 13.0 + seed * 5.1)); }
/** 丸い棒 1 本 */
vec3 tube(vec3 c, vec2 p, vec2 a, vec2 b, float r, vec3 tint) {
  vec2 ab = b - a; float k = clamp(dot(p - a, ab) / max(1e-5, dot(ab, ab)), 0.0, 1.0); vec2 o = (p - a - ab * k) / max(r, 1e-4); float d = length(o), light = dot(vec3(o, sqrt(max(0.0, 1.0 - d * d))), LIGHT);
  return mix(c, tint * (0.42 + 0.66 * max(0.0, light)), step(0.002, r) * smoothstep(pixel, -pixel, (d - 1.0) * r));
}
/** 腰から足まで、膝を曲げた 1 本の足 */
vec3 limb(vec3 c, vec2 p, vec2 hip, vec2 foot, float slack, float side, float r) {
  vec2 d = foot - hip; float l = length(d), h = l * slack; vec2 knee = (hip + foot) * 0.5 + side * h * vec2(-d.y, d.x) / max(l, 1e-4);
  return tube(tube(c, p, hip, knee, r, CREAM), p, knee, foot, r, CREAM);
}
/** 足を下ろした所に生まれる、色の付いた踏み石 */
vec3 stone(vec3 c, vec2 p, vec2 at, float r, float born, float seed, vec3 tint) {
  float k = clamp((time - born) / 0.26, 0.0, 1.0), pop = 1.0 - pow(1.0 - k, 3.0) + 0.34 * k * (1.0 - k); if (k <= 0.0) return c;
  vec2 q = (p - at) / vec2(1.0, 0.36); float side = disc(q + vec2(0.0, 0.16 * r), r * pop, seed), top = disc(q, r * pop, seed);
  c = mix(c, tint * 0.50, smoothstep(pixel, -pixel, min(side, top) * 0.4)); return mix(c, tint * (0.90 + 0.14 * q.y / r), smoothstep(pixel, -pixel, top * 0.4));
}
void main() {
  ${PLACE}
  float far = length(vec2(aspect, 1.0)), z = hub.z;
  // 足の裏：最後の 1 歩が、画面の上へ下りてくる。着くと、また持ち上がって、行ってしまう
  float k = clamp((time - 0.70) / 0.62, 0.0, 1.0), wide = (0.075 + far * 1.16 * k * k * k) * (1.0 - 0.28 * arrive); vec2 left = vec2(hub.x - 0.34, -0.80), sole = mix(left + vec2(0.0, 0.10 * ease(0.0, 0.3, k)), vec2(0.0), ease(0.0, 0.85, k)) + vec2(0.30 * arrive, (far * 0.84 + 1.12) * arrive);
  vec2 s = p - sole; float d = disc(s, wide, 1.7), on = step(0.001, k) * smoothstep(pixel, -pixel, d), inner = disc(s, wide * 0.80, 1.7), shadow = 0.42 * step(0.001, k) * smoothstep(0.42 * min(1.0, wide), 0.0, d);
  vec3 skin = YELLOW * (0.86 + 0.16 * dot(s / wide, vec2(-0.5, 0.8))); skin = mix(skin, YELLOW * 1.07, 0.55 * smoothstep(pixel * 2.0, -pixel * 2.0, inner)); skin = mix(skin, YELLOW * 0.72, smoothstep(0.012 * wide + pixel, 0.012 * wide - pixel, abs(inner)));
  if (arrive > 0.0 || k >= 1.0) { float a = on + (1.0 - on) * shadow * 0.7 * (1.0 - arrive); color = vec4(skin * on, a); return; }

  // 立ち上がる → 1 歩目 → こちらをまたいでいく
  float up = ease(0.03, 0.30, time) + 0.10 * sin(3.1416 * clamp((time - 0.16) / 0.24, 0.0, 1.0)), one = ease(0.36, 0.64, time), over2 = k * k, big = 1.0 + 0.42 * one + 2.6 * over2, land = exp(-max(0.0, time - 0.64) * 16.0) * step(0.64, time);
  vec2 body = hub.xy + vec2(0.10 * one - 0.34 * over2, 0.40 * z * up + 0.26 * one + 0.06 * sin(3.1416 * one) + 2.7 * over2 - 0.035 * land); float tilt = 0.10 * sin(3.1416 * one) - 0.12 * over2;
  vec2 right = mix(vec2(hub.x + 0.34, -0.80), vec2(hub.x + 0.66, -0.90), one) + vec2(0.0, 0.26 * sin(3.1416 * one)), hipL = body + turn(-tilt) * vec2(-0.44, -0.56) * z * big, hipR = body + turn(-tilt) * vec2(0.36, -0.64) * z * big;
  vec3 c = space(p + vec2(0.0, 0.022 * land + 0.03 * one * (1.0 - one)));
  c = stone(c, p, vec2(hub.x - 0.34, -0.83), 0.25, 0.20, 0.6, RED); c = stone(c, p, vec2(hub.x + 0.34, -0.83), 0.22, 0.24, 2.9, YELLOW); c = stone(c, p, vec2(hub.x + 0.66, -0.93), 0.34, 0.60, 4.4, BLUE);
  float thick = 0.042 * ease(0.0, 0.08, time) * mix(1.0, big, 0.75); vec2 footL = mix(hipL, k > 0.0 ? sole : left, k > 0.0 ? 1.0 : ease(0.0, 0.24, time)), footR = mix(hipR, right, ease(0.03, 0.27, time));
  c = limb(c, p, hipL, footL, 0.05 + 0.24 * ease(0.0, 0.3, k), -1.0, thick); c = limb(c, p, hipR, footR, 0.05 + 0.20 * sin(3.1416 * one), 1.0, thick);
  if (k <= 0.0) c = tube(c, p, footL - vec2(0.03, 0.0), footL + vec2(0.03, 0.0), thick * 1.35, RED); c = tube(c, p, footR - vec2(0.03, 0.0), footR + vec2(0.04, 0.0), thick * 1.35, RED);
  c = over(c, emblem(hub.xy + turn(tilt) * (p - body) / big));
  c *= 1.0 - shadow; color = vec4(mix(c, skin, on), 1.0);
}`;

/**
 * Big Walk：標志が、長い 2 本の足を出して立ち上がり、色の付いた踏み石を踏んで、こちらへ歩いてくる。最後の 1 歩は、見ている人の真上に下りて、いびつな丸い足の裏が、画面を埋める。
 * 着くと、足がひょいと持ち上がって先へ行ってしまい、海辺の道で、友だちが手を振っている
 */
export const WALK: Passage = { fragment: FRAGMENT, inside: 1.36, soonest: 1.5, opens: 0.95 };
