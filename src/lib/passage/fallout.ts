import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 最後の 1 列まで貼り終えて、宇宙がすっかり隠れる時刻 */
const INSIDE = 1.16;
const FRAGMENT = `${HEAD}
const float INSIDE = ${INSIDE.toFixed(2)};
const vec3 CREAM = vec3(0.957, 0.910, 0.784), NAVY = vec3(0.173, 0.314, 0.392), DUSK = vec3(0.224, 0.388, 0.480), MUSTARD = vec3(0.890, 0.663, 0.184), TOMATO = vec3(0.835, 0.271, 0.173), SKY = vec3(0.604, 0.796, 0.792), MINT = vec3(0.576, 0.804, 0.706), BLACK = vec3(0.169, 0.141, 0.133), BACK = vec3(0.86, 0.80, 0.67), OLDER = vec3(0.80, 0.62, 0.35);
float rough(vec2 p) { return noise(p) * 0.55 + noise(p * 2.3 + 7.1) * 0.29 + noise(p * 5.1 + 3.7) * 0.16; }

/** 形を 1 つ、上に重ねる。隠れた線は消え、自分の縁までの遠さが残る */
void put(float d, vec3 tint, inout vec3 c, inout float line) { c = mix(c, tint, smoothstep(pixel, -pixel, d)); line = d < 0.0 ? -d : min(line, d); }
float oval(vec2 p, vec2 r) { float k = length(p / r); return (k - 1.0) * k / max(length(p / (r * r)), 1e-4); }
/** 2 つの円の重なり。rocket の胴 */
float leaf(vec2 p, float r, float d) { p = abs(p); float b = sqrt(r * r - d * d); return (p.y - b) * d > p.x * b ? length(p - vec2(0.0, b)) : length(p - vec2(-d, 0.0)) - r; }
float spark(vec2 p, float r) { p = abs(p); float k = sqrt(p.x) + sqrt(p.y); return (k * k - r) * 0.45; }

/** 「宇宙」の広告。押した標志を真ん中に刷った、平らな色と墨の線の絵。line は、いちばん近い墨の線までの遠さ */
vec3 art(vec2 p, out float line) {
  bool tall = aspect < 1.0; float s = tall ? 0.74 : 1.0; vec2 d = p - hub.xy; line = 9.0; vec3 c = mix(NAVY, DUSK, smoothstep(-0.012, 0.012, sin(atan(d.x, d.y) * 11.0) * 0.09 * length(d)));
  // 星。升目に 1 つずつ、少しずらして置く
  vec2 cell = floor(p / 0.36), in_ = fract(p / 0.36) - 0.5; float k = hash(cell + 3.7); in_ -= (vec2(hash(cell + 11.0), hash(cell + 23.0)) - 0.5) * 0.52; float star = k < 0.42 ? spark(in_ * 0.36, 0.030 + 0.075 * k) : k < 0.78 ? length(in_ * 0.36) - 0.004 - 0.010 * fract(k * 9.0) : 9.0; put(star, k < 0.12 ? MUSTARD : CREAM, c, line); if (star > -pixel) line = 9.0;
  // 輪のある星。帯が 3 本
  vec2 q = turn(0.36) * (p - (tall ? vec2(aspect * 0.46, 0.66) : vec2(aspect * 0.60, 0.44))) / s; float r = 0.215, ring = abs(oval(q, vec2(0.400, 0.098))) - 0.022, ball = length(q) - r; put(ring, CREAM, c, line); if (q.y < 0.0 || ball < 0.0) { put(ball, MUSTARD, c, line); if (ball < 0.0) { put(max(ball, abs(q.y - 0.085 + 0.4 * q.x * q.x) - 0.028), TOMATO, c, line); put(max(ball, abs(q.y + 0.105 + 0.4 * q.x * q.x) - 0.020), CREAM, c, line); } } if (q.y < 0.0) put(ring, CREAM, c, line);
  // 月の地面と、くぼみ
  vec2 g = p - vec2(aspect * 0.10, -4.72); float ground = length(g) - 4.0; put(ground, CREAM, c, line); if (ground < 0.0) for (int i = 0; i < 7; i++) { float f = float(i), x = (f - 3.0) * 0.52 + 0.20 * hash(vec2(f, 2.0)); vec2 at = vec2(x, -4.72 + sqrt(16.0 - x * x) - 0.05 - 0.15 * hash(vec2(f, 9.0))); put(oval(p - at - vec2(aspect * 0.10, 0.0), vec2(0.105, 0.021) * (0.55 + 0.8 * hash(vec2(f, 5.0)))), vec3(0.86, 0.79, 0.64), c, line); }
  // 飛び立つ船。三つ又の羽根と、三色の尾
  q = turn(-0.52) * (p - (tall ? vec2(-aspect * 0.40, -0.50) : vec2(-aspect * 0.60, -0.16))) / s; for (int i = 0; i < 3; i++) { float f = float(i) - 1.0; vec2 t = q - vec2(f * 0.036 * (1.0 + 2.2 * max(0.0, -q.y - 0.2)), 0.0); put(max(abs(t.x) - 0.018 * (1.0 + 1.8 * max(0.0, -q.y - 0.2)), max(q.y + 0.20, -q.y - 0.92)), i == 1 ? CREAM : i == 0 ? TOMATO : MUSTARD, c, line); }
  float hull = leaf(q, 0.36, 0.265); vec2 fin = vec2(abs(q.x), q.y); put(max(leaf(fin - vec2(0.046, -0.215), 0.17, 0.110), hull * -1.0), TOMATO, c, line); put(hull, CREAM, c, line); if (hull < 0.0) { put(max(hull, 0.115 - q.y), TOMATO, c, line); put(max(hull, abs(q.y + 0.120) - 0.012), MUSTARD, c, line); put(length(q - vec2(0.0, 0.035)) - 0.036, SKY, c, line); } put(leaf(q - vec2(0.0, -0.225), 0.15, 0.128), TOMATO, c, line);
  // 標志のうしろの、紺の丸
  float disc = length(d) - hub.z * 1.03; put(disc - 0.030, CREAM, c, line); put(disc, NAVY, c, line); return c;
}
/** 刷り上がった 1 枚。列ごとに、貼る位置がわずかにずれている */
vec3 poster(vec2 p, float strips) {
  float x = (p.x / aspect * 0.5 + 0.5) * strips, k = floor(x), in_ = fract(x) * 2.0 * aspect / strips, wide = 2.0 * aspect / strips; vec2 e = vec2(0.02, 0.0), f = p * vec2(2.2, 1.3) + k * 5.3; float fold = rough(f); vec2 bend = vec2(rough(f + e) - fold, rough(f + e.yx) - fold) / e.x, at = p + (vec2(hash(vec2(k, 3.0)), hash(vec2(k, 8.0))) - 0.5) * vec2(0.0035, 0.0100) + bend * 0.0022;
  float line, none; vec3 c = art(at + vec2(0.0030, 0.0022), none); art(at, line); vec4 m = emblem(at); c = mix(c, BLACK, smoothstep(0.0040 + pixel, 0.0040 - pixel, line - 0.0026 * (noise(p * 9.0) - 0.4))); c = over(c, m);
  vec2 b = vec2(aspect, 1.0) - 0.034, q = abs(at) - b + 0.036; float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.036; c = mix(c, CREAM, smoothstep(-pixel, pixel, edge)); c = mix(c, BLACK, smoothstep(pixel, -pixel, abs(edge) - 0.0020));
  c *= 1.0 + clamp(dot(bend, vec2(0.05, 0.07)), -0.10, 0.10); c *= 1.0 - 0.24 * exp(-in_ / 0.0028) * step(0.5, k); return c + 0.07 * exp(-(wide - in_) / 0.0026);
}
/** 紙が残っている所は正、破れた所は負 */
float torn(vec2 p, float o) {
  float d = 9.0, big = rough(p * vec2(4.6, 3.0) + 3.0) - 0.5, step_ = noise(vec2(p.x * 17.0, p.y * 2.1)) - 0.5, mid = rough(p * vec2(26.0, 12.0) + 4.0) - 0.5, fine = noise(p * vec2(125.0, 70.0)) - 0.5, far = 1.3 * aspect + 1.0;
  for (int i = 0; i < 3; i++) { vec3 h = i == 0 ? vec3(0.36, 0.14, 0.0) : i == 1 ? vec3(-0.52, -0.34, 0.16) : vec3(-0.12, 0.72, 0.30); float r = clamp((o - h.z) / (1.0 - h.z), 0.0, 1.0); if (r <= 0.0) continue; r = r * r * (0.35 + 0.65 * r) * far + 0.10 * ease(0.0, 0.12, r); d = min(d, length((p - vec2(h.x * aspect, h.y)) * vec2(1.0, 0.72)) - r + (big * 0.42 + step_ * 0.34 + mid * 0.05) * ease(0.0, 0.20, r)); } return d + fine * 0.012;
}
vec3 fibre(float d, float wide, vec2 p) { return mix(vec3(0.90, 0.86, 0.77), vec3(1.0, 0.98, 0.92), smoothstep(0.0, wide, d)) * (0.95 + 0.09 * noise(p * 230.0)); }

void main() {
  ${PLACE}
  float strips = aspect < 1.0 ? 4.0 : 7.0, wide = 2.0 * aspect / strips, in_ = 0.0, g = 1.0, t = 0.0, d = 9.0, m = 0.0, core = 0.0, lip = 0.0, e = 9.0; vec2 q = p; bool laying = time < INSIDE, sheet = true;
  if (laying) {
    // 左の列から順に、巻いた紙を、上から下へ、ほどきながら貼っていく
    float k = floor((p.x + aspect) / wide), r = 0.054; in_ = p.x + aspect - k * wide; g = clamp((time / INSIDE - k / strips * 0.50) / (0.50 + 0.50 / strips), 0.0, 1.0); g = g * g * (3.0 - 2.0 * g); t = (1.0 + r * 1.6 - g * (2.0 + r * 3.4) - p.y) / r; sheet = t < -1.0;
  } else if (arrive > 0.0) {
    // 着いたあと：広告が、3 か所から破れて広がり、残った切れはしは、はがれて落ちる
    float drop = max(0.0, arrive - 0.42); q += vec2(0.03 * sin(p.x * 3.0) * drop, 3.4 * drop * drop); d = torn(q, arrive); m = noise(q * 60.0); float n = rough(q * 13.0 + 11.0);
    core = 0.004 + 0.016 * n * m + 0.004 * m; lip = max(0.0, n - 0.50) * 0.20; e = d + max(0.0, rough(q * vec2(6.0, 4.0) + 31.0) - 0.50) * 0.40 * (1.0 - ease(0.5, 0.9, arrive)); t = (d - core) / max(lip, 0.001); sheet = d > 0.0 && d >= core && (lip <= 0.010 || t >= 1.0);
  }
  // 広告の絵は、要る所を決めてから、1 度だけ描く。場合ごとに書くと、その数だけ展開されて、はじめて入るときの組み立てに 4 秒かかる
  vec3 c = vec3(0.0); if (sheet) c = poster(q, strips);
  if (laying) {
    if (sheet) c *= 1.0 - 0.30 * exp((t + 1.0) * 1.6); else if (t < 1.0) { float h = sqrt(1.0 - t * t); c = BACK * (0.44 + 0.62 * clamp(h * 0.8 - t * 0.45, 0.0, 1.0)) * (1.0 - 0.3 * exp(-min(in_, wide - in_) / 0.004)); } else c = over(space(p), emblem(p)) * (1.0 - 0.50 * exp(-(t - 1.0) * 0.85) * ease(0.0, 0.03, g));
    color = vec4(c, 1.0); return;
  }
  if (arrive <= 0.0) { color = vec4(c, 1.0); return; }
  if (d > 0.0) { if (d < core) c = fibre(d, core, q); else if (!sheet) { float r = sqrt(max(0.0, 1.0 - (t * 2.0 - 1.0) * (t * 2.0 - 1.0))); c = BACK * (0.62 + 0.44 * r + 0.10 * (1.0 - t)); } else if (lip > 0.010) c *= 1.0 - 0.42 * exp(-(d - core - lip) / 0.012); color = vec4(c, 1.0); return; }
  float shadow = smoothstep(-0.032, 0.010, torn(q + vec2(-0.018, 0.026), arrive)) * 0.50;
  if (e > 0.0) { c = mix(OLDER, OLDER * vec3(0.72, 0.80, 0.92), step(0.5, fract((q.x * 0.6 - q.y) / 0.155))); color = vec4(mix(vec3(0.95, 0.91, 0.82), c, smoothstep(0.0, 0.004 + 0.008 * m, e)) * (1.0 - shadow), 1.0); return; }
  color = vec4(vec3(0.0), max(shadow, smoothstep(-0.030, 0.008, e) * 0.4) * (1.0 - ease(0.72, 1.0, arrive)));
}`;

/**
 * Fallout 4：広告貼りの職人が、宇宙と標志の上に、「宇宙」の広告を、左の列から 1 枚ずつ貼っていく。
 * 標志は、そのまま広告の絵の真ん中に刷られる。貼り終わった広告は、3 か所から破れて広がり、切れはしが落ちると、ページが見える
 */
export const FALLOUT: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.45, opens: 1.0 };
