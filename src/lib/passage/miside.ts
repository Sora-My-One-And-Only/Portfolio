import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 宇宙が、すみまで心の模様のカーテンに染まる時刻 */
const INSIDE = 1.12;
const FRAGMENT = `${HEAD}
/** 心の形：下の先が (0, 0)、上の縁が 1.1 ほど。負が内側 */
float heart(vec2 p) { p.x = abs(p.x); if (p.x + p.y > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
/** 模様の間隔と、画面の高さの半分に入るひだの数 */
const float EVERY = 0.200, PLEAT = 5.4;

/** 高さ y の所で、布の端がどこまで開いたか。上のほうが先に引かれ、裾は遅れてついてくる */
float edge(float y, float o) { float low = 0.5 - 0.5 * y, k = ease(0.02 + 0.20 * low, 0.78 + 0.22 * low, o); return k * (aspect + 0.46) + 0.11 * sin(y * 3.4 + o * 9.0) * k * (1.0 - k); }

/** 布の上の色。x は、合わせ目から外への遠さで、e は端。宇宙も標志も、はじめから、この布に刷ってある */
vec3 cloth(vec2 p, float x, float e, float o) {
  float side = p.x < 0.0 ? -1.0 : 1.0, all = aspect + 0.15, k = (max(all, e + 0.34) - e) / all, u = (x - e) / k;
  // ひだは、合わせ目から外へ寄っていく。引かれて縮むほど、深くなる
  float deep = (o > 0.0 ? 1.0 : ease(0.0, 0.60, time * 1.45 - x / aspect * 0.55)) * clamp(0.62 + 0.8 * (1.0 - k), 0.0, 1.0), phase = (u * PLEAT + 0.50 * noise(vec2(u * 2.1 + side * 7.0 + 20.0, p.y * 0.35 + 3.0)) + 0.05 * sin(p.y * 2.2 + u * 6.0 + time * 1.1)) * TAU, wave = cos(phase), slope = sin(phase);
  vec2 q = vec2(side * (u + deep * 0.026 * slope), p.y); float light = clamp(mix(0.72, 0.56 + 0.30 * wave - 0.19 * slope * side, deep), 0.0, 1.0), dim = mix(1.0, 0.42 + 0.80 * light, deep), thin = pixel / k;
  // 標志の所から、星が心の形にふくらみ、そのあとを、布の地の色が追いかける
  vec2 g = q / EVERY; g.x += mod(floor(g.y), 2.0) * 0.5; vec2 f = (fract(g) - 0.5) * EVERY; float born = 0.10 + 0.31 * length(q - f - hub.xy), pop = clamp((time - born) / 0.24, 0.0, 1.0) - 1.0, size = EVERY * 0.32 * max(0.001, 1.0 + 2.5 * pop * pop * pop + 1.5 * pop * pop);
  float mark_ = smoothstep(thin, -thin, heart(f / size + vec2(0.0, 0.55)) * size) * step(-0.999, pop), dyed = smoothstep(0.0, 0.17, time - 0.20 - 0.31 * length(q - hub.xy) - 0.07 * (noise(q * 3.0 + 9.0) - 0.5));
  vec2 v = p / vec2(aspect * 0.80, 0.86); float lit = clamp(light + 0.20 * exp(-dot(v, v)) - 0.02, 0.0, 1.0);
  vec3 c = mix(space(q) * dim, mix(vec3(0.70, 0.15, 0.36), vec3(1.0, 0.64, 0.76), lit), dyed); c = mix(c, mix(vec3(0.84, 0.42, 0.56), vec3(1.0, 0.95, 0.95), lit), mark_);
  vec4 m = emblem(q); return over(c, vec4(m.rgb * dim, m.a));
}

void main() {
  ${PLACE}
  float o = arrive, x = abs(p.x), e = edge(p.y, o), d = e - x, wide = 0.056 * ease(0.0, 0.10, o);
  if (d < 0.0) { color = vec4(cloth(p, x, e, o), 1.0); return; }
  // 端の、編んだ縁飾り
  float beat = (fract(p.y / 0.064) - 0.5) * 2.0, rim = wide * (0.60 + 0.40 * sqrt(1.0 - beat * beat)), hole = min(length(vec2(beat * 0.032, d - wide * 0.50)) - wide * 0.20, length(vec2((abs(beat) - 1.0) * 0.032, d - wide * 0.26)) - wide * 0.13);
  float lace = smoothstep(pixel, -pixel, d - rim) * smoothstep(-pixel, pixel, hole) * step(0.0001, wide), shadow = 0.42 * exp(-max(0.0, d - rim) / 0.055) * (1.0 - ease(0.80, 1.0, o));
  color = vec4(vec3(1.0, 0.955, 0.94) * (0.86 + 0.14 * smoothstep(0.0, 0.5, d / max(wide, 0.001))) * lace, lace + (1.0 - lace) * shadow);
}`;

/**
 * 米塔：宇宙も標志も、はじめから、1 枚のカーテンに刷った絵だった。布にひだが寄り、標志のまわりから、星が心の形にふくらんで、
 * 夜の色が桃色に染まっていく。染まりきると、真ん中から左右へ引かれて、その向こうに、もうだれかが待っている
 */
export const MISIDE: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.36, opens: 1.15 };
