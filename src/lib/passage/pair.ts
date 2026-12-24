import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 CREAM = vec3(0.99, 0.94, 0.83), RED = vec3(0.85, 0.20, 0.17);
/** 1 段の布の高さ */
const float TALL = 0.86;

/** 編み目 1 つの陰影。x は目の中の横位置（-0.5〜0.5）、y は縦位置（-1〜1） */
float loop_(float x, float y) { float leg = (abs(x) - 0.25) * 4.0; return sqrt(max(0.0, 1.0 - y * y)) * (1.0 - leg * leg * 0.75); }

/** 流れてくる布。n 段目の色と織り方は、番号から決める */
vec3 cloth(vec2 q, float n, float side) {
  // 左右で、となり合う段どうしが同じ色にならないようにずらす
  float k = mod(n * 2.0 + (side > 0.0 ? 0.0 : 3.0), 5.0) / 5.0 + 0.1, way = floor(mod(n + (side > 0.0 ? 2.0 : 0.0), 5.0));
  vec3 base = k < 0.2 ? vec3(0.82, 0.32, 0.25) : k < 0.4 ? vec3(0.95, 0.70, 0.26) : k < 0.6 ? vec3(0.22, 0.50, 0.64) : k < 0.8 ? vec3(0.53, 0.64, 0.28) : vec3(0.58, 0.44, 0.76);
  float h = fract(q.y / TALL), edge = min(h, 1.0 - h) * TALL;
  vec3 c;
  if (way < 1.0) {
    vec2 g = q * vec2(11.0, 12.0);
    float x = fract(g.x) - 0.5;
    c = base * (0.62 + 0.44 * loop_(x, fract(g.y + abs(x) * 1.2) * 2.0 - 1.0));
  } else if (way < 2.0) {
    vec2 s = smoothstep(-0.12, 0.12, sin(q * TAU * 2.6));
    c = mix(base, CREAM, (2.0 - s.x - s.y) * 0.26);
  } else if (way < 3.0) c = base * (0.92 + 0.14 * cos(q.x * TAU * 9.0));
  else if (way < 4.0) {
    vec2 g = q * 4.6; g.x += 0.5 * mod(floor(g.y), 2.0);
    c = mix(base, mix(base, CREAM, 0.86), smoothstep(0.03, -0.03, length(fract(g) - 0.5) - 0.18));
  } else {
    vec2 g = vec2(q.x + q.y, q.x - q.y) * 2.6, f = abs(fract(g) - 0.5);
    float puff = min(0.5 - f.x, 0.5 - f.y), along = f.x > f.y ? g.y : g.x;
    c = mix(base * (0.80 + 0.32 * smoothstep(0.0, 0.22, puff)), CREAM, smoothstep(0.022, 0.012, puff) * smoothstep(0.18, 0.26, abs(fract(along * 5.0) - 0.5)) * 0.85);
  }
  // 布と布の継ぎ目：折りこんだ影と、手縫いの糸
  c *= 1.0 - 0.45 * exp(-edge * 26.0);
  float sewn = smoothstep(0.0075, 0.0045, abs(edge - 0.045)) * smoothstep(0.24, 0.18, abs(fract(q.x * 12.0) - 0.5));
  return mix(c, CREAM, sewn);
}

/** 縫い目の糸：交差した 2 本を、境目に沿って並べる */
vec4 stitches(vec2 q, float w) {
  float cell = fract(q.y * 7.0) - 0.5, reach = 0.5 / 7.0;
  float near = min(abs(q.x - cell * 2.2 * w), abs(q.x + cell * 2.2 * w)) * reach / sqrt(reach * reach + w * w * 1.2) + max(0.0, abs(q.x) - w);
  float thick = w * 0.21;
  return vec4(RED * (0.80 + 0.30 * sqrt(max(0.0, 1.0 - pow(near / thick, 2.0))) + 0.10 * cos((q.x * 0.6 + q.y) / w * 11.0)), smoothstep(thick, thick - 0.003, near));
}

