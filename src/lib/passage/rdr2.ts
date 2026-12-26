import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 INK = vec3(0.047, 0.027, 0.027), RED = vec3(0.769, 0.078, 0.106), HOT = vec3(0.910, 0.063, 0.094);
/** 狙いを定める 6 か所（画面の割合と、大きさ）。最後の 1 つは、標志の真ん中 */
const vec3 AIM[6] = vec3[6](vec3(-0.58, 0.50, 0.17), vec3(0.52, 0.60, 0.15), vec3(0.76, -0.20, 0.19), vec3(-0.28, -0.66, 0.16), vec3(-0.80, -0.14, 0.18), vec3(0.0, 0.0, 0.40));
const float FIRST = 0.36, EACH = 0.100, CRACK = 1.02, STRIPS = 7.0;
float fill(float d) { return smoothstep(-pixel, pixel, d); }
float born(int i) { return FIRST + float(i) * EACH; }
/** 筆のひと払い。x に沿って -1 から 1 まで、k の割合だけ引かれている */
float slash(vec2 q, float k, float seed, float size) {
  float w = 0.135 * (1.0 - 0.62 * pow(min(1.0, abs(q.x)), 2.0)) * (0.72 + 0.56 * noise(vec2(q.x * 5.0, seed))) - 0.05 * smoothstep(0.35, 1.0, q.x) * noise(vec2(q.y * 46.0, seed + q.x));
  return fill((w - abs(q.y + 0.05 * sin(q.x * 2.6 + seed))) * size) * fill((mix(-1.12, 1.06, k) + 0.12 * noise(vec2(q.y * 30.0, seed)) - q.x) * size) * step(-1.0, q.x);
}
/** 死の眼：宇宙が赭色に褪せ、版木に彫った線になる。そこへ、赤い × が、続けざまに付く */
vec3 sheet(vec2 p) {
  float k = ease(0.0, 0.42, time); vec2 kick = vec2(0.0); for (int i = 0; i < 6; i++) { float t = time - born(i); if (t > 0.0) kick += vec2(sin(float(i) * 2.4), cos(float(i) * 1.7)) * 0.011 * exp(-t * 16.0); }
  vec2 o = hub.xy + (p - hub.xy + kick) / (1.0 + 0.075 * k); vec3 c = space(o); float l = pow(clamp(luma(c) * 1.5, 0.0, 1.0), 0.62), far = length(p / vec2(max(1.0, aspect), 1.0));
  // 明るい所ほど太い、横の彫り跡
  float ridge = abs(fract(o.y * 46.0 + 1.6 * noise(o * vec2(2.2, 5.0))) - 0.5) * 2.0, tone = clamp(l * 1.25 + 0.34 - 0.42 * far * far, 0.02, 1.0), on = smoothstep(-0.10, 0.10, tone - ridge * 0.92);
  vec3 old = mix(vec3(0.150, 0.070, 0.030), mix(vec3(0.62, 0.33, 0.10), vec3(0.96, 0.74, 0.38), smoothstep(0.35, 1.0, l)), on); c = mix(c, old, k); c = over(c, emblem(o));
  // 回数を、組み立てるときには分からない形で書く（分かると、6 回ぶん書き下されて、組み立てに何秒もかかる）
  for (int i = 0; i < 6 + int(min(0.0, time)); i++) { float t = time - born(i); if (t <= 0.0) continue; float size = AIM[i].z * min(1.0, 0.35 + aspect * 0.55); vec2 at = i < 5 ? vec2(AIM[i].x * aspect, AIM[i].y) : hub.xy, q = (p - at) / size; if (max(abs(q.x), abs(q.y)) > 1.3) continue; float lean = 0.16 * sin(float(i) * 3.7); c = mix(c, HOT, max(slash(turn(0.80 + lean) * q, t / 0.065, float(i), size), slash(turn(-0.76 + lean) * q, (t - 0.055) / 0.065, float(i) + 7.0, size))); }
  return c;
}
/** 木目に沿った、割れ目の線 */
float jag(float x) { return 0.13 * (noise(vec2(x * 1.9, 3.0)) - 0.5) + 0.075 * (noise(vec2(x * 7.0, 8.0)) - 0.5) + 0.030 * (noise(vec2(x * 31.0, 2.0)) - 0.5); }
/** 横に裂いた、紙の帯の境目 */
float tear(float i, float x) { return -1.0 + i * 2.0 / STRIPS + 0.10 * (noise(vec2(x * 2.3 + i * 13.0, i)) - 0.5) + 0.035 * (noise(vec2(x * 15.0, i * 5.0)) - 0.5); }
void main() {
  ${PLACE}
  if (time < ${(1.42).toFixed(2)}) {
    // 最後の 1 発が、版木を、上下 2 枚に割る
    float reach = (time - CRACK + 0.05) * 26.0, wide = 1.75 * pow(clamp((time - CRACK) / 0.38, 0.0, 1.0), 2.3), gap = max(wide, 0.014 * clamp((reach - abs(p.x - hub.x)) * 2.0, 0.0, 1.0)); vec3 c = RED;
    vec2 a = turn(-0.09 * wide) * (p - hub.xy - vec2(0.0, gap)), b = turn(0.07 * wide) * (p - hub.xy + vec2(0.0, gap)); float up = a.y - jag(a.x), down = jag(b.x) - b.y;
    // 上と下のどちらか、近いほうだけを描く（sheet を呼ぶ所を 1 つにして、組み立てを短くする）
    bool whole = gap <= 0.0, over_ = up > down; float side = whole ? 9.0 : max(up, down);
    if (side > -pixel) c = mix(c, mix(INK, sheet(whole ? p : (over_ ? a : b) + hub.xy), fill(side - 0.012 * min(1.0, wide * 9.0))), fill(side));
    color = vec4(c, 1.0); return;
  }
  if (arrive <= 0.0) { color = vec4(RED, 1.0); return; }
  // 赤い紙は、横に裂けて、左右へ 1 枚おきに抜けていく。その向こうは、同じ赤の空
  vec4 sum = vec4(0.0);
  for (float i = 0.0; i < STRIPS; i++) {
    float way = mod(i, 2.0) < 0.5 ? 1.0 : -1.0, go = clamp(arrive * 1.42 - 0.42 * hash(vec2(i, 5.0)), 0.0, 1.0); vec2 q = p - vec2(way * go * go * (2.0 * aspect + 0.7), 0.0);
    float low = i < 0.5 ? 9.0 : q.y - tear(i, q.x), high = i > STRIPS - 1.5 ? 9.0 : tear(i + 1.0, q.x) - q.y, end = aspect + 0.30 + 0.16 * noise(vec2(q.y * 9.0, i)) + 0.07 * noise(vec2(q.y * 60.0, i)) - abs(q.x), d = min(min(low, high), end); float on = fill(d); sum = vec4(mix(INK, RED, fill(d - 0.009)) * on, on) + sum * (1.0 - on);
  }
  color = sum;
}`;

/**
 * レッド・デッド・リデンプション 2：狙いを定めると、時間がゆっくりになり、宇宙は赭色に褪せて、版木に彫った絵になる。赤い × が、続けざまに 6 つ付き、
 * 最後の 1 つで、版木が木目に沿って割れる。中は一面の赤。その紙が横に裂けて抜けると、同じ赤の空に、日が沈みかけている
 */
export const RDR2: Passage = { fragment: FRAGMENT, inside: 1.42, soonest: 1.65, opens: 0.95 };
