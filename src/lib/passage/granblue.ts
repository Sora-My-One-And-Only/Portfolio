import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
float puff(vec2 p) {
  float v = 0.0, a = 0.55;
  for (int i = 0; i < 4; i++) { v += a * abs(noise(p) * 2.0 - 1.0); p = mat2(1.7, 1.1, -1.1, 1.7) * p + 3.1; a *= 0.48; }
  return v * 1.45;
}
/** 標志の上に広がる、朝の空。真ん中の上から日が差す */
vec3 air(vec2 p) {
  vec3 c = mix(vec3(0.80, 0.93, 1.0), vec3(0.16, 0.46, 0.88), smoothstep(-0.9, 1.1, p.y));
  float d = length(p - vec2(0.0, 0.95));
  c += vec3(1.0, 0.95, 0.80) * 0.10 / (d * d + 0.12);
  float a = atan(p.x, 0.95 - p.y);
  return c + vec3(1.0, 0.97, 0.86) * 0.22 * smoothstep(0.45, 0.85, noise(vec2(a * 7.0, 1.0 + time * 0.10))) * smoothstep(1.9, 0.2, d);
}
/** 手前へ迫って、下へ抜けていく雲。昇っていく速さで流れる */
vec4 climb(vec2 p, float i, float from) {
  float s = fract(i / 5.0 + max(0.0, time - from) * 0.42);
  float zoom = mix(3.4, 0.55, s * s * (3.0 - 2.0 * s));
  vec2 q = p * zoom + vec2(i * 7.3, i * 3.1 + s * 2.4);
  float body = puff(q) - 0.60 + 0.14 * smoothstep(0.0, 0.8, abs(p.x));
  float away = puff(q + vec2(0.0, 0.20)) - 0.60 + 0.14 * smoothstep(0.0, 0.8, abs(p.x));
  float light = clamp(0.62 + (body - away) * 1.3, 0.0, 1.0);
  float on = smoothstep(0.0, 0.24, body) * smoothstep(0.0, 0.18, s) * smoothstep(1.0, 0.72, s);
  return vec4(mix(vec3(0.62, 0.77, 0.95), vec3(1.0, 1.0, 0.98), light), on);
}

void main() {
  ${PLACE}
  // 標志から、羽ばたきの風が広がり、触れた所から、宇宙が青空に替わる
  float beat = ease(0.10, 1.35, time);
  float r = length((p - hub.xy) * vec2(0.92, 1.0));
  float gust = fbm(p * 2.3 + vec2(0.0, -time * 0.7)) - 0.5;
  float front = beat * (aspect + 1.7) - 0.15;
  float open = front - r + gust * 0.85;
  vec2 push = normalize(p - hub.xy + 1e-4) * 0.16 * exp(-abs(open) * 3.5) * step(0.02, time);
  vec3 c = space(p - push);
  if (time > 0.05) {
    // 星は、風に引かれて、光の筋になる
    vec2 v = p - hub.xy;
    vec3 pulled = vec3(0.0);
    for (float i = 0.0; i < 6.0; i++) pulled = max(pulled, space(hub.xy + v * (1.0 - 0.035 * i * ease(0.0, 0.8, time)) - push) * (1.0 - i * 0.12));
    c = mix(c, pulled, ease(0.0, 0.35, time));
    c += vec3(0.55, 0.82, 1.0) * exp(-abs(open) * 5.0) * 0.55 * ease(0.1, 0.4, time);
    c = mix(c, air(p), smoothstep(-0.05, 0.22, open));
  }
  // 雲を抜けて、昇っていく
  float rise = ease(0.65, 1.5, time);
  for (float i = 0.0; i < 5.0; i++) {
    vec4 b = climb(p, i, 0.5);
    c = mix(c, b.rgb, b.a * rise * 0.94);
  }
  // 標志は、羽ばたいて、光の中へ飛び立つ
  float fly = ease(0.55, 1.45, time);
  vec2 e = p - hub.xy - vec2(0.0, 1.9 * fly * fly);
  float grow = 1.0 - 0.45 * fly;
  e /= grow;
  e.y += 0.10 * abs(e.x) * sin(time * 11.0) * ease(0.1, 0.4, time) * (1.0 - fly);
  vec4 logo = emblem(hub.xy + e);
  c = over(c, logo * (1.0 - ease(0.75, 1.0, fly)));
  // 飛び立ったあとに残る羽と、星のきらめき
  for (float i = 0.0; i < 3.0; i++) {
    vec2 g = p * (2.6 + i * 1.3) + vec2(0.4 * sin(time * 1.4 + i * 2.0 + p.y * 2.0), time * (0.8 + 0.4 * i) + i * 5.0);
    vec2 id = floor(g);
    float k = hash(id + i * 17.0);
    if (k < 0.62) continue;
    vec2 f = turn(sin(time * 2.0 + k * 40.0) * 0.9 + k * 9.0) * (fract(g) - 0.5);
    float feather = length(vec2(f.x * 0.42, f.y + f.x * f.x * 1.6)) - 0.050 * smoothstep(0.17, -0.12, f.x);
    float on = ease(0.35, 0.9, time) * smoothstep(0.35, 0.10, length(fract(g) - 0.5) - 0.2);
    c = mix(c, k > 0.86 ? vec3(1.0, 0.86, 0.48) : vec3(1.0), smoothstep(0.012, 0.0, feather) * on);
  }

  float solid = 1.0;
  if (arrive > 0.0) {
    // 雲の上へ出る：雲の海が、足もとへ沈んでいく
    float line = 1.35 - arrive * 3.1;
    float swell = (puff(vec2(p.x * 1.5, p.y * 1.5 + arrive * 1.2) + 4.0) - 0.55) * 0.75 + 0.18 * noise(vec2(p.x * 1.1, 3.0));
    float d = line + swell - p.y;
    float away = line + (puff(vec2(p.x * 1.5, p.y * 1.5 + 0.22 + arrive * 1.2) + 4.0) - 0.55) * 0.75 + 0.18 * noise(vec2(p.x * 1.1, 3.0)) - p.y - 0.15;
    vec3 top = mix(vec3(0.66, 0.80, 0.96), vec3(1.0), clamp(0.55 + (d - away) * 1.2, 0.0, 1.0));
    c = mix(c, top, smoothstep(0.9, 0.0, d));
    solid = smoothstep(0.0, 0.12, d) * (1.0 - ease(0.92, 1.0, arrive));
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * GRANBLUE FANTASY: Relink：標志が羽ばたくと、風が広がって、触れた所から宇宙が青空に替わる。
 * 標志は光の中へ飛び立ち、雲を抜けて昇り続け、雲の海の上へ出ると、ページが見える。
 */
export const SKY: Passage = { fragment: FRAGMENT, inside: 1.9, soonest: 2.7, opens: 1.35 };
