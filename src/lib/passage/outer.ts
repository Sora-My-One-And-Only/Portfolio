import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 PALE = vec3(0.62, 0.84, 1.0);

/** 巻きもどる記憶：同じ景色が、渦を巻きながら、奥から手前へ何枚も重なって流れる */
vec3 memory(vec2 p) {
  float r = length(p), a = atan(p.y, p.x);
  float depth = log(r + 0.0004);
  vec3 c = vec3(0.010, 0.016, 0.034);
  float flow = time * 1.5;
  // 渦を巻く光の筋
  for (float i = 0.0; i < 3.0; i++) {
    float arms = 3.0 + i * 2.0;
    float s = a * arms / TAU + depth * (0.75 + 0.2 * i) * (mod(i, 2.0) * 2.0 - 1.0) + flow * (0.32 + 0.1 * i);
    float lane = floor(s);
    float f = abs(fract(s) - 0.5);
    // 左の端で、筋の番号が一周つながるようにする
    float n = noise(vec2(depth * 3.0 + flow * 2.4 + i * 9.0, mod(lane, arms) * 3.7));
    c += mix(PALE, vec3(0.45, 0.42, 1.0), i * 0.4) * smoothstep(0.085, 0.0, f) * n * n * 0.95 * smoothstep(0.0, 0.28, r);
  }
  // 過ぎていった時間の輪
  float ring = fract(depth * 0.62 + flow * 0.9);
  c += PALE * smoothstep(0.055, 0.0, abs(ring - 0.5)) * 0.30 * smoothstep(0.05, 0.5, r);
  c += vec3(0.85, 0.94, 1.0) * 0.0035 / (r * r + 0.004);
  return c;
}

void main() {
  ${PLACE}
  float pull = ease(0.1, 1.5, time);
  // 太陽が爆発する：標志の光が 1 点に縮み、青白い殻が広がって、宇宙ごとのみこむ
  float squeeze = ease(0.1, 0.62, time);
  vec2 q = (p - hub.xy);
  float d = length(q);
  vec2 near = hub.xy + q * (1.0 + 2.2 * squeeze * exp(-d * 1.4));
  vec3 c = space(near) * (1.0 - 0.5 * squeeze);
  float small = 1.0 - 0.985 * pow(squeeze, 1.7);
  c = over(c, emblem(hub.xy + turn(squeeze * 1.6) * q / small) * (1.0 - ease(0.52, 0.64, time)));
  c += vec3(0.80, 0.93, 1.0) * 0.010 / (d * d + 0.012) * ease(0.35, 0.65, time) * (1.0 - ease(0.8, 1.2, time));
  float reach = 2.9 * pow(ease(0.6, 1.75, time), 1.3) * max(1.0, aspect * 0.6);
  if (reach > 0.0) {
    float a = atan(q.y, q.x);
    float wisps = fbm(vec2(cos(a), sin(a)) * 2.6 + vec2(d * 1.4 - time * 0.7, 0.0)) * 0.6 + fbm(q * 4.0) * 0.4;
    float at = d - reach * (0.88 + 0.2 * wisps);
    c = mix(c, memory(q), smoothstep(0.03, -0.22, at));
    float shell = exp(-abs(at) * mix(16.0, 6.0, step(at, 0.0))) * (1.0 - ease(1.5, 2.0, time));
    c += vec3(0.30, 0.70, 1.0) * shell * (0.5 + 0.7 * wisps) + vec3(0.9) * shell * shell * 0.32;
  }

  float solid = 1.0;
  if (arrive > 0.0) {
    // 記憶が遠のいて暗くなり、まぶたが開く。一度うっすら開いて、少し閉じ、それから、はっきり目が覚める
    c = mix(c, vec3(0.012, 0.010, 0.016), ease(0.0, 0.22, arrive));
    float open = 0.16 * ease(0.16, 0.34, arrive) - 0.10 * ease(0.36, 0.50, arrive) + 2.6 * pow(ease(0.50, 1.0, arrive), 1.6);
    float x = p.x / (aspect * 1.12), lid = open * (1.0 - x * x) - abs(p.y + 0.05 * x * x);
    float soft = 0.05 + 0.22 * open;
    // たき火の色が、まぶたの縁に透ける
    c += vec3(1.0, 0.42, 0.14) * exp(-max(-lid, 0.0) * 8.0) * 0.36 * smoothstep(0.0, 0.10, open);
    solid = 1.0 - smoothstep(0.0, soft, lid);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * Outer Wilds：標志の光が縮んで爆発し、青い殻が宇宙をのみこむ。中では、記憶が渦を巻いて巻きもどる。
 * やがて暗くなり、まぶたが開くと、たき火のそばで目が覚める。
 */
export const OUTER: Passage = { fragment: FRAGMENT, inside: 2, soonest: 2.9, opens: 1.5 };
