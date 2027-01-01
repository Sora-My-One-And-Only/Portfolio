import { MOTE } from '../../../lib/finale/gl';

/** うしろの宇宙。絵は使わず、星雲の中を進んでいく立体の空間を、その場で描く */

/** 繰り返しても継ぎ目の出ない、立体のむら。はじめに 1 回だけ、1 段ずつ描いて持っておく */
// The finest octave has 32 periods. Two voxels per period keep the full
// cloud pattern in a 1 MiB volume that also fits small integrated GPUs.
export const NOISE_SIZE = 64;
export const GRAIN = `#version 300 es
precision highp float;
in vec2 uv;
uniform float layer;
out vec4 shown;
vec3 way(vec3 i, float per, float kind) {
  i = mod(i, per) + kind * 37.0;
  vec3 q = fract(i * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33);
  return normalize(fract((q.xxy + q.yxx) * q.zyx) * 2.0 - 1.0 + 1e-4);
}
float lump(vec3 p, float per, float kind) {
  vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float v[8];
  for (int n = 0; n < 8; n++) { vec3 o = vec3(n & 1, (n >> 1) & 1, n >> 2); v[n] = dot(way(i + o, per, kind), f - o); }
  return mix(mix(mix(v[0], v[1], u.x), mix(v[2], v[3], u.x), u.y), mix(mix(v[4], v[5], u.x), mix(v[6], v[7], u.x), u.y), u.z);
}
void main() {
  vec3 p = vec3(uv, layer);
  float cloud = 0.0, vein = 0.0, broad = 0.0, size = 0.5, per = 4.0;
  for (int i = 0; i < 4; i++) {
    cloud += size * lump(p * per, per, 1.0 + float(i));
    float fold = 1.0 - abs(lump(p * per, per, 11.0 + float(i))) * 2.2;
    vein += size * fold * fold;
    if (i < 2) broad += size * lump(p * per * 0.5, per * 0.5, 21.0 + float(i));
    size *= 0.5; per *= 2.0;
  }
  shown = vec4(cloud + 0.5, vein, broad + 0.5, 1.0);
}`;

/** 標志が切り替わった勢いの波。at は標志の真ん中から見た画面の場所。波の幅の中ほどで 1 になる */
export const WAVE = `
uniform vec3 hub;
uniform vec2 wave;
float swell(vec2 at) { float d = (length(at) - wave.x) / (0.16 + 0.12 * wave.x); return wave.y * exp(-d * d); }`;

/** 奥へ進む速さ（1 秒あたり）と、まわりが回る速さ。回るほうが目立つと、進まずに渦を眺めているように見える */
const AHEAD = 0.55;
const SWIRL = 0.012;

