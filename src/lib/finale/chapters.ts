import type { ChapterPicture } from './chapter-picture';
import { NOISE, picture, type Program } from './gl';
import { breakChapter, SHARD_STRIDE, shardMesh } from './shatter';

/**
 * 表紙のほかの章のかけら。画面の外から次々に飛び込んできて、手前をかすめながら渦に乗り、黒い穴へ吸い込まれる。
 * 色の付け方は、表紙のかけらと同じ（shard-shader.ts の SHARD_FRAGMENT）。
 */
export const CHAPTER_VERTEX = `#version 300 es
in vec2 at; in vec3 edges, seams; in vec4 own; // own = かけらの真ん中・くせ・順番
uniform vec2 middle; // 画面の中の、穴の真ん中
uniform float wide, tall, suck; // 画面の横縦比・章の高さが画面の何倍か
out vec2 place; out vec3 rim; flat out vec3 seam; out float lit; out float loose; flat out float habit; flat out vec2 heart;
${NOISE}
mat3 tumble(vec3 axis, float a) {
  float c = cos(a), s = sin(a), t = 1.0 - c; vec3 k = normalize(axis);
  return mat3(t*k.x*k.x+c, t*k.x*k.y+s*k.z, t*k.x*k.z-s*k.y, t*k.x*k.y-s*k.z, t*k.y*k.y+c, t*k.y*k.z+s*k.x, t*k.x*k.z+s*k.y, t*k.y*k.z-s*k.x, t*k.z*k.z+c);
}
float from, start;
vec2 path(float t) {
  // すばやく視界に入り、何のページか見えるくらい漂ってから、一気に落ちる
  float a = start + 0.8 * t + 4.2 * t * t * t * t, fall = t * t * t;
  return from * (1.0 - 0.52 * smoothstep(0.0, 0.42, t)) * (1.0 - fall * t) * vec2(cos(a), sin(a));
}
void main() {
  place = at; rim = edges; seam = seams; habit = own.z; heart = own.xy; loose = 1.0; lit = 0.0;
  vec3 h = hash3(own.z + 0.013);
  float t = (suck - 0.2 - 3.3 * own.w) / (2.1 + 0.5 * h.y);
  if (t <= 0.0 || t >= 1.0) { gl_Position = vec4(-9.0, -9.0, 0.0, 1.0); return; }
  from = 0.5 * length(vec2(wide, 1.0)) + 0.42; start = h.z * 6.2832;
  // はじめは、何のページか読めるくらい、ゆっくり傾く
  vec3 bit = tumble(vec3(h.y - 0.5, h.x - 0.5, 0.45), (h.x - 0.5) * 0.6 + t * t * t * (1.5 + 3.0 * h.y)) * vec3((at - own.xy) * tall, 0.0) * 1.15 * (1.0 - 0.88 * pow(t, 2.6));
  vec2 c = path(t), dir = normalize(c);
  vec2 solid = c + bit.xy * (1.0 + 0.9 * bit.z);
  // 穴に近い側から先に引き伸ばされる
  float along = dot(bit.xy, dir);
  vec2 flow = path(clamp(t - along * 0.6, 0.0, 1.0)) + bit.xy - dir * along;
  vec2 p = middle + mix(solid, flow, smoothstep(0.55, 0.92, t));
  lit = bit.z * 4.0;
  gl_Position = vec4(p.x / wide * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;

export interface Chapter { map: WebGLTexture; pieces: WebGLVertexArrayObject; count: number; aspect: number; height: number }

/** かけらの頂点を、シェーダーに渡せる形にする */
export function layPieces(gl: WebGL2RenderingContext, { id }: Program, mesh: Float32Array) {
  const pieces = gl.createVertexArray();
  gl.bindVertexArray(pieces);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  for (const [name, count, offset] of [['at', 2, 0], ['edges', 3, 2], ['seams', 3, 5], ['own', 4, 8]] as const) {
    const place = gl.getAttribLocation(id, name);
    if (place < 0) continue;
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, SHARD_STRIDE * 4, offset * 4);
  }
  return pieces;
}

/** 写し取った章を割って、描けるようにする。はじめの章のかけらから順に、少しずつ重なりながら吸い込まれる */
export function breakChapters(gl: WebGL2RenderingContext, program: Program, pictures: readonly ChapterPicture[], screen: number): Chapter[] {
  return pictures.map(({ canvas, width, height, marks }, i) => {
    const small = marks.map(mark => ({ x: mark.x / height, y: mark.y / height, width: mark.width / height, height: mark.height / height }));
    const from = (i / pictures.length) * 0.92;
    const mesh = shardMesh(breakChapter({ aspect: width / height, tall: height / screen, marks: small, from, to: Math.min(1, from + 1.35 / pictures.length) }, 11 + i), 5 + i);
    return { map: picture(gl, canvas), pieces: layPieces(gl, program, mesh), count: mesh.length / SHARD_STRIDE, aspect: width / height, height };
  });
}
