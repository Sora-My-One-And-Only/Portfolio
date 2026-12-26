import { PAPER_CUT } from '../persona/paper';
import { HEAD, PLACE, smooth } from './shared';
import type { Passage } from './types';

/** 1 秒のコマ数。ページの動き（lib/persona/burst の BEAT）と同じ、止まりながら進む調子 */
const RATE = 12.05;

const FRAGMENT = `${HEAD}${PAPER_CUT}
/** 井戸の真ん中。標志から、ページの表紙の星の所まで移る */
uniform vec2 pit;
/** 着いてから何コマ目か（0 なら、まだ閉じている） */
uniform float torn;
const vec3 INK = vec3(0.024, 0.022, 0.024), RED = vec3(0.906, 0.102, 0.102), DEEP = vec3(0.62, 0.05, 0.06), WHITE = vec3(0.97, 0.965, 0.955);

/** 宇宙と標志を、黒い紙に、赤いインク 1 色で刷り直したもの。標志だけは、白く抜く */
vec3 printed(vec2 p) {
  vec4 logo = emblem(p);
  vec3 c = mix(INK, DEEP, dots(p, 23.0, clamp(luma(space(p)) * 1.7, 0.0, 0.6)));
  return mix(c, WHITE, smoothstep(0.35, 0.55, luma(logo.rgb) + logo.a * 0.12));
}
/** 星形の穴を開けた紙を重ねた井戸。奥へ落ちていく */
vec3 well(vec2 p, float flow) {
  float base = floor(flow), part = fract(flow);
  vec3 c = INK;
  for (int i = 7; i >= 0; i--) {
    float j = float(i) - base, r = 4.6 * pow(0.62, float(i) - part), k = mod(j, 4.0), spin = (rnd(j + 3.0) - 0.5) * 1.4;
    vec3 tint = k < 1.0 ? INK : k < 2.0 ? vec3(0.085, 0.075, 0.078) : k < 3.0 ? INK : mix(INK, DEEP, dots(p, 23.0, 0.1 + 0.34 * clamp(1.0 - length(p) * 0.4, 0.0, 1.0)));
    c = mix(c, c * 0.28, smoothstep(-pixel, pixel, star(p + vec2(-0.02, 0.034) * (0.5 + r), r, 9.0, 0.56, 0.42, spin, j * 13.0)));
    float edge = star(p, r, 9.0, 0.56, 0.42, spin, j * 13.0);
    c = mix(c, tint + 0.12, smoothstep(-pixel * 2.4, -pixel * 1.2, edge) * step(edge, 0.0));
    c = mix(c, tint, smoothstep(-pixel * 0.7, pixel * 0.7, edge));
  }
  return c;
}
/** 赤いばつの目。縁から、どれだけ外にいるか */
float crossed(vec2 p, float r, float lean) {
  p = turn(lean) * p / r;
  vec2 a = turn(0.80) * p, b = turn(-0.68) * p;
  return min(max(abs(a.x) - 0.24 - 0.10 * a.y, abs(a.y) - 1.0), max(abs(b.x) - 0.24 + 0.10 * b.y, abs(b.y) - 0.92)) * r;
}
/** 飛び散る紙きれ。三角と、ゆがんだ四角 */
vec4 scraps(vec2 p, float n) {
  vec4 sum = vec4(0.0);
  for (float i = 0.0; i < 18.0; i++) {
    vec3 k = hash3(i + 5.0);
    float a = (i + k.x * 0.8) / 18.0 * TAU, far = (0.35 + 0.65 * k.y) * n * 0.36;
    vec2 q = turn(k.z * 9.0 + n * (k.x - 0.5) * 1.6) * (p - vec2(cos(a), sin(a)) * far);
    float big = 0.05 + 0.10 * k.z, d = max(max(q.y - big * 0.8, -q.y - big * 0.7 + q.x * 0.4), max(q.x * 0.8 + q.y * 0.5, -q.x * 0.9 + q.y * 0.3) - big * 0.7);
    vec3 tint = mod(i, 3.0) < 1.0 ? WHITE : mod(i, 3.0) < 2.0 ? RED : INK;
    sum = mix(sum, vec4(WHITE, 1.0), smoothstep(pixel, -pixel, d - 0.007));
    sum = mix(sum, vec4(tint, 1.0), smoothstep(pixel, -pixel, d));
  }
  return sum;
}

void main() {
  ${PLACE}
  float n = floor(time * ${RATE} + 0.02), tick = n / ${RATE};
  vec3 c;
  if (n < 1.0) c = over(space(p), emblem(p));
  else {
    // 切り口は、標志を斜めに横切る。上と下の紙が、ずれて、離れていく
    vec2 along = vec2(0.927, 0.375), across = vec2(-0.375, 0.927), at = p - hub.xy;
    float side = dot(at, across) + 0.02 * (abs(fract(dot(at, along) * 2.3) - 0.5) - 0.25), gap = n < 6.0 ? 0.0 : n < 7.0 ? 0.045 : n < 8.0 ? 0.26 : n < 9.0 ? 0.74 : n < 10.0 ? 1.5 : 9.0;
    float up = side > 0.0 ? 1.0 : -1.0, inside_ = abs(side) - gap;
    // 井戸と、底の黒い星。面をかぶっていないうさぎの、赤い目だけが見える
    vec2 q = p - pit;
    c = well(q, 1.0 + max(0.0, tick - 0.5) * 3.4);
    float wake = n < 9.0 ? 0.0 : n < 10.0 ? 0.55 : n < 11.0 ? 1.14 : n < 12.0 ? 0.94 : 1.0, seed = floor(n / 3.0);
    if (wake > 0.0) {
      float hole = star(q, 0.56 * wake, 11.0, 0.62, 0.5, 0.3, 4.0 + mod(seed, 3.0));
      c = mix(c, WHITE, smoothstep(pixel, -pixel, hole - 0.022));
      c = mix(c, INK, smoothstep(pixel, -pixel, hole));
      // ときどき、横を見る。待っている間は、ゆっくりまばたきする
      float look = mod(n, 22.0) > 15.0 && mod(n, 22.0) < 19.0 ? -0.035 : 0.0, lid = mod(n, 26.0) > 23.0 ? 0.34 : 1.0;
      vec2 e = vec2(q.x - look, q.y / lid) / wake;
      float eyes = min(crossed(e - vec2(-0.132, 0.012), 0.086, 0.12), crossed(e - vec2(0.140, 0.0), 0.106, -0.10));
      c = mix(c, RED, smoothstep(pixel, -pixel, eyes));
    }
    if (inside_ > 0.0) {
      vec2 from = p - across * up * gap - along * up * gap * 0.42;
      vec3 sheet = over(space(from), emblem(from));
      // 標志を中心に、星の形で、2 色の刷り物に替わっていく
      float grown = n < 2.0 ? 0.98 : n < 3.0 ? 1.6 : n < 4.0 ? 2.6 : 9.0, edge = star(from - hub.xy, grown * hub.z * 1.3, 10.0, 0.62, 0.55, n * 0.7, n * 5.0);
      if (n < 4.0) sheet = mix(sheet, WHITE, smoothstep(pixel, -pixel, edge - 0.026));
      sheet = mix(sheet, printed(from), smoothstep(pixel, -pixel, edge));
      // 切り口には、紙の白い芯が見える。下に落ちる影は、ぼかさない
      float core = 0.012 + 0.03 * noise(vec2(dot(from - hub.xy, along) * 11.0, up * 3.0));
      if (n >= 5.0) sheet = mix(sheet, WHITE, step(inside_, n < 6.0 ? 0.03 * smoothstep(2.4, 0.0, abs(dot(at, along))) : core));
      c = sheet;
    } else if (gap < 8.0) c *= mix(0.3, 1.0, step(0.05, -inside_ + 0.0) );
  }
  float solid = 1.0;
  vec4 bits = vec4(0.0);
  if (torn > 0.0) {
    // 目のいた所から、ページが裂けて開く。白い芯、その外に、赤い紙がひとまわり
    vec2 q = p - pit;
    float r = torn < 2.0 ? 0.34 : torn < 3.0 ? 0.78 : torn < 4.0 ? 0.70 : torn < 5.0 ? 1.25 : torn < 6.0 ? 2.3 : torn < 7.0 ? 4.2 : 99.0;
    float hole = star(q, r, 12.0, 0.60, 0.6, torn * 0.5, torn * 7.0), ring = star(q, r * 1.30 + 0.05, 12.0, 0.66, 0.6, torn * 0.5 + 0.2, torn * 7.0 + 3.0);
    c = mix(c, INK, smoothstep(pixel, -pixel, ring - 0.05));
    c = mix(c, RED, smoothstep(pixel, -pixel, ring));
    c = mix(c, WHITE, smoothstep(pixel, -pixel, hole - 0.035));
    solid = r > 50.0 ? 0.0 : smoothstep(-pixel, pixel, hole);
    if (torn < 8.0) bits = scraps(q, torn);
  }
  color = mix(vec4(c, 1.0) * solid, vec4(bits.rgb, 1.0), bits.a);
}`;

/**
 * Persona 5：押した瞬間、宇宙が、標志のまわりから、黒と赤の 2 色の刷り物に替わり、斜めに 1 本、すぱっと切られて、上と下へ離れていく。
 * 切り口の向こうは、星形の穴を重ねた井戸。底の黒い星から、赤いばつの目が、こちらを見ている。その目のいた所が裂けて、ページの表紙が開く。
 * 動きは、どれも毎秒 12 コマ。止まりながら進む
 */
export const PERSONA: Passage = {
  fragment: FRAGMENT, inside: 0.86, soonest: 1.55, opens: 0.68,
  uniforms(put, gl, { time, arrive }) {
    const aspect = innerWidth / innerHeight, slim = innerWidth < 1024, k = smooth(0.5, 1.25, Math.floor(time * RATE) / RATE), go = slim ? [0, 0.42] : [-0.4 * aspect, 0.14];
    gl.uniform2f(put('pit'), go[0] * k, 0.08 + (go[1] - 0.08) * k);
    gl.uniform1f(put('torn'), arrive <= 0 ? 0 : 1 + Math.floor(arrive * 7.4));
  },
};