/** 星雲。目から奥へ少しずつ進みながら、ガスの濃さと光を足していく。真ん中（標志の場所）は、奥まで抜けている */
export const NEBULA = `#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 uv;
uniform sampler3D grain;
uniform sampler2D logo;
uniform float aspect, clock, surge, stride;
uniform int layers;
uniform vec2 sway;
out vec4 shown;
${WAVE}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 warp(vec3 p) { return vec3(turn(p.z * 0.16 + clock * ${SWIRL}) * p.xy, p.z - clock * ${AHEAD}); }
float gas(vec3 p, out float broad) {
  vec3 q = warp(p);
  vec4 a = textureLod(grain, q * 0.085, 0.0);
  broad = textureLod(grain, q * 0.031 + 0.37, 0.0).b;
  vec3 b = textureLod(grain, q * vec3(0.24, 0.24, 0.17) + (a.rgb - 0.5) * 0.35, 0.0).rgb;
  float hole = smoothstep(0.35, 2.6, length(p.xy));
  float body = (a.r - 0.5) * 2.4 + (broad - 0.5) * 3.4 + (b.g - 0.5) * 1.05 + (b.r - 0.5) * 0.7;
  return max(body + hole * 0.3 - 0.57, 0.0) * hole;
}
/** 標志の光が、まわりへ漏れた分。標志の真ん中から外へ、絵の色を引きのばす */
vec3 spill(vec2 at, float r) {
  vec3 light = vec3(0.0);
  float shift = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) {
    vec2 q = at * mix(1.0, 0.34, (float(i) + shift) / 12.0), side = abs(q);
    light += textureLod(logo, vec2(q.x, -q.y) * 0.5 + 0.5, 2.0).rgb * smoothstep(1.0, 0.86, max(side.x, side.y));
  }
  light /= 12.0;
  // 白い標志でも灰色の霧にならないよう、色のある所を強める
  light = max(mix(vec3(dot(light, vec3(0.33))), light, 1.7), 0.0);
  return light * smoothstep(0.5, 1.05, r) * exp(-max(r - 0.85, 0.0) * 1.35);
}
void main() {
  vec2 screen = (uv * 2.0 - 1.0) * vec2(aspect, 1.0), from = screen - hub.xy;
  float push = swell(from);
  // 波の通る所では、ガスが外へ押しのけられる
  vec2 p = (screen - normalize(from + 1e-4) * push * 0.07) / min(1.0, max(aspect, 0.62));
  vec3 ray = normalize(vec3(p + sway * 2.0, -1.25));
  // 段ごとの境目が見えないよう、画素ごとに始まる所をずらす
  float t = 1.3 + 0.2 * stride * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 sum = vec3(0.0); float left = 1.0;
  for (int i = 0; i < layers; i++) {
    float step = (0.13 + t * 0.045) * stride;
    vec3 at = ray * t; float tone, other;
    // gas() is identically zero inside the clear tunnel.
    if (dot(at.xy, at.xy) <= 0.1225) { t += step; continue; }
    float d = gas(at, tone);
    if (d > 0.002) {
      // 光は、奥の真ん中から来る。そちら側が空いているガスの縁ほど、明るい
      vec3 to = normalize(vec3(-at.xy * 0.9, -1.4)) * 0.42;
      float open = exp(-gas(at + to, other) * 7.0);
      float hue = clamp((tone - 0.5) * 3.6 + 0.36 + 0.26 * sin(at.z * 0.5 - clock * 0.08), 0.0, 1.0);
      vec3 gasTone = hue < 0.5 ? mix(vec3(0.03, 0.5, 0.56), vec3(0.2, 0.16, 0.62), hue * 2.0) : mix(vec3(0.2, 0.16, 0.62), vec3(0.78, 0.13, 0.46), hue * 2.0 - 1.0);
      vec3 glow = gasTone * (0.03 + 1.45 * open * open) + vec3(1.0, 0.5, 0.24) * open * open * smoothstep(0.3, 0.03, d) * smoothstep(0.45, 0.8, hue) * 0.45;
      float seen = 1.0 - exp(-d * step * 5.0);
      sum += left * seen * glow * exp(-t * 0.085);
      left *= 1.0 - seen;
      if (left < 0.03) break;
    }
    t += step;
  }
  float middle = length(p);
  sum += left * (vec3(0.0025, 0.004, 0.013) + vec3(0.02, 0.045, 0.1) * exp(-middle * middle * 2.6));
  // 標志の光は、ガスの濃い所ほどよく受ける
  float gasLight = dot(sum, vec3(0.3, 0.5, 0.2));
  vec3 dye = textureLod(logo, vec2(0.5), 7.0).rgb;
  dye = max(mix(vec3(dot(dye, vec3(0.33))), dye, 2.4), 0.0);
  dye /= max(max(dye.r, dye.g), max(dye.b, 0.02));
  sum += spill(from / hub.z, length(from) / hub.z) * (0.3 + 4.0 * gasLight) * (0.3 + 2.0 * surge);
  sum += (sum * 0.3 + dye * (0.015 + 0.8 * gasLight)) * push;
  shown = vec4(sqrt(1.0 - exp(-sum * 1.25)), left);
}`;

/**
 * 段をずらしたときのざらつきを、まわりの 9 画素でならす（4 つを画素の間で読むと 3×3 の平均になり、そこへ真ん中をもう 1 回足す）。
 * 画面の大きさへ広げる前の、小さい絵のうちに済ませる。広げながらだと、画素の間ではならしきれず、細かい格子が浮き出る
 */
