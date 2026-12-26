import { Color, type ShaderMaterial } from 'three';
import { toon } from './look';

/**
 * 古い石に刻まれた、星座のような細い線。点を、いくつかの隣の点と結ぶ（塔・石の壁・鉄の板の縁に使う）。
 * 返すのは、x が線、y が点の明るさ
 */
export const STARS = `
vec2 spark(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 u = p - a, v = b - a; return length(u - v * clamp(dot(u, v) / dot(v, v), 0.0, 1.0)); }
vec2 stars(vec2 p, float thin) {
  vec2 i = floor(p); float line = 9.0, dots = 9.0, px = max(fwidth(p.x), fwidth(p.y)) + 1e-5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i + vec2(x, y), a = c + 0.18 + 0.64 * spark(c), h = spark(c + 7.3), r = c + vec2(1.0, 0.0), u = c + vec2(0.0, 1.0);
    dots = min(dots, length(p - a) - 0.035 - 0.045 * h.x);
    if (h.x > 0.36) line = min(line, seg(p, a, r + 0.18 + 0.64 * spark(r)));
    if (h.y > 0.52) line = min(line, seg(p, a, u + 0.18 + 0.64 * spark(u)));
  }
  float w = max(thin, px * 0.6);
  return vec2(smoothstep(w + px, w - px * 0.5, line) * min(1.0, thin / px * 1.6), smoothstep(px, -px, dots) * min(1.0, 0.09 / px));
}`;
export const [AMBER, BLUE] = [new Color('#ff8a2b'), new Color('#4fd8ff')];

const LIT = 'uniform vec3 amber, blue; uniform float lit, glowing;';

/** 星の線の入った、暗い石。lit（0〜1）の高さまで、線が橙から青へ変わる。map は、石の表面の場所（vec2 q）を決める GLSL */
export function starStone({ map, tall, lit, glow = 1, edge = '' }: { map: string; tall: number; lit: { value: number }; glow?: number; edge?: string }): ShaderMaterial {
  return toon({
    flat: true, soft: 0.12, lib: `${LIT}${STARS}`, uniforms: { amber: { value: AMBER }, blue: { value: BLUE }, lit, glowing: { value: glow } },
    paint: 'base *= 0.90 + 0.12 * sin(vSpot.y * 3.1 + sin(vSpot.x * 2.0 + vSpot.z * 2.6)) * sin(vSpot.x * 1.7 + vSpot.z * 1.3);',
    glow: `{ vec2 q = vec2(0.0); float show = 1.0; ${map}
      vec2 s = stars(q, 0.012) * show; ${edge}
      float done = smoothstep(lit + 0.012, lit - 0.012, vSpot.y / ${tall.toFixed(2)}); vec3 tone = mix(amber, blue, done);
      float front = exp(-pow((vSpot.y / ${tall.toFixed(2)} - lit) * 26.0, 2.0)) * step(0.004, lit) * step(lit, 0.996);
      c += tone * (s.x * 0.75 + s.y * 1.5) * glowing * (1.0 + length(at - cameraPosition) / 150.0) * (1.0 + front * 2.5) * (1.0 - veil) * (1.0 - 0.7 * pull); }`,
  });
}
