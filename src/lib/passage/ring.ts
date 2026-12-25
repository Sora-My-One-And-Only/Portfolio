import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 GOLD = vec3(1.0, 0.74, 0.28);

/** 標志を幹にして、宇宙いっぱいに枝分かれしていく黄金の枝。x は枝までの距離、y は枝先ほど大きい */
vec2 branches(vec2 p, float grown) {
  float best = 9.0, tip = 0.0, len = 0.40, wide = 0.020;
  for (float i = 0.0; i < 9.0; i++) {
    float reach = clamp(grown * 9.0 - i, 0.0, 1.0);
    if (reach <= 0.0) break;
    float t = clamp(p.y / (len * reach), 0.0, 1.0);
    float d = length(p - vec2(0.012 * sin(p.y * 30.0 + i), len * reach * t)) - wide * mix(1.0, 0.6, t);
    if (d < best) { best = d; tip = i + t; }
    p.y -= len;
    p.x = abs(p.x) - 0.004;
    p = turn(-0.40 - 0.05 * i) * p;
    len *= 0.80; wide *= 0.66;
  }
  return vec2(best, tip);
}

/** 黄金の霧の中を、奥へ進み続ける */
vec3 mist(vec2 p) {
  vec3 c = vec3(0.0);
  float sum = 0.0;
  for (float i = 0.0; i < 4.0; i++) {
    float s = fract(i / 4.0 + time * 0.20);
    vec2 q = p * mix(2.6, 0.35, s) + i * 7.7;
    float cloud = fbm(q + 0.8 * fbm(q * 1.7 + time * 0.10));
    float w = sin(s * 3.14159);
    c += w * mix(vec3(0.42, 0.25, 0.08), vec3(1.0, 0.86, 0.54), smoothstep(0.30, 0.72, cloud));
    sum += w;
  }
  c /= sum;
  c *= 0.62 + 0.55 * exp(-length(p) * 0.9);
  // 流れる光の筋
  float a = atan(p.y, p.x), r = length(p);
  vec2 lane = vec2(cos(a), sin(a)) * 9.0;
  float streak = smoothstep(0.62, 0.92, noise(lane + 1.4 * log(r + 0.05) - time * 1.1));
  return c + GOLD * streak * 0.42 * smoothstep(0.05, 0.7, r);
}

vec3 leaves(vec3 c, vec2 p, float amount) {
  for (float i = 0.0; i < 3.0; i++) {
    float s = 5.0 - i * 1.4;
    vec2 q = p * s * exp(-0.2 * time) + vec2(-time * (0.8 + 0.3 * i), time * (0.7 + 0.2 * i)) + i * 11.0;
    vec2 id = floor(q);
    float k = hash(id);
    if (k > amount) continue;
    vec2 f = turn(time * (1.5 + k * 3.0) + k * 40.0) * (fract(q) - 0.5);
    f.y *= 1.0 + 1.8 * abs(sin(time * 1.7 + k * 30.0));
    c = mix(c, vec3(1.0, 0.86, 0.48), smoothstep(0.13, 0.08, length(f * vec2(0.6, 1.5))) * 0.92);
  }
  return c;
}

void main() {
  ${PLACE}
  float grown = ease(0.0, 1.35, time);
  vec2 base = hub.xy - vec2(0.0, hub.z * 0.92);
  // 枝に引かれて、宇宙がわずかに歪む
  vec2 q = (p - base) / 1.02;
  float near = 1.0 + 0.55 * ease(0.7, 1.8, time);
  vec2 v = (p - base * (1.0 - ease(0.7, 1.7, time))) / near;
  vec3 c = space(mix(p, hub.xy + (p - hub.xy) / near, ease(0.7, 1.7, time)));
  // 宇宙の色が、黄金へ変わる
  float warm = ease(0.1, 1.2, time - 0.35 * length(q - vec2(0.0, 0.7)));
  c = mix(c, luma(c) * GOLD * 2.2 + vec3(0.10, 0.07, 0.02), warm * 0.85);
  // 標志も、金の粉になって、枝へ昇っていく
  float lift = ease(0.55, 1.35, time);
  vec2 e = p;
  float fine = hash(floor(p * 90.0));
  e.y -= lift * lift * (0.25 + 0.9 * fine);
  e.x += lift * (noise(vec2(p.y * 7.0, time * 2.0)) - 0.5) * 0.35;
  vec4 logo = emblem(e);
  logo *= 1.0 - ease(0.30 + 0.5 * fine, 0.75 + 0.5 * fine, lift + 0.12 * fine);
  logo.rgb = mix(logo.rgb, vec3(1.0, 0.82, 0.45) * logo.a, ease(0.1, 0.6, time));
  if (time > 0.02) {
    vec2 b = branches(v, grown);
    float glow = exp(-max(b.x, 0.0) * 26.0) * ease(0.0, 0.4, time);
    c += GOLD * glow * 0.75;
    c = mix(c, mix(vec3(1.0, 0.80, 0.38), vec3(1.0, 0.95, 0.76), b.y / 9.0), smoothstep(pixel * 1.5, -pixel, b.x) * ease(0.0, 0.25, time));
  }
  c = over(c, logo);
  c = leaves(c, p, 0.5 * ease(0.5, 1.4, time));
  // 枝の奥から、黄金の霧が押し寄せる
  float veil = ease(0.0, 1.0, (time - 1.05) * 1.5 - 0.28 * length(p - hub.xy) + 0.5 * (fbm(p * 2.2 + 3.0) - 0.5));
  c = mix(c, mist(p), veil);
  if (time > 1.7) c = leaves(c, p, 0.5);

  float solid = 1.0;
  if (arrive > 0.0) {
    // 霧の門：真ん中から裂けて、霧が左右へ巻きながら、晴れていく
    float torn = fbm(vec2(p.x * 1.6, p.y * 2.4 + time * 0.35)) - 0.5 + 0.4 * (fbm(p * 6.0 + 9.0) - 0.5);
    float open = arrive * (aspect + 1.1) - 0.35;
    float d = abs(p.x) * (0.80 + 0.25 * abs(p.y)) + torn * 0.85 - open;
    solid = smoothstep(-0.16, 0.22, d);
    c += vec3(1.0, 0.86, 0.55) * 0.55 * exp(-abs(d) * 7.0) * (1.0 - arrive);
    solid *= 1.0 - ease(0.86, 1.0, arrive);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * ELDEN RING：標志を根もとにして、黄金の枝が宇宙いっぱいに枝分かれし、標志は金の粉になって枝へ昇る。
 * 押し寄せる黄金の霧を進み、霧の門が真ん中から裂けて晴れると、ページが見える。
 */
export const RING: Passage = { fragment: FRAGMENT, inside: 2.0, soonest: 2.7, opens: 1.5 };
