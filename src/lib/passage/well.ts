import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 井戸を落ちた深さ */
uniform float fallen;

vec3 tint(float n) { return 0.5 + 0.5 * cos(TAU * (n * 0.19 + vec3(0.72, 0.42, 0.86))); }

/** 井戸の内側：ドットのれんがでできた、四角い縦穴。奥へ、奥へと落ちていく */
vec3 shaft(vec2 q) {
  vec2 s = abs(q);
  float m = max(s.x, s.y);
  bool side = s.x > s.y;
  float z = 0.62 / max(m, 0.012);
  float along = z + fallen;
  float u = (side ? q.y : q.x) / max(m, 0.012);
  vec2 g = vec2(u * 4.0 + (side ? 9.0 : 0.0) + step(0.0, side ? q.x : q.y) * 21.0, along * 2.6);
  g.x += 0.5 * mod(floor(g.y), 2.0);
  vec2 id = floor(g), f = fract(g);
  float k = hash(id);
  // 降りるにつれて、部屋ごとに色が変わる
  vec3 hue = tint(floor(along / 3.2));
  vec3 c = mix(vec3(0.10, 0.06, 0.18), hue * 0.34, 0.55) * (0.55 + 0.6 * k);
  float wide = 0.07 + 0.03 * z;
  if (f.x < wide || f.y < wide * 0.7) c *= 0.4;
  if (f.y > 0.86) c = mix(c, hue * 0.75, 0.7);
  // 壁に生えた草と、灯
  if (k > 0.72 && f.y < 0.5 && hash(vec2(floor(g.x * 5.0), id.y)) > 0.4) c = mix(c, tint(floor(along / 3.2) + 2.0) * 0.75, 0.8);
  float lamp = hash(vec2(floor(along * 0.65), side ? step(0.0, q.x) : 2.0 + step(0.0, q.y)));
  if (lamp > 0.55) {
    vec2 at = vec2(u, (fract(along * 0.65) - 0.5) * 1.6);
    float d = length(at);
    c += hue * 0.55 / (1.0 + d * d * 9.0);
    if (max(abs(at.x) * 1.8, abs(at.y) * 0.8) < 0.11) c = mix(hue, vec3(1.0), 0.7);
  }
  return c * mix(1.0, 0.05, smoothstep(2.5, 9.0, z)) * smoothstep(0.0, 0.1, m) * 1.25;
}

/** 卵の形。1 が輪郭 */
float egg(vec2 q) { return length(q * vec2(1.0 + 0.16 * q.y, 0.80)); }

void main() {
  ${PLACE}
  // ドットが、だんだん粗くなる
  float rough = floor(1.0 + 5.0 * ease(0.05, 0.6, time)) * 2.0 / 180.0 * 0.4;
  if (time > 0.6) rough = 2.0 / 180.0;
  vec2 grid = time < 0.03 ? p : (floor(p / rough) + 0.5) * rough;
  vec3 c = over(space(grid), emblem(grid));
  // 色の数も減らす
  float few = ease(0.15, 0.65, time);
  c = mix(c, floor(c * 6.0 + 0.5) / 6.0 * vec3(1.0, 0.92, 1.12), few);

  // 升目が、下から崩れ落ちて、井戸の口が開く
  const float BLOCK = 24.0 / 180.0;
  float hole = 0.0;
  vec3 top = vec3(0.0);
  bool kept = false;
  for (float i = 0.0; i < 9.0; i++) {
    // この場所へ落ちてきた升を、下の段から順に探す
    vec2 id = vec2(floor(grid.x / BLOCK), floor(grid.y / BLOCK) + i);
    float when = 0.55 + 0.42 * length(id * BLOCK) * 0.7 + 0.22 * hash(id);
    float s = max(0.0, time - when);
    float drop = 3.6 * s * s;
    vec2 at = grid + vec2(0.0, drop);
    if (floor(at.y / BLOCK) != id.y) continue;
    at = (floor(at / (2.0 / 180.0)) + 0.5) * 2.0 / 180.0;
    vec3 face = over(space(at), emblem(at));
    face = floor(face * 6.0 + 0.5) / 6.0 * vec3(1.0, 0.92, 1.12);
    vec2 f = fract(at / BLOCK);
    if (s > 0.0 && (f.x < 0.09 || f.y > 0.91)) face += 0.10;
    top = face; kept = true;
    break;
  }
  if (time > 0.5) c = kept ? top : shaft(grid);

  float solid = 1.0;
  if (arrive > 0.0) {
    // 底で待っていた卵が割れて、中から部屋の明かりがこぼれる
    float size = 0.03 * exp(5.2 * arrive);
    vec2 cell = (floor(p / (2.0 / 180.0)) + 0.5) * 2.0 / 180.0;
    float e = egg(cell / size);
    vec3 shell = mix(vec3(1.0, 0.50, 0.77), vec3(1.0, 0.89, 0.48), step(0.5, fract((cell.x / size) * 2.0 + step(0.5, fract(cell.y / size * 1.5)) * 0.5)));
    c += vec3(1.0, 0.75, 0.55) * 0.5 * exp(-max(e - 1.0, 0.0) * 3.0);
    if (e < 1.16) c = vec3(0.10, 0.06, 0.19);
    if (e < 1.08) c = shell;
    if (e < 0.86) c = vec3(1.0, 0.97, 0.86);
    solid = step(0.80, e);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * ANIMAL WELL：宇宙と標志が粗いドットになり、升目ごとに崩れ落ちて、井戸の口が開く。
 * 灯のともる縦穴を落ちていくと、底に卵があり、割れた中から、部屋の明かりが見える。
 */
export const WELL: Passage = {
  fragment: FRAGMENT,
  inside: 1.9,
  soonest: 2.8,
  opens: 1.25,
  uniforms(put, gl, { time }) {
    const s = Math.max(0, time - 0.5);
    gl.uniform1f(put('fallen'), 5.2 * s * s / (s + 0.8));
  },
};
