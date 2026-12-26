import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 PLUM = vec3(0.114, 0.0, 0.180);
/** 7 枚の板の角（画面の割合。左上から時計回り）・滑ってくる向き・動き出す順・抜けていく順。ページの切り替え（lib/gta6/doors.ts）と同じ切り方 */
const vec2 CORNER[28] = vec2[28](
  vec2(0.0, 0.0), vec2(0.31, 0.0), vec2(0.27, 0.56), vec2(0.0, 0.52),  vec2(0.31, 0.0), vec2(0.68, 0.0), vec2(0.65, 0.36), vec2(0.285, 0.36),
  vec2(0.68, 0.0), vec2(1.0, 0.0), vec2(1.0, 0.60), vec2(0.632, 0.57),  vec2(0.0, 0.52), vec2(0.27, 0.56), vec2(0.235, 1.0), vec2(0.0, 1.0),
  vec2(0.285, 0.36), vec2(0.65, 0.36), vec2(0.618, 0.74), vec2(0.256, 0.74),  vec2(0.256, 0.74), vec2(0.618, 0.74), vec2(0.595, 1.0), vec2(0.235, 1.0),
  vec2(0.632, 0.57), vec2(1.0, 0.60), vec2(1.0, 1.0), vec2(0.595, 1.0));
