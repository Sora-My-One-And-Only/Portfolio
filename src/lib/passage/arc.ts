import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 NIGHT = vec3(0.086, 0.045, 0.148), CREAM = vec3(0.925, 0.882, 0.808);
/** 4 本の色帯。左から、青・緑・黄・赤 */
vec3 hue(int i) { return i == 0 ? vec3(0.455, 0.953, 0.949) : i == 1 ? vec3(0.153, 0.937, 0.518) : i == 2 ? vec3(0.976, 0.812, 0.020) : vec3(0.976, 0.063, 0.102); }
/** 下へ流れる宇宙。絵の端では、折り返してつなぐ */
vec3 falling(vec2 p, float off, float blur) {
  vec3 sum = vec3(0.0); for (int i = 0; i < 7; i++) { vec2 s = skyward(p + vec2(0.0, off + blur * (float(i) / 6.0 - 0.5))); s.y = 1.0 - abs(mod(s.y, 2.0) - 1.0); sum += texture(sky, s).rgb; } return mix(sum / 7.0, vec3(0.012, 0.027, 0.075), shade(p));
}
void main() {
  ${PLACE}
  vec2 q = p - hub.xy; float r = length(q), far = length(vec2(aspect, 1.0)) + length(hub.xy);
  // 着く：4 重の輪が、押した所から順に広がって、地下へ下りる丸い口が開く
  float hole = far * 1.08 * pow(arrive, 1.7), gap = 0.012 + 0.20 * sqrt(arrive) * arrive + 0.05 * min(1.0, arrive * 12.0), cover = arrive > 0.0 ? smoothstep(-pixel, pixel, r - hole) : 1.0;
  if (arrive >= 1.0 || cover <= 0.0) { color = vec4(0.0); return; }
  // 上がる：宇宙が下へ流れ落ちて、線になり、夜の色に沈む
  float rise = max(0.0, time - 0.40), fast = min(rise, 0.7), off = 2.9 * fast * fast + 4.06 * (rise - fast), speed = 5.8 * fast; vec3 c = falling(p, off, speed * 0.055);
  float col = floor(p.x * 46.0), luck = hash(vec2(col, 3.0)), at = fract(p.y * (0.10 + 0.10 * luck) + off * (0.16 + 0.10 * hash(vec2(col, 5.0))) + luck * 9.0), line = step(0.80, luck) * smoothstep(0.5, 0.28, abs(fract(p.x * 46.0) - 0.5)) * smoothstep(0.0, 0.26, at) * smoothstep(0.32, 0.26, at), sink = ease(0.62, 1.12, time);
  c = mix(c, NIGHT, sink); c = mix(c, luck > 0.95 ? hue(int(luck * 997.0) % 4) : CREAM * 0.72, line * ease(0.50, 0.85, time) * 0.62);
  // 走る：4 本の帯が、標志から 28 度の両側へのび、まっすぐ立って、昇降機のレールになる
  float lean = 0.4887 * (1.0 - ease(0.40, 0.84, time)), wide = mix(0.048, 0.080, ease(0.1, 1.1, time)) + 0.030 * ease(0.9, 1.5, time); vec2 way = vec2(-sin(lean), cos(lean)); float along = dot(q, way), across = dot(q, vec2(way.y, -way.x));
  float lead = abs(along) - (time - 0.04) * 6.8; c += vec3(0.05, 0.14, 0.95) * exp(-max(0.0, -2.0 * wide - across) * 13.0) * step(across, -1.9 * wide) * smoothstep(0.0, -0.5, lead) * 0.55;
  for (int i = 0; i < 4; i++) {
    float mid = (float(i) - 1.5) * wide, d = abs(across - mid) - wide * 0.41, tip = abs(along) - (time - 0.04 - 0.05 * float(3 - i)) * 6.8, on = smoothstep(pixel, -pixel, tip) * step(0.041 + 0.05 * float(3 - i), time);
    c = mix(c, NIGHT, on * smoothstep(pixel, -pixel, d - wide * 0.10)); vec3 h = mix(hue(i), CREAM, smoothstep(-0.55, -0.02, tip)); float pulse = fract(along * 0.22 - time * 1.4 + float(i) * 0.06); h = mix(h, vec3(1.0, 0.97, 0.90), 0.42 * exp(-pow((pulse - 0.5) * 11.0, 2.0)) * ease(0.5, 0.9, time)); c = mix(c, h, on * smoothstep(pixel, -pixel, d));
  }
  // 標志は、先にレールを駆け上がっていく
  float up = max(0.0, time - 0.80); up = 8.5 * up * up - 0.06 * sin(min(1.0, max(0.0, time - 0.60) / 0.24) * 3.1416); if (up < 3.0) c = over(c, emblem(p - vec2(0.0, up)));
  if (arrive > 0.0) for (int i = 3; i >= 0; i--) { float edge = hole + gap * (float(i) + 1.0); c = mix(c, NIGHT, smoothstep(pixel, -pixel, r - edge - gap * 0.10)); c = mix(c, hue(i), smoothstep(pixel, -pixel, r - edge + gap * 0.06)); }
  color = vec4(c * cover, cover);
}`;

/**
 * ARC Raiders：標志の耳と同じ 4 本の色帯が、両側へ走り出て、まっすぐ立ってレールになる。標志はそれを駆け上がり、宇宙は下へ流れ落ちて、夜の色に沈む。
 * 着くと、4 重の輪が広がって丸い口が開き、向こうに、同じ 4 本の帯が下りていく表紙がある
 */
export const ARC: Passage = { fragment: FRAGMENT, inside: 1.2, soonest: 1.5, opens: 0.95 };