void main() {
  ${PLACE}
  float seam = hub.x + (0.10 * p.y) * ease(1.0, 2.0, time) - hub.x * ease(1.0, 2.0, time);
  float off = p.x - seam, side = off < 0.0 ? -1.0 : 1.0;

  // 3. 縫い目の糸が上から切れていき、左右の布が、カーテンのように両わきへ引かれる
  float torn = 0.0;
  if (arrive > 0.0) {
    float front = mix(1.25, -1.9, ease(0.0, 0.66, arrive));
    float slack = max(0.0, p.y - front);
    torn = slack * slack * 0.34 + ease(0.34, 1.0, arrive) * (aspect + 0.45);
    torn += 0.035 * sin(p.y * 7.0 + arrive * 9.0) * ease(0.0, 0.25, torn);
  }
  float inside = abs(off) - torn;
  // 引かれた布は、ひだになって縮む
  float gather = ease(0.0, 1.2, torn);
  vec2 q = vec2(p.x - side * torn * 0.72, p.y);
  float pleat = sin(inside * 17.0 + 0.6 * sin(p.y * 3.0));

  // 1. 標志を中心に、宇宙がひと目ずつ編まれていく
  float reach = ease(0.0, 1.0, time * 0.86) * (aspect + 1.5);
  // 2. 縫い目で左右に分かれ、左は上へ、右は下へ流れ続ける
  float go = max(0.0, time - 1.05), travel = go * go * 0.62 / (1.0 + go * 0.30);
  vec2 at = vec2(q.x, q.y - side * -travel);
  vec3 c;
  if (abs(at.y) < 1.0 + TALL * 0.02 || time < 1.05) {
    vec2 g = at * vec2(21.0, 23.0);
    float x = fract(g.x) - 0.5, y = g.y + abs(x) * 1.2;
    vec2 mid = vec2((floor(g.x) + 0.5) / 21.0, (floor(y) + 0.2) / 23.0);
    float near = length(mid - hub.xy), k = time <= 0.0 ? 0.0 : smoothstep(0.0, 0.10, reach - near * 0.95 - 0.10 * hash(floor(vec2(g.x, y))));
    vec3 raw = over(space(at), emblem(at));
    vec3 yarn = over(space(mid), emblem(mid));
    float lump = loop_(x, fract(y) * 2.0 - 1.0);
    // 暗い宇宙も、毛糸の明るさまで持ち上げる
    yarn = (yarn * 1.25 + vec3(0.055, 0.075, 0.135)) * (0.34 + 0.92 * lump) + 0.05 * lump * lump;
    c = mix(raw, yarn, k);
    // 編んでいる最中の列は、ふくらんで光る
    c += vec3(1.0, 0.86, 0.62) * 0.34 * lump * k * smoothstep(0.34, 0.0, reach - near * 0.95);
  } else {
    // 編まれた宇宙の続きに、いろいろな布が縫い足されている
    float past = abs(at.y) - 1.0;
    c = cloth(vec2(at.x, past), floor(past / TALL) + 1.0, side);
  }

  // 縫い目：標志から上と下へ、糸が縫い進む
  float run = ease(0.55, 1.25, time) * 2.4, sewing = abs(p.y - hub.y);
  float sewn = smoothstep(0.0, 0.05, run - sewing) * step(0.001, run);
  c *= 1.0 - (0.50 * exp(-abs(inside) * 26.0)) * sewn;
  if (torn < 0.004) {
    vec4 thread = stitches(vec2(off, p.y), 0.042);
    c = mix(c, thread.rgb, thread.a * sewn);
  }
  c *= 1.0 + 0.20 * pleat * gather;
  c *= 1.0 - 0.22 * pow(length(p) / (aspect + 0.2), 2.0) * ease(0.9, 1.6, time);

  float solid = 1.0;
  if (arrive > 0.0) {
    // 破れた縁は、布の厚みの明るい線と、ページに落ちる影
    c += CREAM * 0.32 * smoothstep(0.018, 0.004, inside) * step(0.0, inside) * step(0.004, torn);
    // 切れた糸の端が、縁に残る
    float tooth = abs(fract(p.y * 7.0) - 0.5);
    if (torn > 0.004 && inside > -0.05 && inside < 0.045 && tooth < 0.075) c = RED * (0.8 + 0.3 * cos(inside * 160.0));
    float fringe = torn > 0.004 && inside > -0.05 && tooth < 0.075 ? 1.0 : 0.0;
    float cover = max(smoothstep(-0.003, 0.003, inside), fringe);
    float cast_ = (1.0 - cover) * 0.42 * exp(inside * 9.0);
    solid = cover + cast_;
    c = c * cover / max(solid, 0.001);
    float gone = 1.0 - ease(0.94, 1.0, arrive);
    solid *= gone;
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * It Takes Two：標志を中心に、宇宙がひと目ずつ毛糸で編まれていく。赤い糸が真ん中を縫い、そこで左右に分かれて、
 * 左は上へ、右は下へ、縫い足された布が流れる。最後は糸が上から切れて、布が両わきへ引かれ、ページが見える。
 */
export const PAIR: Passage = { fragment: FRAGMENT, inside: 2.3, soonest: 3.0, opens: 1.9 };
