import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 GOLD = vec3(0.98, 0.80, 0.44), HEX = vec3(0.24, 0.86, 0.94);

float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
/** n 角形の縁までの距離 */
float gon(vec2 p, float n, float r) { float a = atan(p.x, p.y) + 3.14159265 / n, s = TAU / n; a = mod(a, s) - s * 0.5; return length(p) * cos(a) - r; }

/** 帰還の魔法陣。q は地面の上の座標、grow は描き上がった割合 */
vec3 circle(vec2 q, float grow) {
  float r = length(q), a = atan(q.y, q.x) / TAU + 0.5, w = 0.004 + 0.006 * r;
  float drawn = smoothstep(0.0, 0.03, grow * 1.05 - a);
  vec3 c = vec3(0.0);
  float rim = min(abs(r - 0.94), abs(r - 0.86));
  c += HEX * drawn * (smoothstep(w, w * 0.3, rim) + 0.30 * exp(-rim * 26.0));
  // 輪の中の、目盛りと印
  float ticks = abs(fract(a * 48.0 + time * 0.10) - 0.5);
  c += GOLD * drawn * smoothstep(0.10, 0.05, ticks) * smoothstep(0.012, 0.004, abs(r - 0.90) - 0.018);
  vec2 s1 = turn(time * 0.35) * q, s2 = turn(-time * 0.50) * q;
  float star = min(abs(gon(s1, 3.0, 0.40)), abs(gon(-s1, 3.0, 0.40)));
  c += GOLD * ease(0.25, 0.7, grow) * (smoothstep(w, w * 0.3, star) + 0.18 * exp(-star * 30.0));
  float hexa = min(abs(gon(s2, 6.0, 0.62)), abs(gon(s2, 6.0, 0.585)));
  c += HEX * ease(0.35, 0.8, grow) * (smoothstep(w, w * 0.3, hexa) + 0.18 * exp(-hexa * 30.0));
  float core = abs(r - 0.18);
  c += HEX * ease(0.1, 0.5, grow) * (smoothstep(w, w * 0.3, core) + 0.4 * exp(-r * 6.0));
  return c;
}

/** 移動の光の柱の中。青い光と金の印が、下から上へ流れ続ける */
vec3 column(vec2 p) {
  float x = p.x / aspect;
  float curve = 1.0 - x * x * 0.55, y = p.y * 0.9 / curve;
  float a = asin(clamp(x * 0.92, -1.0, 1.0));
  float rise = y - time * 2.4;
  vec3 c = mix(vec3(0.02, 0.10, 0.20), vec3(0.05, 0.34, 0.48), 0.5 + 0.5 * cos(a * 2.0));
  float sheet = fbm(vec2(a * 5.0, rise * 0.34));
  c += HEX * smoothstep(0.42, 0.86, sheet) * 0.62;
  for (float i = 0.0; i < 3.0; i++) {
    float lanes = 13.0 + 9.0 * i, id = floor(a * lanes), k = hash(vec2(id, i + 3.0));
    float along = y * (0.55 - 0.10 * i) - time * (1.7 + 1.5 * k) + k * 9.0, f = fract(along);
    float thin = smoothstep(0.24, 0.02, abs(fract(a * lanes) - 0.5));
    c += mix(HEX, k > 0.74 ? GOLD : vec3(0.85, 1.0, 1.0), 0.6) * thin * step(0.42, k) * f * f * smoothstep(1.0, 0.94, f) * (0.85 - 0.2 * i);
  }
  // 柱を囲んで昇る、六角形の輪
  float ring = fract(rise * 0.42 + 0.10 * cos(a * 2.0));
  c += GOLD * (smoothstep(0.018, 0.006, abs(ring - 0.5)) + 0.18 * exp(-abs(ring - 0.5) * 34.0)) * 0.9;
  c += HEX * smoothstep(0.010, 0.003, abs(ring - 0.55)) * 0.7;
  c += vec3(0.7, 0.98, 1.0) * 0.30 * exp(-abs(p.x) * 2.2);
  return c;
}

