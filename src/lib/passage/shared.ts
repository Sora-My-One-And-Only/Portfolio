import { NOISE } from '../finale/gl';

/** どの道のりのシェーダーも、これで始める。座標は、画面の真ん中を 0、高さの半分を 1 とし、上を正とする */
export const HEAD = `#version 300 es
precision highp float;
/** 表紙の宇宙（動いている画布をそのまま写す）と、押した標志（濃さを掛けた色） */
uniform sampler2D sky, mark;
/** 宇宙の画布が、画面のどこにあるか（左・上・幅・高さ。画面の幅と高さを 1 とする） */
uniform vec4 frame;
/** 標志の真ん中と、画布の半分の大きさ */
uniform vec3 hub;
uniform float aspect, pixel, time, arrive;
in vec2 uv;
out vec4 color;
const float TAU = 6.2831853;
${NOISE}
float ease(float from, float to, float x) { return smoothstep(from, to, x); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float luma(vec3 c) { return dot(c, vec3(0.21, 0.72, 0.07)); }

/** 標志のうしろの暗がり（styles/cover-stage.css の .cover-logo::before と同じ形。違うと、押した瞬間に明るさが跳ぶ） */
float shade(vec2 p) {
  float r = length(p - hub.xy) / (hub.z * 1.9);
  return r < 0.25 ? mix(0.46, 0.38, r / 0.25) : r < 0.5 ? mix(0.38, 0.22, (r - 0.25) / 0.25) : r < 0.76 ? mix(0.22, 0.08, (r - 0.5) / 0.26) : mix(0.08, 0.0, min(1.0, (r - 0.76) / 0.24));
}
vec2 skyward(vec2 p) { return ((vec2(p.x / aspect, -p.y) * 0.5 + 0.5) - frame.xy) / frame.zw; }
vec3 space(vec2 p) { return mix(texture(sky, skyward(p)).rgb, vec3(0.012, 0.027, 0.075), shade(p)); }
vec4 emblem(vec2 p) {
  vec2 s = (p - hub.xy) / hub.z * vec2(0.5, -0.5) + 0.5;
  vec2 rim = smoothstep(0.0, 0.08, min(s, 1.0 - s));
  return textureLod(mark, s, 0.0) * rim.x * rim.y;
}
vec3 over(vec3 under, vec4 top) { return under * (1.0 - top.a) + top.rgb; }
`;

/** 画面の点を、上の座標にする */
export const PLACE = 'vec2 p = (uv * 2.0 - 1.0) * vec2(aspect, -1.0);';

export const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
