import { NOISE, SCREEN_VERTEX } from './gl';

/** 手形（GPT が描いた絵）を 1 つ押す。位置は、x が 0〜画面の横縦比、y が 0（上）〜1（下） */
export const HAND_VERTEX = `#version 300 es
uniform vec2 at, sheet; uniform float size, turn, aspect, flip;
out vec2 seen;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  seen = (sheet + vec2(flip > 0.5 ? 1.0 - corner.x : corner.x, corner.y)) * 0.5;
  vec2 p = at + mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * (corner - 0.5) * size;
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;
export const HAND_FRAGMENT = `#version 300 es
precision highp float;
in vec2 seen; out vec4 color;
uniform sampler2D prints; uniform float tone;
void main() { vec4 tar = texture(prints, seen); color = vec4(tar.rgb * tone, tar.a); }`;

/** 手形の下に、写し取ったページを敷く。ページが見えている間（solid が 0）は敷かず、下の本物のページを見せる */
export const SCENE_VERTEX = SCREEN_VERTEX;
export const SCENE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D tar, page;
uniform vec3 ink;
uniform float aspect, flood, solid;
${NOISE}
void main() {
  vec4 hands = texture(tar, uv);
  // 手形のすき間に最後まで残った所も、同じ平らな色で埋まる
  float creep = fbm(uv * vec2(aspect, 1.0) * 6.0 + 3.0);
  float line = 1.0 - flood * 1.1;
  float filled = smoothstep(line, line + 0.012, creep) * step(0.001, flood);
  vec4 under = mix(vec4(texture(page, uv).rgb, 1.0) * solid, vec4(ink, 1.0), filled);
  color = hands + under * (1.0 - hands.a);
}`;
