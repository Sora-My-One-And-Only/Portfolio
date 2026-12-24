import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** くぐった穴の数 */
uniform float passed;
/** 穴と穴の間の、大きさの比（自然対数） */
const float STEP = 1.55;
const vec2 HALF = vec2(0.61, 1.0);
const vec3 BLUE = vec3(0.03, 0.52, 1.0), ORANGE = vec3(1.0, 0.44, 0.03);

float rim(vec2 q) {
  float a = atan(q.y, q.x);
  return length(q / HALF) + 0.008 * sin(a * 5.0 + time * 3.0) + 0.006 * sin(a * 9.0 - time * 4.1);
}
vec3 hue(float n) { return mod(n, 2.0) < 0.5 ? BLUE : ORANGE; }

/** 穴の開いた、白いパネルの壁。q は、その壁の穴の大きさを 1 とした場所 */
vec3 wall(vec2 q, float n) {
  float size = 0.92;
  vec2 g = q / size + vec2(0.5, 0.5 * mod(n, 2.0));
  vec2 id = floor(g), f = abs(fract(g) - 0.5);
  float edge = (0.5 - max(f.x, f.y)) * size;
  float k = hash(id + n * 7.0);
  vec3 c = vec3(0.87, 0.885, 0.895) * (0.9 + 0.1 * k);
  if (k > 0.86) c *= 0.42;
  c = mix(vec3(0.15, 0.16, 0.17), c, smoothstep(0.004, 0.016, edge));
  c *= 0.72 + 0.28 * smoothstep(5.0, 0.8, length(q));
  return c;
}

void main() {
  ${PLACE}
  // 奥へ行くほど、穴の並びが少しずつ曲がって見える
  vec2 q = p - hub.xy * (1.0 - ease(0.3, 1.6, time));
  q = turn(0.35 * sin(passed * 0.7) * ease(0.6, 1.6, time)) * q;
  float e = rim(q);
  float n = max(0.0, ceil(passed - log(max(e, 1e-4)) / STEP));
  float s = exp(STEP * (passed - n));

  vec3 c = n < 0.5 ? space(p) : wall(q / s, n);
  // 自分の穴の縁と、ひとつ手前の、いま中をのぞいている穴の縁
  float own = e / s, before = e / (s * exp(STEP));
  if (n < 0.5) {
    c = over(c, emblem(p) * (1.0 - ease(0.3, 0.42, time)));
    c = mix(c, c * 0.62, ease(0.0, 0.7, time) * 0.5);
  }
  float lit = smoothstep(0.0, 0.06, s);
  c = mix(c, hue(n) * 1.06, exp(-(own - 1.0) * 8.0) * 0.85 * lit) + hue(n) * exp(-(own - 1.0) * 2.2) * 0.12 * lit;
  if (n > 0.5) {
    float ring = smoothstep(0.88, 1.0, before);
    c = mix(c, hue(n - 1.0) * 1.05 + 0.2 * ring * ring, ring);
    c += hue(n - 1.0) * 0.12 * smoothstep(0.5, 1.0, before);
  }
  // 標志は、開いた穴へ、回りながら落ちていく
  float fall = ease(0.24, 1.45, time);
  float small = pow(1.0 - fall, 2.4);
  if (small > 0.004 && time > 0.2) {
    vec2 m = turn(fall * 5.2) * (p - hub.xy * (1.0 - fall)) / small + hub.xy;
    c = over(c, emblem(m) * ease(0.24, 0.36, time));
  }

  float solid = 1.0;
  if (arrive > 0.0) {
    float last = 0.012 * exp(6.4 * arrive * (0.55 + 0.45 * arrive));
    float r = rim(p) / last;
    solid = smoothstep(0.93, 0.97, r);
    float ring = smoothstep(1.16, 1.0, r) * solid;
    c = mix(c, ORANGE * 1.06, exp(-(max(r, 1.0) - 1.0) * 6.0) * 0.85);
    c = mix(c, ORANGE * 1.05 + 0.2 * ring * ring, ring);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/** はじめの穴は、ゆっくり開き、くぐり始めると速くなる */
const passed = (time: number) => -3.4 + 3.6 * Math.min(1, time / 1.1) ** 0.7 + 1.7 * Math.max(0, time - 0.75);

/**
 * Portal 2：標志のうしろに青い穴が開き、標志が回りながら落ちていく。追ってくぐると、白い壁に次の穴、その奥にまた次の穴が、青と橙で交互に続く。
 * 最後の橙の穴の向こうに、試験室のページが見える。
 */
export const PORTAL: Passage = {
  fragment: FRAGMENT,
  inside: 2,
  soonest: 2.9,
  opens: 1.2,
  uniforms(put, gl, { time }) {
    gl.uniform1f(put('passed'), passed(time));
  },
};