void main() {
  ${PLACE}
  // 1. 標志の足もとに、帰還の魔法陣が描かれ、まわりの宇宙が渦になって集まる
  float gather = ease(0.15, 1.45, time);
  vec2 d = p - hub.xy;
  float r = length(d);
  vec2 q = hub.xy + turn(gather * gather * 1.5 * exp(-r * 0.9)) * d * (1.0 + gather * gather * 0.85 * exp(-r * 0.6));
  // 2. 光の柱が立ち、標志を細く伸ばして、上へ連れていく
  float lift = max(0.0, time - 1.15), thin = 1.0 + lift * lift * 16.0;
  vec2 e = vec2(hub.x + d.x * thin, hub.y + (d.y - lift * lift * 5.5) / (1.0 + lift * lift * 6.0));
  vec3 c = over(space(q) * (1.0 - 0.45 * gather), emblem(e));
  c += HEX * emblem(e).a * ease(0.9, 1.5, time) * 0.75;
  vec2 floor_ = (d - vec2(0.0, -hub.z * 0.80)) / vec2(1.0, 0.36) / (hub.z * 1.22);
  c += circle(floor_, ease(0.05, 1.10, time)) * ease(0.02, 0.20, time) * (1.0 - ease(1.5, 1.9, time));
  float beam = ease(1.0, 2.05, time), wide = 0.02 + beam * beam * beam * (aspect + 0.5);
  float inside = smoothstep(wide, wide * 0.72 - 0.01, abs(d.x)) * step(0.001, beam);
  if (time > 1.0) {
    c += (HEX * 0.8 + 0.2) * exp(-max(abs(d.x) - wide, 0.0) * 9.0) * ease(1.0, 1.3, time) * (1.0 - inside) * 0.8;
    c = mix(c, column(p) + vec3(0.75, 1.0, 1.0) * (1.0 - ease(1.2, 2.1, time)) * 0.8, inside);
  }

  float solid = 1.0;
  if (arrive > 0.0) {
    // 3. 戦場に降りる：六角形に組まれた金の扉が、つぎつぎに回りながら開いて、ページが見える
    float open = ease(0.0, 1.0, arrive);
    vec2 g = p * 2.6;
    vec2 s = vec2(1.0, 1.7320508), h1 = mod(g, s) - s * 0.5, h2 = mod(g - s * 0.5, s) - s * 0.5;
    vec2 cell = dot(h1, h1) < dot(h2, h2) ? h1 : h2, id = g - cell;
    float wait = length(id / 2.6) / (aspect + 0.9) * 0.52 + 0.06 * hash(floor(id * 3.0 + 0.5));
    float go = ease(wait, wait + 0.42, open);
    float edge = gon(cell, 6.0, 0.5);
    // 開く前に、金の縁が走る
    float seen_ = ease(max(0.0, wait - 0.16), wait + 0.05, open);
    c = mix(c, c * 0.62 + vec3(0.02, 0.07, 0.11), seen_ * 0.7);
    float hole = 0.5 * go * 1.02;
    float swirl = gon(turn(go * 1.2) * cell, 6.0, hole);
    float rim = smoothstep(0.050, 0.020, abs(edge + 0.012)) * seen_ * (1.0 - ease(0.75, 1.0, go));
    c = mix(c, GOLD * (0.55 + 0.6 * smoothstep(-0.5, 0.5, cell.y - cell.x)), rim * 0.95);
    float lip = go > 0.001 ? smoothstep(0.070, 0.0, swirl) : 0.0;
    c += (GOLD * 0.9 + HEX * 0.25) * lip * (1.0 - ease(0.8, 1.0, go));
    solid = go > 0.001 ? smoothstep(-0.010, 0.010, swirl) : 1.0;
    solid *= 1.0 - ease(0.96, 1.0, go);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * リーグ・オブ・レジェンド：標志の足もとに帰還の魔法陣が描かれ、光の柱が標志を細く伸ばして、上へ連れていく。
 * 光の柱の中を昇りつづけ、着くと、六角形の金の扉が真ん中から順に回りながら開いて、戦場が見える。
 */
export const RIFT: Passage = { fragment: FRAGMENT, inside: 2.3, soonest: 3.0, opens: 1.7 };