export const SETTLE = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D gas;
out vec4 shown;
void main() {
  vec2 one = (2.0 / 3.0) / vec2(textureSize(gas, 0));
  vec3 c = texture(gas, uv).rgb * 0.1 + 0.225 * (
    texture(gas, uv + one).rgb + texture(gas, uv - one).rgb +
    texture(gas, uv + vec2(one.x, -one.y)).rgb + texture(gas, uv - vec2(one.x, -one.y)).rgb);
  shown = vec4(c, 1.0);
}`;

/** できた星雲を、画面の大きさに広げる */
export const SPREAD = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D gas;
uniform float day;
out vec4 shown;
void main() {
  vec3 c = texture(gas, uv).rgb;
  float speck = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  shown = vec4(c * c * (1.0 + 0.15 * day) + speck / 255.0, 1.0);
}`;

/** 星の数。多いと、砂をまいたように見えて、星雲とかけらが目立たなくなる */
export const STARS = 1300;
/** 星。奥から手前へ、星雲と同じ速さで流れてくる。近い星ほど速く通り過ぎるので、外へ向けて尾を引く。手前まで来た星は、また奥から始まる */
export const STAR_VERTEX = `#version 300 es
uniform float aspect, clock, tall;
uniform vec2 sway;
out vec4 tint;
out vec2 dot2;
flat out vec4 tail;
${WAVE}${MOTE}
float luck(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float id = float(mote()), kind = luck(id + 0.7);
  float z = 1.0 - fract(luck(id + 0.1) + clock * ${(AHEAD / 16).toFixed(5)}), away = 0.35 + z * 16.0;
  float a = luck(id + 0.3) * 6.2832 + clock * ${SWIRL} + away * 0.1, r = 0.35 + pow(luck(id + 0.5), 0.6) * 13.0;
  vec2 p = (vec2(cos(a), sin(a)) * r / away - sway * 1.6) * 1.25;
  float push = swell(p - hub.xy);
  p += normalize(p - hub.xy + 1e-4) * push * 0.05;
  gl_Position = vec4(p.x / aspect, p.y, 0.0, 1.0);
  float big = mix(0.0011, 0.0036, pow(kind, 9.0)) * (1.0 + 2.6 / away) * tall;
  float core = clamp(big * 3.2, 2.2, 0.05 * tall);
  // 尾の長さは、0.1 秒の間に画面を動く分
  float trail = min(length(p) * ${AHEAD} / away * 0.05 * tall, 0.07 * tall);
  dot2 = corner() * 0.5 * (core + trail);
  gl_Position.xy += dot2 * vec2(1.0 / aspect, 1.0) * 2.0 / tall;
  tail = vec4(p / max(length(p), 0.001), core, trail);
  float heat = luck(id + 0.9);
  vec3 c = heat < 0.6 ? mix(vec3(0.62, 0.76, 1.0), vec3(1.0), heat / 0.6) : mix(vec3(1.0), vec3(1.0, 0.74, 0.5), (heat - 0.6) / 0.4);
  float dim = min(1.0, big * 3.2 / 2.2);
  tint = vec4(c, dim * dim * (0.3 + 0.7 * kind) * smoothstep(1.0, 0.86, z) * smoothstep(0.0, 0.03, z) * (1.0 + 0.8 * push));
}`;
export const STAR = `#version 300 es
precision highp float;
in vec4 tint;
in vec2 dot2;
flat in vec4 tail;
out vec4 shown;
void main() {
  float along = dot(dot2, tail.xy), across = dot(dot2, vec2(-tail.y, tail.x));
  float away = length(vec2(max(abs(along) - tail.w * 0.5, 0.0), across)) * 2.0 / tail.z;
  float light = exp(-away * away * 7.0) + 0.22 * max(0.0, 1.0 - away) * max(0.0, 1.0 - away);
  shown = vec4(tint.rgb * light * tint.a * mix(1.0, clamp(along / (tail.z + tail.w) + 0.5, 0.0, 1.0), min(1.0, tail.w / tail.z)), 1.0);
}`;