const vec2 WAY[7] = vec2[7](vec2(-1.0, 0.0), vec2(0.0, -1.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(-1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 0.0));
const float TURN[7] = float[7](0.0, 2.0, 1.0, 3.0, 5.0, 4.0, 2.6), OUT[7] = float[7](0.0, 0.10, 0.04, 0.12, 0.16, 0.08, 0.14);
/** 板のふちまでの距離（中が正。画面の高さの半分を 1 とする） */
float rim(vec2 q, int i) {
  float d = 9.0; vec2 m = vec2(2.0 * aspect, 2.0);
  for (int e = 0; e < 4; e++) { vec2 a = CORNER[i * 4 + e], b = CORNER[i * 4 + (e + 1) % 4], u = (b - a) * m, v = (q - a) * m; d = min(d, (u.x * v.y - u.y * v.x) / length(u)); }
  return d;
}
float fill(float d) { return smoothstep(-pixel, pixel, d); }
/** 椰子の木の影：反った幹と、しだれた葉 */
float palm(vec2 p, vec2 top, float size, float lean) {
  vec2 q = (p - top) / size; float k = clamp(-q.y / 2.6, 0.0, 1.0), on = fill((0.030 + 0.022 * k - abs(q.x - lean * k * k)) * size) * step(-2.7, q.y) * step(q.y, 0.02);
  for (int i = 0; i < 9; i++) {
    float a = 0.10 + float(i) * 0.3675 + 0.05 * sin(time * 1.6 + float(i)); vec2 r = vec2(cos(a), sin(a)), f = vec2(dot(q, r), dot(q, vec2(-r.y, r.x))); float droop = -r.x * 0.42 * f.x * f.x - 0.02; f.y -= droop;
    float along = clamp(f.x / 1.06, 0.0, 1.0), teeth = 0.62 + 0.38 * abs(fract(f.x * 9.0 + sign(f.y) * 0.25) * 2.0 - 1.0), wide = 0.125 * pow(max(0.0, sin(3.1416 * pow(along, 0.62))), 0.8) * teeth; on = max(on, fill((wide - abs(f.y)) * size) * step(0.0, f.x) * step(f.x, 1.06));
  }
  return on;
}
/** 合わさると見える、1 枚の夕焼け：沈む日・街・海・両わきの椰子 */
vec3 dusk(vec2 p) {
  const float SEA = -0.40; float y = p.y; vec2 sun = vec2(0.0, -0.18);
  vec3 c = mix(vec3(1.0, 0.75, 0.40), vec3(1.0, 0.44, 0.62), ease(-0.42, 0.06, y)); c = mix(c, vec3(0.64, 0.31, 0.84), ease(0.0, 0.58, y)); c = mix(c, vec3(0.25, 0.37, 0.88), ease(0.50, 1.0, y));
  c = mix(c, vec3(1.0, 0.95, 0.81), fill(0.40 - length(p - sun)));
  float row = p.x * 7.5, id = floor(row), tall = 0.05 + 0.34 * hash(vec2(id, 4.0)) * (0.35 + 0.65 * smoothstep(0.25, 0.9, abs(p.x) / aspect)), in_ = abs(fract(row) - 0.5); vec2 pane = fract(vec2(p.x * 37.5, y * 30.0)) - 0.5;
  vec3 block = mix(vec3(0.62, 0.36, 0.78), vec3(0.93, 0.50, 0.66), hash(vec2(id, 9.0))); block = mix(block, vec3(1.0, 0.84, 0.55), step(max(abs(pane.x) * 1.5, abs(pane.y)), 0.26) * step(0.45, hash(floor(vec2(p.x * 37.5, y * 30.0))))); c = mix(c, block, fill(min(SEA + tall - y, (0.44 - in_) / 7.5)));
  if (y < SEA) { float d = SEA - y; vec2 w = vec2(p.x / (0.30 + d * 1.5) * 1.7, log(0.035 + d) * 8.5); float n = noise(w + vec2(time * 0.5, 0.0)) * 0.7 + noise(w * vec2(2.7, 1.9) + 5.0) * 0.3; c = mix(vec3(0.78, 0.36, 0.72), vec3(0.22, 0.30, 0.74), ease(0.0, 0.55, d)); c = mix(c, vec3(1.0, 0.72, 0.52), smoothstep(0.66, 0.70, n + 0.24 * exp(-abs(p.x) * (3.4 - d)))); }
  float trees = max(palm(p, vec2(-aspect * 0.80, 0.58), 0.56, -0.16), max(palm(p, vec2(aspect * 0.84, 0.44), 0.50, 0.20), palm(p, vec2(-aspect * 0.56, 0.12), 0.34, 0.14)));
  return mix(c, PLUM * 1.3, trees);
}
/** 板 1 枚の中身。はじめは、いまの宇宙と標志。順番が来ると、夕焼けが、板の中へ滑りこむ */
vec3 inside(vec2 p, int i) {
  float k = ease(0.0, 0.36, time - 0.36 - TURN[i] * 0.088); vec2 mid = (CORNER[i * 4] + CORNER[i * 4 + 2]) * 0.5, half_ = abs(CORNER[i * 4 + 2] - CORNER[i * 4]) * 0.5 + vec2(0.03), q = vec2(p.x / aspect, -p.y) * 0.5 + 0.5;
  if (k >= 1.0) return dusk(p);
  // 前の絵は、押されて、同じ向きへ出ていく
  vec2 w = WAY[i]; float along = dot((q - mid) / half_, -w) * 0.5 + 0.5, reach = dot(half_ * 2.0 * vec2(2.0 * aspect, 2.0), abs(w)); vec2 push = vec2(-w.x, w.y) * reach * k;
  float cut = ease(0.04, 0.30, time - TURN[i] * 0.015); vec2 o = p - push - vec2(w.x, -w.y) * 0.045 * cut;
  vec3 c = over(space(o), emblem(hub.xy + (o - hub.xy) / (1.0 + 0.07 * cut)));
  if (k > 0.0) { float d = (k - along) * reach; c = mix(c, dusk(p + vec2(w.x, -w.y) * reach * (1.0 - k)), fill(d)); c = mix(c, PLUM, fill(0.014 - abs(d))); }
  return c;
}
void main() {
  ${PLACE}
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 7; i++) {
    float go = clamp(arrive * 1.30 - OUT[i], 0.0, 1.0); vec2 q = uv - WAY[i] * go * go * 1.06; float d = rim(q, i);
    if (d < -pixel) continue;
    float gap = 0.0115 * ease(0.03, 0.20, time - TURN[i] * 0.012); vec3 c = inside(vec2((q.x * 2.0 - 1.0) * aspect, 1.0 - q.y * 2.0), i); c = mix(PLUM, c, gap > 0.0 ? fill(d - gap) : 1.0);
    float a = go > 0.0 ? fill(d) : 1.0; sum = vec4(c * a, a) + sum * (1.0 - a);
  }
  color = sum;
}`;

/**
 * GTA6：宇宙と標志が、1 枚の写真のように、斜めの線で 7 枚に切り分けられる。1 枚ずつ、引き戸のように、夕焼け・椰子・街の絵が滑りこんで、沈む日の 1 枚の表紙に組み上がる。
 * 着くと、板が、それぞれ近いほうの端へ抜けて、同じように升で組まれたページが見える
 */
export const GTA6: Passage = { fragment: FRAGMENT, inside: 1.30, soonest: 1.55, opens: 1.0 };
