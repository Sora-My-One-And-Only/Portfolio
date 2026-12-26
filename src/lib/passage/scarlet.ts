import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 LOW = vec3(0.945, 0.957, 0.973), HIGH = vec3(0.776, 0.808, 0.851), RED = vec3(0.878, 0.129, 0.106), EMBER = vec3(1.0, 0.478, 0.110), HOT = vec3(1.0, 0.878, 0.627);
/** 60 度の切れ目の向きと、それに直角な向き */
const vec2 ALONG = vec2(0.5, 0.8660254), ACROSS = vec2(0.8660254, -0.5);
/** 三角の網のます目：x は、辺で 0・真ん中で 1、yz は番号 */
vec3 cell(vec2 p, float s) { vec2 q = vec2(p.x - p.y * 0.57735, p.y * 1.1547) / s, id = floor(q), f = fract(q); float up = step(1.0, f.x + f.y); vec3 b = up > 0.5 ? vec3(1.0 - f.x, 1.0 - f.y, f.x + f.y - 1.0) : vec3(f.x, f.y, 1.0 - f.x - f.y); return vec3(min(b.x, min(b.y, b.z)) * 3.0, id.x * 2.0 + up, id.y); }
/** 着いた先の表紙と同じ、白い霧 */
vec3 haze(vec2 p) { vec2 e = (p - vec2(0.2 * aspect, 0.0)) / 1.24; return mix(mix(LOW, HIGH, smoothstep(0.0, 1.0, p.y * 0.5 + 0.5)), vec3(1.0), exp(-dot(e, e))); }
/** 上から飛んできて、標志に挿さる 5 本の線 */
vec3 cords(vec3 c, vec2 p) {
  float foot = hub.y + hub.z * 0.34;
  for (int i = 0; i < 5; i++) {
    float n = float(i) - 2.0, u = clamp((1.04 - p.y) / (1.04 - foot), 0.0, 1.0), at = 0.05 + 0.055 * abs(n) + 0.02 * float(i % 2), tip = ease(at, at + 0.30, time) * 1.02, wide = mix(0.0075, 0.0125, float((i * 3) % 5) / 4.0);
    float mid = mix(hub.x + n * 0.40 + 0.10 * sin(n * 2.1), hub.x + n * hub.z * 0.115, u * u * (3.0 - 2.0 * u)) + 0.035 * sin(u * 7.0 + n * 2.0 + time * 4.0) * (1.0 - u) * u * 2.0, d = abs(p.x - mid) * 0.92, on = step(p.y, 1.04) * step(foot, p.y) * smoothstep(tip, tip - 0.01, u) * step(0.001, tip);
    float pulse = exp(-pow((fract(u * 0.9 - time * 1.6 + n * 0.17) - 0.5) * 5.0, 2.0)) * ease(0.36, 0.52, time);
    c += EMBER * exp(-d * 34.0) * on * 0.30; c = mix(c, mix(RED, EMBER, smoothstep(wide, 0.0, d)) + HOT * pulse * 0.6 * smoothstep(wide * 0.7, 0.0, d), on * smoothstep(wide + pixel, wide - pixel, d));
  }
  return c;
}
/** 裂ける前の画面 */
vec3 before(vec2 p) { vec4 mine = emblem(p); mine.rgb *= 1.0 + 0.30 * ease(0.40, 0.58, time); return over(cords(space(p), p), mine); }
void main() {
  ${PLACE}
  vec2 q = p - hub.xy; float d = dot(q, ACROSS), side = d < 0.0 ? -1.0 : 1.0, far = aspect * 0.8660254 + 0.55 + length(hub.xy), rip = ease(0.62, 1.20, time), half_ = far * 1.10 * pow(rip, 1.7), slip = 0.05 * ease(0.56, 0.66, time) + 0.42 * pow(rip, 1.4);
  // 着く：白い霧が、三角のます目ごとに、切れ目から外へ縮んで消える
  float seen = 1.0; if (arrive > 0.0) { if (arrive >= 1.0) { color = vec4(0.0); return; } vec3 t = cell(q, 0.17); float k = (arrive * 1.75 - 0.42 * hash(t.yz) - 0.55 * abs(d) / far) / 0.55; seen = smoothstep(k - 0.02, k + 0.02, t.x + 0.0001); }
  float near = abs(d) - half_; vec3 c = haze(p);
  if (near > 0.0) {
    vec2 from = p - side * (ACROSS * half_ + ALONG * slip); vec3 t = cell(from - hub.xy, 0.105), kept = before(from);
    // 切り口に近います目から、小さくなって、霧にほどける
    float k = clamp((0.62 * rip + 0.26 * hash(t.yz) * step(0.001, rip) - near * 1.15 / max(0.001, rip + 0.12) * 0.62) / 0.30, 0.0, 1.0); kept += (RED * 0.9 + EMBER * 0.4) * exp(-near * 26.0) * ease(0.50, 0.66, time);
    c = mix(c, kept, k <= 0.0 ? 1.0 : smoothstep(k - 0.03, k + 0.03, t.x));
  }
  // はじめに走る、赤い線
  float a = dot(q, ALONG), lead = 1.0 - ease(0.44, 0.62, time) * 2.0; c = mix(c, mix(RED, HOT, 0.35), smoothstep(0.0045 + pixel, 0.0045 - pixel, abs(abs(d) - half_)) * step(lead * (far + 0.5), a) * (1.0 - ease(0.95, 1.15, time)));
  color = vec4(c * seen, seen);
}`;

/**
 * SCARLET NEXUS：上から 5 本の赤い線が飛んできて、標志に挿さり、光が通る。60 度の赤い線が画面を走り、宇宙も標志も、その線で 2 つに裂けて、すれちがいながら離れていく。
 * 切り口は三角のかけらになってほどけ、間から白い霧があふれる。着くと、霧が三角のます目ごとに消えて、同じ霧の中に立つうさぎたちが見える
 */
export const SCARLET: Passage = { fragment: FRAGMENT, inside: 1.24, soonest: 1.5, opens: 0.85 };
