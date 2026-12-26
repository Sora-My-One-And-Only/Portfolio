import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 AMBER = vec3(1.0, 0.60, 0.22), BLUE = vec3(0.38, 0.86, 1.0), WARM = vec3(1.0, 0.80, 0.52);
/** 星 1 つ分の升 */
const float CELL = 0.34;
vec2 star(vec2 id) { return (id + 0.5 + 0.62 * (vec2(hash(id + 3.1), hash(id + 71.7)) - 0.5)) * CELL; }
/** a から b へ、grown（0〜1）まで伸びた線までの距離 */
float bar(vec2 p, vec2 a, vec2 b, float grown) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, grown)); }
/** 星と、星をつなぐ線。x は芯、y はにじみ。線は、標志から外へ、順に伸びていく */
vec2 chart(vec2 p, float now) {
  vec2 home = floor(p / CELL), sum = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 id = home + vec2(x, y), s = star(id); float from = 0.06 + length(s - hub.xy) * 0.30, up = ease(from, from + 0.18, now);
    if (up <= 0.0) continue;
    float big = 0.010 + 0.009 * hash(id + 5.0), far = length(p - s); sum += vec2(smoothstep(pixel, -pixel, far - big * up), 0.5 * up * exp(-far * far * 900.0));
    float grown = clamp((now - from - 0.10) / 0.30, 0.0, 1.0); if (grown <= 0.0) continue;
    for (int k = 0; k < 2; k++) { if (hash(id + 13.0 + float(k) * 7.0) < 0.36) continue; float d = bar(p, s, star(id + (k == 0 ? vec2(1.0, 0.0) : vec2(0.0, 1.0))), grown); sum += vec2(smoothstep(pixel, -pixel, d - 0.0042), 0.22 * exp(-d * 60.0)); }
  }
  return min(sum, vec2(1.0, 0.9));
}
/** 扉の石。何重もの輪が彫ってある */
vec3 slab(vec2 p) {
  vec2 q = p - hub.xy; float r = length(q), a = atan(q.y, q.x), c = 0.0;
  for (int i = 0; i < 6; i++) { float at = 0.98 + 0.07 * mod(float(i), 3.0) + 0.48 * floor(float(i) / 3.0), open = step(-0.55, sin(a * (1.0 + mod(float(i), 2.0)) + float(i) * 2.1)); c += open * (smoothstep(0.006 + pixel, 0.006, abs(r - at)) * -0.55 + smoothstep(0.005 + pixel, 0.005, abs(length(q + vec2(0.0, 0.010)) - at)) * 0.16); }
  return mix(vec3(0.075, 0.106, 0.125), vec3(0.168, 0.222, 0.258), uv.y) * (1.0 + c);
}
/** 宇宙が、標志ごと、石の扉に彫られた星の地図へ変わっていく */
vec3 door(vec2 p) {
  float far = length(p - hub.xy); vec4 e = emblem(p); vec3 c = over(space(p), e);
  if (time <= 0.0) return c;
  float hard = ease(0.0, 0.34, time - 0.52 - far * 0.16), blue = ease(0.0, 0.16, time - 1.12 - far * 0.26); vec3 tone = mix(AMBER, BLUE, blue); vec2 lines = chart(p, time);
  float shape = luma(e.rgb) * 1.25 + 0.10 * e.a; lines *= 1.0 - 0.9 * e.a;
  c = mix(c, slab(p) * (1.0 - 0.5 * e.a) + tone * shape * 0.95, hard);
  float front = exp(-pow((time - 1.18 - far * 0.26) * 9.0, 2.0));
  return c + tone * (lines.x * (0.85 - 0.35 * luma(c)) + lines.y * 0.55) * (1.0 + 0.8 * front);
}
void main() {
  ${PLACE}
  float part = arrive > 0.0 ? pow(ease(0.0, 0.94, arrive), 1.25) * (aspect + abs(hub.x) + 0.12) : 0.0, side = p.x < hub.x ? -1.0 : 1.0, gap = abs(p.x - hub.x) - part;
  if (part > 0.0 && gap < 0.0) {
    // 扉のすき間：下のページがそのまま見える。縁の近くだけ、朝の光がにじむ
    float leak = exp(gap * 7.0) * 0.30 * (1.0 - arrive); color = vec4(WARM * leak, 0.0); return;
  }
  vec3 c = door(vec2(p.x - side * part, p.y));
  // 合わせ目の溝と、開いていく扉の厚み（朝の光を受ける）
  float seam = ease(0.95, 1.12, time); c *= 1.0 - 0.75 * seam * smoothstep(0.012, 0.002, gap) * step(part, 0.001);
  if (part > 0.0) { float thick = 0.055 * ease(0.0, 0.25, arrive); if (gap < thick) c = mix(vec3(0.42, 0.33, 0.24), vec3(0.13, 0.15, 0.17), gap / thick); else c += WARM * 0.10 * exp(-(gap - thick) * 9.0); }
  color = vec4(c, 1.0);
}`;

/**
 * ゼルダ：宇宙の星が、細い線で次々につながり、宇宙ごと、石の扉に彫られた星の地図だったと分かる。
 * 線は、標志から外へ、橙から青に変わり、扉が左右へ開くと、朝の大地が見える
 */
export const ZELDA: Passage = { fragment: FRAGMENT, inside: 1.5, soonest: 1.95, opens: 1.2 };
