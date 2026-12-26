import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 FIRE = vec3(1.0, 0.40, 0.11), HOT = vec3(1.0, 0.74, 0.42);
/** 画面を、まっすぐな割れ目で、次々に 2 つへ分ける。xy はかけらの真ん中、z は縁までの近さ、w は番号。big は、はじめの大きな割れ目だけの近さ */
vec4 cell(vec2 p, out float big) {
  vec2 mid = hub.xy; float size = 1.25 * max(1.0, aspect * 0.80), id = 1.0, near = 1e3; big = 1e3;
  for (int i = 0; i < 7; i++) {
    float way = mod(float(i), 3.0) * 1.0472 + 0.30 + (hash(vec2(id, 3.7)) - 0.5) * 0.8, off = (hash(vec2(id, 9.1)) - 0.5) * size * 0.45; vec2 n = vec2(cos(way), sin(way));
    float d = dot(p - mid, n) - off, s = d < 0.0 ? -1.0 : 1.0; near = min(near, abs(d)); if (i == 2) big = near;
    mid += n * (off + s * size * 0.5); size *= 0.74; id = id * 2.0 + step(0.0, d);
  }
  return vec4(mid, near, id);
}
void main() {
  ${PLACE}
  float big; vec4 one = cell(p, big); float far = length(one.xy - hub.xy), here = length(p - hub.xy), luck = hash(vec2(one.w, 5.3));
  // 砕ける：かけらは、縁から痩せて消えていく。標志のあった所から、外へ
  float gone = 0.40 * ease(0.0, 1.0, arrive * 1.75 - far * 0.30 - luck * 0.22);
  if (arrive >= 1.0 || (gone > 0.0 && one.z < gone)) { float rim = exp(-(gone - one.z) * 46.0) * (1.0 - ease(0.75, 1.0, arrive)); color = vec4(FIRE * rim * 0.75, rim * 0.30); return; }
  // 面が、1 枚ずつ、ちがう向きに傾く。向こうの宇宙が、その分だけずれて見える
  vec2 tilt = vec2(hash(vec2(one.w, 1.0)), hash(vec2(one.w, 2.0))) - 0.5; float set = ease(0.0, 0.42, time - 0.34 - far * 0.26 - luck * 0.10), deep = ease(0.0, 0.50, time - 0.86 - far * 0.16);
  vec2 bent = p + tilt * 0.42 * set; vec3 c = over(space(bent), emblem(bent));
  float face = clamp(0.5 + 1.1 * dot(tilt, vec2(-0.55, 0.85)), 0.0, 1.0), slope = dot(p - one.xy, tilt) * 1.4; vec3 body = mix(vec3(0.020, 0.044, 0.086), vec3(0.17, 0.34, 0.52), face * face * 0.75 + slope * 0.35);
  c = mix(c, c * vec3(0.62, 0.86, 1.10) + body * 0.42, set); c = mix(c, body, deep);
  // 割れ目の火：大きな割れ目が先に、細かい割れ目があとから、外へ走る
  float run = time * 2.5 - here, thin = max(0.0024, pixel * 1.1), wide1 = smoothstep(0.0, 0.10, run), fine = smoothstep(0.0, 0.16, run - 0.62), head = exp(-run * run * 14.0) * step(0.0, run);
  float line = max(wide1 * exp(-big / thin), fine * 0.8 * exp(-one.z / (thin * 0.8))), haze = wide1 * exp(-big * 34.0) * 0.42 + fine * exp(-one.z * 52.0) * 0.26, beat = 0.80 + 0.20 * sin(here * 5.0 - time * 7.0);
  if (time > 0.0) c += (HOT * line * 1.1 + FIRE * haze) * beat * (1.0 + 1.2 * head) * (1.0 + 0.8 * ease(0.0, 0.10, gone));
  color = vec4(c, 1.0);
}`;

/**
 * FINAL FANTASY XVI：見えていた宇宙は、大きな結晶の中に映っていた景色だった。標志の真ん中から、火が割れ目を走り、
 * 面が 1 枚ずつ傾いて、宇宙がずれる。夜の青に沈んだあと、砕けて、結晶の立つ海が見える
 */
export const XVI: Passage = { fragment: FRAGMENT, inside: 1.5, soonest: 1.9, opens: 1.25 };
