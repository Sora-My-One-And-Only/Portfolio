import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 画面が、赤い絵の具で塗りつぶされる時刻 */
const INSIDE = 1.45;
const FRAGMENT = `${HEAD}
const float INSIDE = ${INSIDE.toFixed(2)};
/** 太い筆のひとはけ。a から b へ、半分の太さ w、進み k（0〜1）、s は筆ごとの違い。返すのは、塗られているか・筆の中の位置（-1〜1）・筆の先からの距離・根もとからの距離 */
vec4 stroke(vec2 p, vec2 a, vec2 b, float w, float k, float s) {
  if (k <= 0.0) return vec4(0.0, 0.0, -1.0, 0.0);
  vec2 d = b - a; float whole = length(d); d /= whole; vec2 r = p - a; float u = dot(r, d), v = dot(r, vec2(-d.y, d.x)); v += 0.05 * sin(u / whole * 3.1416 + s);
  // 毛の束ごとに、進む速さと、残る長さが違う
  float lane = v / w, tuft = 0.62 * noise(vec2(lane * 5.0 + s * 7.0, s)) + 0.38 * noise(vec2(lane * 17.0 + s * 3.0, s + 5.0)), tip = k * (whole + 0.62) - 0.52 * tuft, side = w * (0.93 + 0.09 * noise(vec2(u * 2.6, s * 11.0 + sign(v)))) - abs(v);
  float on = smoothstep(0.0, 0.008, side) * smoothstep(0.0, 0.020, tip - u) * smoothstep(-0.02, 0.02, u + 0.10 * tuft); return vec4(on, lane, tip - u, u);
}
/** 赤い絵の具の肌：毛のすじに沿った、明るい所と、溝 */
vec3 red(float lane, float u, float s) {
  float h = 0.55 * noise(vec2(lane * 13.0 + s * 9.0, u * 0.9 + s)) + 0.45 * noise(vec2(lane * 41.0 + s * 4.0, u * 1.7)), g = noise(vec2(lane * 74.0 + s, u * 2.2 + s * 3.0));
  vec3 c = mix(vec3(0.40, 0.012, 0.016), vec3(0.79, 0.070, 0.052), h); c = mix(c, vec3(0.94, 0.24, 0.17), smoothstep(0.72, 0.95, g) * 0.42); return c * (0.80 + 0.30 * smoothstep(0.10, 0.40, g));
}
/** 画面を端から端まで塗る、4 回の筆。k は進み、back なら向きが逆。上から順に、右へ、左へ */
vec4 fill(vec2 p, float k, float s) {
  vec4 sum = vec4(0.0); float wide = aspect + 0.35;
  for (int i = 3; i >= 0; i--) { float f = float(i), go = ease(0.0, 1.0, (k * 1.46 - f * 0.15) / 1.0), y = 0.80 - f * 0.535, way = mod(f + s, 2.0) < 0.5 ? 1.0 : -1.0; vec4 one = stroke(p, vec2(-wide * way, y - 0.10 * way), vec2(wide * way, y + 0.10 * way), 0.335, go, f + 2.0 + s * 5.0); if (one.x > sum.w) sum = vec4(one.y, one.w, f + s * 5.0, one.x); }
  return sum;
}
void main() {
  ${PLACE}
  if (time >= INSIDE) {
    vec4 f = fill(p, 2.0, 0.0), out_ = fill(p, arrive, 1.0); float a = 1.0 - out_.w; vec3 c = red(f.x, f.y, f.z);
    // ぬぐう筆の先には、押された絵の具が、盛り上がってたまる
    color = vec4(c * a, a); return;
  }
  vec2 c = hub.xy; float z = hub.z, one = ease(0.05, 0.42, time), two = ease(0.36, 0.74, time);
  // 宇宙も標志も、まだ乾いていない絵の具：筆が通ると、毛のすじの形に、引きずられる
  vec4 a = stroke(p, c + vec2(1.55, 1.25) * z * 1.15, c - vec2(1.55, 1.25) * z * 1.15, z * 0.46, one, 1.0), b = stroke(p, c + vec2(-1.55, 1.10) * z * 1.15, c + vec2(1.55, -1.10) * z * 1.15, z * 0.46, two, 4.0);
  vec2 da = normalize(vec2(-1.55, -1.25)), db = normalize(vec2(1.55, -1.10)), q = p; float ha = noise(vec2(a.y * 9.0 + 3.0, 1.0)), hb = noise(vec2(b.y * 9.0 + 8.0, 2.0));
  q -= db * b.x * min(max(b.z, 0.0) * 0.55, 0.75) * (0.35 + 0.9 * hb); q -= da * a.x * min(max(a.z, 0.0) * 0.55, 0.75) * (0.35 + 0.9 * ha);
  vec3 col = over(space(q), emblem(q));
  // 引きずった分だけ、赤が混ざる
  float white = smoothstep(0.35, 0.9, luma(col)); col = mix(col, red(a.y, a.w, 1.0), a.x * (0.80 + 0.20 * ha) * (1.0 - 0.42 * white) * smoothstep(0.0, 0.16, a.z)); col = mix(col, red(b.y, b.w, 4.0) * 1.05, b.x * (0.84 + 0.16 * hb) * (1.0 - 0.30 * white) * smoothstep(0.0, 0.14, b.z));
  float all = (time - 0.70) / (INSIDE - 0.72); if (all > 0.0) { vec4 f = fill(p, all, 0.0); col = mix(col, red(f.x, f.y, f.z), max(f.w, ease(0.94, 1.0, all))); }
  color = vec4(col, 1.0);
}`;

/**
 * 師父：太い筆が、標志の上を、斜めに 1 回、交わるように、もう 1 回。まだ乾いていない宇宙と標志は、毛のすじの形に引きずられて、赤が混ざる。
 * 続けて 4 回、横に掃くと、画面は、赤い絵の具でいっぱいになる。その絵の具を、逆向きの筆で、ぬぐい取ると、ページが見える
 */
export const SIFU: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.65, opens: 0.95 };
