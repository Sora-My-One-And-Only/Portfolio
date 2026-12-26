import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 DEEP = vec3(0.055, 0.075, 0.250), NAVY = vec3(0.105, 0.165, 0.470), AZURE = vec3(0.160, 0.420, 0.810), SKY = vec3(0.560, 0.780, 0.940), CREAM = vec3(1.0, 0.970, 0.880), GOLD = vec3(0.930, 0.720, 0.330);
/** 明るさを、水粉の 5 色に分ける */
vec3 gouache(float t) {
  float w = clamp(fwidth(t) * 0.7, 0.003, 0.05); vec3 c = mix(DEEP, NAVY, smoothstep(0.20 - w, 0.20 + w, t)); c = mix(c, AZURE, smoothstep(0.42 - w, 0.42 + w, t));
  c = mix(c, SKY, smoothstep(0.62 - w, 0.62 + w, t)); c = mix(c, GOLD, smoothstep(0.785 - w, 0.785 + w, t)); return mix(c, CREAM, smoothstep(0.805 - w, 0.805 + w, t));
}
/** 夏の入道雲：もこもこの玉を、外側から順に塗り重ねる。着くと、真ん中から外へ、よけていく。w は、おおい */
vec4 thunderhead(vec2 q, float far) {
  vec4 c = vec4(0.0);
  for (int i = 0; i < 44; i++) {
    float n = float(43 - i), k = sqrt((n + 0.5) / 44.0), a = n * 2.39996, born = clamp((time - 0.72 - 0.34 * k) / 0.30, 0.0, 1.0), b = 1.0 - born, up = 1.0 - b * b * b + 0.45 * born * b * b, gone = ease(0.0, 1.0, arrive * 1.75 - 0.75 * k);
    float wide = (0.205 + 0.125 * hash(vec2(n, 3.0))) * far * up * (1.0 - gone) * (1.0 + 0.070 * sin(time * 2.1 + n * 1.9)); vec2 o = q - vec2(cos(a), sin(a)) * k * far * (0.50 + 0.50 * up + 0.05 * (time - 1.0) + 1.1 * arrive * arrive); float d = length(o);
    if (wide < 0.002 || d > wide + 0.05) continue;
    d += (noise(o * 8.0 + n * 3.0) - 0.5) * 0.055; float light = dot(o / wide, vec2(-0.40, 0.74)) + (noise(vec2(o.x * 4.0 - o.y * 3.0, o.y * 11.0 + o.x * 5.0) + n) - 0.5) * 0.62;
    vec3 tone = mix(vec3(0.660, 0.815, 0.930), vec3(0.880, 0.940, 0.965), smoothstep(-0.36, -0.33, light)); tone = mix(tone, vec3(1.0, 0.985, 0.925), smoothstep(0.02, 0.05, light)); c = mix(c, vec4(tone, 1.0), smoothstep(wide + pixel, wide - pixel, d));
  }
  return c;
}
void main() {
  ${PLACE}
  vec2 q = p - hub.xy; float r = length(q), far = length(vec2(aspect, 1.0)) + length(hub.xy);
  vec4 cloud = thunderhead(q, far); if (arrive > 0.0) { color = vec4(cloud.rgb * cloud.a, cloud.a); return; }
  // かき混ぜる：真ん中ほど速く回り、だんだん吸いこまれる。宇宙も標志も、伸びて、絵の具の筋になる
  float stir = 9.5 * pow(max(0.0, time - 0.16), 2.1), pull = 1.0 + 3.4 * pow(max(0.0, time - 0.42), 2.0) * exp(-r * 0.55), wet = smoothstep(0.0, 0.16, time * 2.5 - 0.42 - r * 0.72 + (noise(q * 9.0) - 0.5) * 0.30);
  vec2 from = turn(-stir * exp(-r * 1.15) - 0.12 * stir) * q * pull; vec3 raw = space(hub.xy + from), c = raw;
  if (wet > 0.0) { float hair = noise(from * vec2(13.0, 15.0)) * 0.55 + noise(from * 34.0 + 7.0) * 0.45, big = noise(from * 2.3 + 3.0); c = mix(raw, gouache(luma(raw) * 1.1 + (hair - 0.5) * 0.42 + big * 0.62 * ease(0.30, 0.85, time) + 0.10), wet); }
  c = over(c, emblem(hub.xy + from));
  // 釜の口：標志のまわりに、金の輪がひとまわりする
  float turned = fract(atan(q.x, q.y) / TAU + 1.0), ring = hub.z * 1.16, head = ease(0.02, 0.44, time) * 1.02, off = abs(r - ring + 0.010 * sin(turned * TAU * 3.0)), on = smoothstep(head, head - 0.004, turned) * step(0.001, time);
  c = mix(c, GOLD, on * smoothstep(0.0085 + pixel, 0.0085 - pixel, off)); c = mix(c, mix(GOLD, CREAM, 0.55), on * smoothstep(0.0025 + pixel, 0.0025 - pixel, off - 0.001));
  for (int i = 0; i < 5; i++) { float at = i < 4 ? float(i) * 0.25 : min(head, 1.0), a = at * TAU, pop = i < 4 ? ease(at * 0.98, at * 0.98 + 0.10, head) : 1.0 - ease(0.96, 1.0, head); float d = length(q - ring * vec2(sin(a), cos(a))); c = mix(c, GOLD, step(0.001, time) * smoothstep(0.030 * pop + pixel, 0.030 * pop - pixel, d)); c = mix(c, i < 4 ? AZURE : CREAM, step(0.001, time) * smoothstep(0.018 * pop + pixel, 0.018 * pop - pixel, d)); }
  color = vec4(mix(c, cloud.rgb, cloud.a), 1.0);
}`;

/**
 * ライザのアトリエ：標志のまわりに、玉の付いた金の輪がひとまわりして、釜の口になる。中の宇宙も標志も、かき混ぜられて、藍と水色とクリーム色の絵の具の筋に伸び、吸いこまれていく。
 * 釜の底から、夏の入道雲がもくもくとあふれて、画面を埋める。着くと、雲が真ん中からよけて、釜をかき混ぜるうさぎのいる、草の丘が見える
 */
export const RYZA: Passage = { fragment: FRAGMENT, inside: 1.36, soonest: 1.6, opens: 0.95 };
