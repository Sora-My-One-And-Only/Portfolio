import { NOISE } from '../../../lib/finale/gl';
import { WAVE } from './space-shader';

/** 画面の高さの半分を 1 としたとき、目からかけらの面までの遠さ */
export const EYE = 4.2;

/** かけらの広がり（横・縦の半分）。形は、この四角の中に、下の描き方で星雲として浮かべる */
export const SPREAD = [16 / 9, 1] as const;

export const PIECE_VERTEX = `#version 300 es
uniform vec3 at;
uniform vec4 turn;
uniform float size, aspect;
uniform vec2 sway;
out vec2 local;
out vec3 face, world;
flat out float push;
${WAVE}
vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  local = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  face = spin(turn, vec3(0.0, 0.0, 1.0));
  world = at + spin(turn, vec3(local * vec2(${SPREAD[0].toFixed(4)}, ${SPREAD[1].toFixed(1)}) * size, 0.0));
  // 目を少し動かしたとき、遠い物ほど大きくずれて、奥行きが見える
  world.xy += sway * world.z;
  // 標志が切り替わった勢いの波に、かけらごと外へ押される
  vec2 from = at.xy * ${EYE.toFixed(1)} / (${EYE.toFixed(1)} - at.z) - hub.xy;
  push = swell(from);
  world.xy += normalize(from + 1e-4) * push * 0.05;
  float away = ${EYE.toFixed(1)} - world.z;
  gl_Position = vec4(world.x * ${EYE.toFixed(1)} / aspect, world.y * ${EYE.toFixed(1)}, 0.0, away);
}`;

/**
 * かけらは、別の世界が透けて見える、光る星雲のかたまり。輪郭の線も、まっすぐな縁も持たせない。
 * どのゲームか一目で分からないよう、絵は 1 枚まるごと見せるかわりに、ガスの流れでゆるくゆがめ、色を星雲へ寄せる
 */
export const PIECE = `#version 300 es
precision highp float;
in vec2 local;
in vec3 face, world;
flat in float push;
uniform sampler2D art;
uniform vec4 turn;
uniform float age, seed;
out vec4 shown;
${NOISE}
vec3 back(vec4 q, vec3 v) { q.xyz = -q.xyz; return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float gas(vec2 p) { return 0.5 * noise(p) + 0.28 * noise(p * 2.1 + 7.3) + 0.15 * noise(p * 4.3 + 19.1) + 0.07 * noise(p * 8.9 + 3.7); }
void main() {
  vec3 look = normalize(world - vec3(0.0, 0.0, ${EYE.toFixed(1)}));
  vec3 ray = back(turn, look);
  vec2 lean = ray.xy / max(abs(ray.z), 0.35);
  lean /= max(1.0, length(lean));
  vec2 p = local * vec2(1.6, 0.95), drift = seed + vec2(0.026, -0.018) * age;
  // ガスの流れで、形をほどく。中の絵は、大きくゆるい流れ（slow）でだけゆがませる（細かくゆがめると、景色に見えなくなる）
  vec2 slow = vec2(noise(p * 0.9 + drift), noise(p * 0.9 + drift.yx + 40.0)) - 0.5;
  vec2 flow = vec2(gas(p * 1.3 + drift), gas(p * 1.3 + drift.yx + 40.0)) - 0.5;
  float thick = gas(p * 1.7 + flow * 2.4 + drift + 11.0);
  // 真ん中が濃く、外へ行くほど筋になってほどける。四角の端では、必ず消える
  // 絵は真ん中の 6 割ほどに収め、そのまわりへ、ガスだけを不ぞろいに流す（絵の形のまま切ると、四角い枠に見える）
  float far = length(local * vec2(0.94, 1.0) + flow * 1.15);
  float body = smoothstep(1.0, 0.42, far + (0.5 - thick) * 1.25);
  vec2 rest = 1.0 - abs(local);
  body *= smoothstep(0.0, 0.4, rest.x) * smoothstep(0.0, 0.4, rest.y);
  // 1 枚まるごと見せる。傾くと、中の景色がずれる
  vec2 at = 0.5 + vec2(local.x, -local.y) * 0.78 + slow * vec2(0.1, 0.12) + flow * 0.03 + vec2(lean.x, -lean.y) * 0.04;
  // 絵の端から外は、その色だけがにじんだガスになる
  vec2 rim = abs(at - 0.5) * 2.0;
  float blur = max(smoothstep(0.62, 1.0, max(rim.x, rim.y) + flow.x * 0.5), smoothstep(0.7, 0.1, body));
  vec3 c = mix(texture(art, at, 0.5).rgb, textureLod(art, clamp(at, 0.08, 0.92), 6.0).rgb, blur);
  float light = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // うしろの星雲と同じ色（青緑・青紫・赤紫）のどれかへ寄せる
  float tone = clamp(fract(seed * 0.37) * 2.0 + slow.x * 1.2, 0.0, 2.0);
  vec3 tint = mix(mix(vec3(0.25, 0.95, 1.0), vec3(0.55, 0.55, 1.25), min(tone, 1.0)), vec3(1.02, 0.5, 1.02), max(tone - 1.0, 0.0));
  c = mix(c, (light * 1.3 + 0.04) * tint, 0.36);
  c = c * 1.75 / (0.8 + 1.0 * light);
  // 濃い所には、ガスそのものの光をのせる
  vec3 glow = tint * (0.1 + 0.34 * thick * thick) * body * (1.0 - 0.5 * body);
  c *= 1.0 + 0.3 * push;
  // 横を向くほど薄れる（厚みがないので、線になって急に消えるのを防ぐ）
  float seen = smoothstep(0.03, 0.35, abs(dot(normalize(face), look)));
  // 標志の中から、ゆっくり浮かび上がる。標志のうしろにいる間は薄くして、文字を読みやすくする
  seen *= smoothstep(0.0, 2.6, age) * mix(0.25, 1.0, smoothstep(0.3, 0.95, length(world.xy)));
  // 遠いかけらほど、宇宙に透ける
  seen *= mix(0.6, 1.0, exp(-max(-world.z - 0.15, 0.0) * 0.9));
  // 色は、透ける度合いを掛けて渡す。光は、うしろの宇宙に足される
  shown = vec4((c * body + glow) * seen, body * seen * 0.85);
}`;
