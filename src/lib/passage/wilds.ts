import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 SUN = vec3(1.0, 0.86, 0.58), BOLT = vec3(0.66, 0.64, 1.0);
/** 丸いかたまりを、すき間なく並べたもの。1 が、かたまりのてっぺん、0 が、間の谷 */
float lobe(vec2 q) {
  vec2 i = floor(q), f = fract(q); float d = 4.0; for (int n = 0; n < 9 + int(min(0.0, time)); n++) { vec2 g = vec2(n % 3 - 1, n / 3 - 1), o = g + 0.12 + 0.76 * vec2(hash(i + g), hash(i + g + 57.0)) - f; d = min(d, dot(o, o)); }
  return max(0.0, 1.0 - 1.25 * d);
}
/** もくもくした砂の厚み。大きなかたまりの上に、小さなかたまりが載る */
float puff(vec2 q) { q += 0.36 * vec2(noise(turn(0.6) * q * 1.4), noise(turn(1.1) * q * 1.4 + 9.0)); return 0.46 * lobe(q) + 0.27 * lobe(turn(0.7) * q * 2.3 + 3.0) + 0.14 * lobe(turn(1.9) * q * 5.1 + 7.0) + 0.09 * noise(turn(0.9) * q * 13.0); }
/** 雷が光ってから、消えるまで。1 秒に 2 回までにし、画面ぜんたいは白くしない */
float spark(float at) { float t = time - at; return t < 0.0 ? 0.0 : smoothstep(0.0, 0.03, t) * exp(-t * 6.5); }
float glow(vec2 p) { vec2 a = p - vec2(0.48 * aspect, 0.15), b = p - vec2(-0.55 * aspect, 0.30); return spark(0.58) * exp(-dot(a, a) * 1.7) + spark(1.08) * exp(-dot(b, b) * 1.7); }
float bolt(vec2 p, float at, float x, float seed) {
  float t = time - at; if (t < 0.0 || t > 0.42) return 0.0;
  float bend = x + 0.34 * (noise(vec2(p.y * 1.9, seed)) - 0.5) + 0.12 * (noise(vec2(p.y * 7.0, seed + 3.0)) - 0.5) + 0.04 * (noise(vec2(p.y * 23.0, seed + 5.0)) - 0.5), d = abs(p.x - bend);
  return (smoothstep(0.011, 0.002, d) + 0.42 * exp(-d * 22.0)) * exp(-t * 9.0);
}
/** 砂の壁の 1 枚。high の高さまで立ちのぼっている。through は、うしろの雷が透ける強さ */
vec4 wall(vec2 p, float high, float size, vec2 flow, vec3 deep, vec3 lit, float through) {
  vec2 q = p * size + flow; if (p.y > high + 0.70 / size) return vec4(0.0); float n = puff(q), up = puff(q + vec2(0.07, 0.12)), edge = high + (n - 0.50) * 0.95 / size - p.y, a = smoothstep(0.0, 0.07, edge);
  float light = clamp((n - up) * 1.5 + 0.95 * n - 0.10 + 0.22 * exp(-max(0.0, edge) * 3.0), 0.0, 1.0); return vec4((mix(deep, lit, light) + BOLT * glow(p) * (0.18 + 1.1 * n) * through) * a, a);
}
/** いちばん手前の砂。画面をふさいだあと、金色の日が差して、真ん中から晴れていく */
vec4 last(vec2 p) {
  float high = mix(-2.3, 2.4, ease(0.50, 1.44, time)), open = arrive; vec2 c = vec2(0.22 * aspect, -0.06), o = (p - c) / (1.0 + 0.95 * open) + c, flow = vec2(time * 1.10 + open * 1.5, 3.0 - time * 0.10);
  vec4 one = wall(o, high, 0.92, flow, vec3(0.330, 0.180, 0.075), vec3(0.930, 0.660, 0.310), 0.22); if (open <= 0.0) return one;
  float n = puff(o * 0.92 + flow), far = length((p - c) / vec2(max(1.0, aspect), 1.0)), left = 0.05 + 0.95 * n + 0.66 * far - 1.85 * ease(0.0, 1.0, open), a = smoothstep(0.0, 0.26, left);
  vec3 sand = one.rgb / max(one.a, 0.001); sand = mix(sand, sand * 0.72 + SUN * 0.36, ease(0.0, 0.42, open)) + SUN * 0.30 * smoothstep(0.34, 0.0, left) * ease(0.0, 0.2, open);
  return vec4(sand, 1.0) * a * (1.0 - ease(0.80, 1.0, open));
}
void main() {
  ${PLACE}
  // 手前から描き、ふさがった所は、うしろを描かない
  vec4 near = last(p); if (time >= ${(1.5).toFixed(2)}) { color = near; return; } if (near.a > 0.996) { color = vec4(near.rgb, 1.0); return; }
  vec4 mid = wall(p, mix(-2.2, 1.9, ease(0.22, 1.30, time)), 1.25, vec2(time * 0.66, 27.0), vec3(0.135, 0.074, 0.066), vec3(0.720, 0.455, 0.235), 0.55); vec3 c = vec3(0.0);
  if (mid.a < 0.996) {
    float k = ease(0.0, 0.95, time);
    // 宇宙ごと、風に押されて、砂の色に染まっていく
    c = space(p + vec2(0.10 * k * k, 0.0)); c = mix(c, vec3(luma(c)) * vec3(1.25, 0.80, 0.46) + vec3(0.115, 0.066, 0.034), 0.85 * k);
    // 標志は、砂まじりの風に削られて、横の筋になって流れていく
    float line = noise(vec2(p.y * 30.0, 4.0)) * 0.66 + noise(vec2(p.y * 84.0, 9.0)) * 0.34, pull = k * k * (0.10 + 2.0 * line * line), sum = 0.0; vec4 m = vec4(0.0);
    for (int i = 0; i < 8; i++) { float s = float(i) / 7.0, w = 1.0 - 0.72 * s * min(1.0, k * 4.0); m += w * emblem(p + vec2(pull * s, 0.016 * k * sin(p.x * 7.0 + time * 8.0))); sum += w; }
    m /= sum; m.rgb = mix(m.rgb, m.a * vec3(0.95, 0.70, 0.36), 0.55 * ease(0.25, 0.9, time)); c = over(c, m * (1.0 - ease(0.85, 1.25, time)));
    // 地平から、砂の壁が 3 枚、だんだん近く、明るくなりながら、立ちのぼる。間に、雷が落ちる
    c = over(c, wall(p, mix(-2.0, 1.9, ease(0.02, 1.10, time)), 1.75, vec2(time * 0.36, 11.0), vec3(0.052, 0.038, 0.070), vec3(0.430, 0.285, 0.255), 0.85));
    c += BOLT * 1.15 * (bolt(p, 0.58, 0.48 * aspect, 2.0) + bolt(p, 1.08, -0.55 * aspect, 8.0));
  }
  c = over(c, mid); float fly = 0.0; for (int i = 0; i < 2; i++) { float f = float(i); fly += (0.55 - 0.18 * f) * smoothstep(0.78, 0.98, noise(vec2(p.x * (0.8 + 0.5 * f) + time * (5.5 + 3.0 * f), p.y * (58.0 + 30.0 * f) + f * 7.0))); } c += vec3(0.80, 0.52, 0.24) * fly * 0.55 * ease(0.03, 0.40, time);
  color = vec4(over(c, near), 1.0);
}`;

/**
 * モンスターハンターワイルズ：風が吹きはじめ、標志は、砂に削られて、横の筋になって流れていく。地平から、雷をはらんだ砂の壁が、宇宙ごと呑みこんで立ちのぼる。
 * 画面が砂でふさがると、金色の日が差し、真ん中から晴れて、岩棚の向こうに、青い空と草原が見える
 */
export const WILDS: Passage = { fragment: FRAGMENT, inside: 1.5, soonest: 1.7, opens: 1.05 };
