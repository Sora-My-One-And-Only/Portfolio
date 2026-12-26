import { NOISE } from '../../finale/gl';

export type Rgb = [number, number, number];
export const rgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

/** 空気の色。奥のものほど、この色へ溶けていく。s は画面の位置（真ん中が 0、上下の端が ±1） */
export const AIR = `
uniform vec3 skyT, skyM, skyL, sunC; uniform vec4 sun; uniform vec2 cam; uniform vec3 fit; uniform float time; // fit：画面の横の広さ・縦の広さ・縦の真ん中
vec3 air(vec2 s) { float y = s.y * 0.5 + 0.5; vec3 c = mix(skyL, skyM, smoothstep(-0.05, 0.50, y)); c = mix(c, skyT, smoothstep(0.42, 1.08, y)); vec2 d = s - sun.xy; float r = dot(d, d) * sun.z; return c + sunC * sun.w * (0.62 * exp(-r) + 0.38 * exp(-r * 5.0)); }
${NOISE}`;

/** いちばん奥：空の色・ゆっくり流れる霧・星 */
export const SKY = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform float stars, rays;
${AIR}
void main() { vec2 s = vec2((uv.x * 2.0 - 1.0) * fit.x, (uv.y * 2.0 - 1.0) * fit.y + fit.z); vec3 c = air(s);
  vec2 w = s + cam * 0.10; float f = fbm(w * vec2(0.9, 1.9) + vec2(time * 0.010, 3.0)), g = fbm(w * vec2(1.7, 3.4) + vec2(-time * 0.016, 9.0) + f);
  c = mix(c, mix(skyM, sunC, 0.18) * 1.12, smoothstep(0.38, 0.80, f) * 0.34); c *= 0.90 + 0.22 * smoothstep(0.25, 0.75, g);
  // 光の筋：光の芯から、扇のように
  vec2 d = s - sun.xy; vec2 u = d / max(length(d), 0.001); float beam = noise(u * 4.2 + vec2(9.0, time * 0.05)) * noise(u * 11.0 + vec2(time * 0.07, 4.0)); c += sunC * rays * smoothstep(0.18, 0.62, beam) * exp(-dot(d, d) * 0.55);
  vec2 k = (s + cam * 0.04) * 13.0, i = floor(k), q = fract(k) - 0.5; float h = hash(i); q -= (vec2(hash(i + 3.1), hash(i + 7.7)) - 0.5) * 0.7; c += stars * step(0.72, h) * smoothstep(0.050, 0.0, length(q)) * (0.45 + 0.4 * sin(time * (0.6 + h) + h * 40.0)) * smoothstep(-0.3, 0.7, s.y);
  o = vec4(c, 1.0); }`;
