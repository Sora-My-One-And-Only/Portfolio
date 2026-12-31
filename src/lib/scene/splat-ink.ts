import { NOISE } from '../finale/gl';

/** 墨の光り方。ページの壁・ページの入れ替わり・入るときの絵の、どれも同じ墨に見せるため、ここだけに置く（n は表の向き、y は上） */
export const INK = `
/** 反射に写る、四角い明かり（l：向き、w：横と縦の半分） */
float pane(vec3 r, vec3 l, vec2 w, float soft) {
  vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), l)), v = cross(l, u);
  float d = dot(r, l); vec2 p = vec2(dot(r, u), dot(r, v)) / max(d, 0.001), e = smoothstep(w + soft, w - soft, abs(p));
  return d > 0.0 ? e.x * e.y : 0.0;
}
vec3 gloss(vec3 n, vec3 ink, float shine) {
  vec3 r = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  float lean = dot(n.xy, vec2(-0.55, 0.835)), rim = 1.0 - n.z;
  // 光と反対の縁は沈み、光のほうの縁は、薄い所を光が抜けて明るむ
  vec3 c = ink * mix(vec3(0.50, 0.46, 0.62), vec3(1.0), smoothstep(-0.85, 0.10, lean)) + ink * ink * 0.42 * smoothstep(0.05, 0.75, lean);
  c += (0.35 + 0.65 * ink) * 0.16 * smoothstep(0.15, 0.95, r.y);
  // 平らな所にも、空がゆるく映る
  c += (0.3 + 0.7 * ink) * shine * (0.085 * smoothstep(0.012, 0.075, r.y - 0.35 * r.x) - 0.045 * smoothstep(0.0, 0.09, -r.y));
  float key = pane(r, normalize(vec3(-0.46, 0.70, 0.55)), vec2(0.62, 0.15), 0.05), side = pane(r, normalize(vec3(0.80, 0.22, 0.55)), vec2(0.07, 0.62), 0.05), low = pane(r, normalize(vec3(0.30, -0.80, 0.52)), vec2(0.75, 0.10), 0.09);
  c = mix(c, vec3(1.0), shine * 0.94 * key);
  return c + shine * (vec3(0.42) * side + (0.25 + 0.75 * ink) * 0.26 * low + (0.4 + 0.6 * ink) * 0.10 * rim * rim);
}
`;

/** 墨のかたまりの形（いつも、マイナスが内側。単位は px） */
export const SHAPES = `${NOISE}
#define TAU 6.2831853
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float wave(vec2 q, float s) { return (noise(q / 118.0 - s * 2.3) - 0.5) * 34.0 + (noise(q / 47.0 + s * 7.3) - 0.5) * 22.0 + (noise(q / 16.0 - s * 3.1) - 0.5) * 7.0; }
/** はじけた 1 発：r は芯の半径、grow は 0〜1 で、腕があとから伸びる */
float burst(vec2 q, float r, float s, float grow) {
  float g = 1.0 - pow(1.0 - clamp(grow, 0.0, 1.0), 3.0), core = r * min(1.0, g * 1.5), d = length(q) - core * (0.78 + 0.16 * noise(normalize(q + 0.001) * 1.7 + s * 5.0));
  int many = 9 + int(5.0 * hash(vec2(s, 1.7)));
  for (int i = 0; i < 14; i++) {
    if (i >= many) break;
    vec3 h = hash3(s * 13.1 + float(i) * 1.37);
    float t = TAU * (float(i) + 0.8 * (h.x - 0.5)) / float(many) + s * 9.0, far = r * (1.02 + 1.02 * h.y * h.y) * g, tip = r * (0.055 + 0.095 * h.z) * g; vec2 dir = vec2(cos(t), sin(t));
    float x = dot(q, dir), y = abs(dot(q, vec2(-dir.y, dir.x))), k = clamp(x / max(far, 1.0), 0.0, 1.0), w = mix(r * 0.27 * g, tip * 0.46, smoothstep(0.42, 0.92, k));
    d = smin(d, length(vec2(x - clamp(x, 0.0, far), y)) - w, r * 0.20);
    d = smin(d, length(q - dir * far) - tip, tip * 0.8);
    if (h.z > 0.55) d = min(d, length(q - dir * far * (1.16 + 0.2 * h.x) - vec2(-dir.y, dir.x) * tip * (h.y - 0.5) * 3.0) - tip * 0.42);
  }
  return d;
}
/** 端がかすれた帯（ローラー・大筆）。帯は x の向きへ伸び、front まで塗れている */
float swath(vec2 q, vec2 size, float s, float front, float frayed) {
  float hair = noise(vec2(q.y / 11.0 + s * 31.0, s)) * 0.55 + noise(vec2(q.y / 31.0 - s * 11.0, s + 4.0)) * 0.45, edge = (noise(vec2(q.x / 74.0, s + sign(q.y) * 3.0)) - 0.5) * 11.0 + (noise(vec2(q.x / 19.0, s - sign(q.y) * 5.0)) - 0.5) * 4.0;
  float side = abs(q.y) - size.y + edge, ends = max(-q.x - size.x + hair * frayed * 0.4, q.x - size.x + hair * frayed), wet = q.x - front + (hair - 0.5) * 34.0;
  return max(side, max(ends, wet));
}
`;

/** 縁から伸びる墨の指。せり上がる波の先と、流れ落ちるときに残る筋に使う（smin・hash3 が要る） */
export const FINGERS = `
/** q.y は、縁からの高さ。cell は間隔、fat は太さ、far は長さ。付け根は広く、だんだん細くなり、先は、しずくのように丸い */
float comb(vec2 q, float cell, float fat, float far, float s) {
  float d = 1e4, c = floor(q.x / cell);
  for (int i = -1; i <= 1; i++) { float at = c + float(i); vec3 h = hash3(at * 1.37 + s); float x = q.x - (at + 0.5 + (h.x - 0.5) * 0.7) * cell, top = far * (0.10 + 0.90 * h.y * h.y), r = fat * (0.45 + 0.55 * h.z), up = 1.0 - clamp(q.y / max(top, 1.0), 0.0, 1.0); d = min(d, min(length(vec2(x, q.y - clamp(q.y, -fat * 3.0, top))) - r * (0.30 + 1.7 * up * up * up), length(vec2(x, q.y - top)) - r * 0.60)); }
  return d;
}
/** 流れ落ちていく墨の、上の端（マイナスが、まだ墨のある所）。q は左上からの px、tall は面の高さ、drain は 0〜1 */
float drained(vec2 q, float tall, float drain, float unit) {
  float grow = min(1.0, drain * 3.2), top = (drain * 1.78 - 0.05) * tall + (noise(vec2(q.x / (240.0 * unit), 5.0)) - 0.5) * 0.13 * tall * grow + (noise(vec2(q.x / (80.0 * unit), 2.0)) - 0.5) * 16.0 * unit, d = top - q.y; vec2 e = vec2(q.x, d);
  return smin(smin(d, comb(e, 128.0 * unit, 25.0 * unit, 0.58 * tall * grow, 9.3), 40.0 * unit), comb(e, 71.0 * unit, 10.0 * unit, 0.24 * tall * grow, 4.1), 24.0 * unit);
}
`;
