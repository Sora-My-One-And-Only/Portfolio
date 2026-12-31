import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 4 枚の格子が着く時刻（132 BPM の、8 分音符ずつ）と、次の拍で爆ぜる時刻・画面を覆いきる時刻 */
const HITS = [0.200, 0.427, 0.654, 0.881], BANG = 1.108, INSIDE = 1.37;
const FRAGMENT = `${HEAD}
const vec4 HITS = vec4(${HITS.map(v => v.toFixed(3)).join(', ')});
const float BANG = ${BANG.toFixed(3)}, BEAT = 0.45455;
const vec3 INK = vec3(0.102, 0.059, 0.200), PAPER = vec3(1.0, 0.992, 0.957);
/** 網点。k が大きいほど、点が大きい */
float dots(vec2 q, float pitch, float k) { vec2 g = fract(turn(0.785) * q / pitch) - 0.5; float r = sqrt(clamp(k, 0.0, 1.0)) * 0.74, px = pixel / pitch; return smoothstep(r + px, r - px, length(g)) * step(0.004, k); }
/** 真ん中へ集まる、くさび形の線 */
float rays(vec2 q, float many, float from, float seed) { float r = length(q), a = atan(q.y, q.x) / TAU * many, id = floor(a), h = hash(vec2(id, seed)), w = abs(fract(a) - 0.5) * TAU / many * r - 0.05 * h * h * max(0.0, r - from * (0.6 + 0.8 * hash(vec2(id, seed + 7.0)))); return smoothstep(pixel, -pixel, w); }
/** とげとげの爆発：縁のまっすぐな、とがった星。1 で縁、0 で真ん中。low は谷の深さで、とげの長さは 1 本ずつ違う */
float star(vec2 q, float many, float low, float seed) { float a = atan(q.y, q.x) / TAU * many + seed, id = mod(floor(a), many), h = 3.14159265 / many, w = abs(fract(a) - 0.5) * 2.0 * h, tip = 0.84 + 0.30 * hash(vec2(id, 3.0)); vec2 n = vec2(low * sin(h), tip - low * cos(h)); return dot(length(q) * vec2(cos(w), sin(w)), n) / (tip * n.x); }
/** 1 枚の格子：左上・右上・左下・右下。x は枠の内側までの深さ、y は、白い余白も入れた札の深さ */
vec2 cell(int i, vec2 q) {
  float h = q.y + 0.02 - 0.10 * q.x, v = (q.x - (i < 2 ? 0.12 : -0.18) * aspect - 0.22 * q.y) * 0.976, inner = min(i < 2 ? h : -h, i == 0 || i == 2 ? -v : v), rim = min(aspect - abs(q.x), 1.0 - abs(q.y));
  return vec2(min(inner - 0.018, rim - 0.034), min(inner, rim + 0.2));
}
/** 標志に、墨の影を付けて重ねる */
vec3 stamp(vec3 under, vec2 q, float far) { float s = max(emblem(q + vec2(-far, far)).a, emblem(q + vec2(-far, far) * 0.5).a); return over(mix(under, INK, s), emblem(q)); }
/** 格子の中：標志へ、だんだん寄っていく */
vec3 inner(int i, vec2 q, float beat) {
  vec4 look = i == 0 ? vec4(-0.26, 0.44, 2.5, 0.10) : i == 1 ? vec4(0.24, 0.62, 2.2, -0.12) : i == 2 ? vec4(-0.42, -0.24, 2.0, -0.08) : vec4(0.10, 0.10, 1.35, 0.06); vec2 seat = i == 0 ? vec2(-0.42 * aspect, 0.50) : i == 1 ? vec2(0.60 * aspect, 0.52) : i == 2 ? vec2(-0.60 * aspect, -0.52) : vec2(0.40 * aspect, -0.50);
  vec3 a = i == 0 ? vec3(0.26, 0.84, 0.94) : i == 1 ? vec3(1.0, 0.42, 0.62) : i == 2 ? vec3(1.0, 0.82, 0.16) : vec3(1.0, 0.58, 0.15), b = i == 0 ? vec3(0.11, 0.53, 0.85) : i == 1 ? vec3(0.76, 0.14, 0.44) : i == 2 ? vec3(1.0, 0.58, 0.12) : vec3(0.91, 0.19, 0.18);
  vec2 o = q - seat; vec3 c = mix(a, b, dots(q, 0.030, 0.10 + 0.62 * length(o * vec2(0.8, 1.0)))); c = mix(c, PAPER, rays(o, 40.0, 0.62, float(i)));
  vec2 z = hub.xy + turn(look.w) * o / (look.z * (1.0 + 0.05 * beat)) + look.xy * hub.z; return stamp(c, z, 0.020 * hub.z);
}
/** 爆ぜたあとの、画面いっぱいの 1 枚。標志は、真ん中で、拍に合わせてはねる */
vec3 bang(vec2 q, float t) {
  vec2 o = q - hub.xy; float f = fract(t / BEAT), fits = min(1.0, 0.36 + 0.60 * aspect), hit = min(1.0, f / 0.06) * exp(-f * 4.6), late = clamp(t / 0.22, 0.0, 1.0); vec3 c = mix(vec3(1.0, 0.58, 0.15), vec3(0.95, 0.33, 0.14), dots(q, 0.032, 0.55 * length(o) - 0.20));
  float s = star(o, 17.0, 0.58, 0.33 * floor(t / BEAT / 2.0)), big = (1.52 + 0.10 * hit) * late * fits; c = mix(c, INK, smoothstep(pixel, -pixel, star(o + vec2(-0.03, 0.03), 17.0, 0.58, 0.33 * floor(t / BEAT / 2.0)) - big - 0.02)); c = mix(c, mix(vec3(1.0, 0.86, 0.22), vec3(1.0, 0.70, 0.13), dots(q, 0.032, 0.75 * length(o) - 0.35)), smoothstep(pixel, -pixel, s - big));
  c = mix(c, PAPER, smoothstep(pixel, -pixel, star(o, 13.0, 0.52, 0.2) - (0.96 + 0.09 * hit) * late * fits)); vec2 z = hub.xy + turn(0.05 * hit) * o / (1.10 + 0.09 * hit); return stamp(c, z, 0.024 * hub.z);
}
void main() {
  ${PLACE}
  float left = 1.0, edge = 0.0; vec2 q = p;
  // 着くとき：斜めに斬れて、上と下へ飛ぶ。向こうに、ページが見える
  if (arrive > 0.0) {
    float run = clamp(arrive / 0.20, 0.0, 1.0), t = clamp((arrive - 0.30) / 0.70, 0.0, 1.0), e = t * t * (1.7 - 0.7 * t); vec2 by = vec2(0.40 * aspect * e + 0.012 * step(0.20, arrive), 2.40 * e + 0.004 * step(0.20, arrive)); vec2 up = p - by, low = p + by; float a = (up.y - 0.34 * up.x / aspect), b = -(low.y - 0.34 * low.x / aspect), px = pixel;
    if (a > -px && a > b) { q = up; left = smoothstep(-px, px, a); edge = smoothstep(0.016 + px, 0.016 - px, a); } else { q = low; left = smoothstep(-px, px, b); edge = smoothstep(0.016 + px, 0.016 - px, b); } edge *= step(p.x / aspect, run * 2.2 - 1.1); if (arrive < 0.20) left = 1.0;
  }
  float t = time - BANG; vec3 c = vec3(0.0);
  if (time < ${INSIDE.toFixed(2)}) {
    c = over(space(p), emblem(p));
    for (int i = 0; i < 4; i++) {
      float at = HITS[i], k = clamp((time - at + 0.11) / 0.11, 0.0, 1.0); if (k <= 0.0) continue; float e = (1.0 - k) * (1.0 - k), s = max(0.0, time - at), shake = k < 1.0 ? 0.0 : exp(-s * 15.0) * cos(s * 58.0); vec2 way = i == 0 ? vec2(-1.0, 0.5) : i == 1 ? vec2(1.0, 0.7) : i == 2 ? vec2(-0.8, -1.0) : vec2(1.0, -0.8);
      vec2 g = turn(0.16 * e * way.x) * (p - way * vec2(aspect, 1.0) * 1.35 * e) / (1.0 + 0.45 * e + 0.012 * shake), d = cell(i, g); if (d.y < -pixel) continue; vec3 one = mix(PAPER, INK, smoothstep(-pixel, pixel, d.x)); if (d.x > 0.010) one = mix(one, inner(i, g, exp(-s * 9.0)), smoothstep(0.014 - pixel, 0.014 + pixel, d.x)); c = mix(c, one, smoothstep(-pixel, pixel, d.y));
    }
  }
  // 次の拍で、標志から、とげとげの爆発が広がって、画面を覆う
  if (t > 0.0) { float grow = clamp(t / 0.25, 0.0, 1.0), R = 0.20 + 4.6 * grow * grow, s = star(q - hub.xy, 15.0, 0.62, 0.0); if (s < R + 0.05) c = mix(mix(c, INK, smoothstep(pixel, -pixel, s - R - 0.035)), bang(q, t), smoothstep(pixel, -pixel, s - R)); }
  c = mix(c, vec3(1.0), edge); color = vec4(c * left, left);
}`;

/**
 * Hi-Fi RUSH へ：宇宙と標志が、漫画の格子に取り込まれる。1、2、3、4 と、拍に合わせて斜めの格子が 1 枚ずつ打ちこまれ、そのたびに標志へ寄り、
 * 次の拍で、標志から黄色い爆発が広がって、画面を覆う。着くと、斜めに斬れて、上下へ飛び、向こうにページが見える。帰りは、この逆
 */
export const HIFI: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.56, opens: 0.62 };
