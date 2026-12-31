import { link } from '../finale/gl';
import { SHAPES } from './splat-ink';

/** 墨の種類。a は明るい墨、b は濃い墨 */
export type Team = 0 | 1;
export const [A, B] = [0, 1] as const;
/** drop：丸い 1 滴 / burst：はじけた 1 発 / pool：面を埋める、ふちの波打つ溜まり / swath：ローラーの帯 / jet：尾を引いて飛ぶ 1 滴 */
export type Shape = 'drop' | 'burst' | 'pool' | 'swath' | 'jet';
const KINDS: Record<Shape, number> = { drop: 0, burst: 1, pool: 2, swath: 3, jet: 4 };
/** 壁の上の 1 押し。x・y・w・h は px（w・h は半分の大きさ）、front は、塗れた先（px か、0〜1）、hit は、墨が広がり始める点（真ん中からの px） */
export interface Stamp { shape: Shape; team: Team; x: number; y: number; w: number; h?: number; turn?: number; seed?: number; front?: number; hit?: [number, number]; frayed?: number }

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c;
uniform vec2 wall;
out vec2 q; flat out vec4 size; flat out vec4 kind; flat out vec4 more;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; float spread = b.z == 1.0 ? 2.35 : 1.0;
  q = corner * (a.zw * spread + 30.0); float s = sin(b.x), k = cos(b.x); size = a; kind = b; more = c;
  gl_Position = vec4((a.xy + mat2(k, s, -s, k) * q) / wall * 2.0 - 1.0, 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 q; flat in vec4 size; flat in vec4 kind; flat in vec4 more; out vec4 color;
uniform float soft; uniform vec4 mask;
${SHAPES}
void main() {
  float s = kind.y, d; int which = int(kind.z + 0.5); vec2 half_ = size.zw;
  if (which == 0) d = length(q) - half_.x;
  else if (which == 1) d = burst(q, half_.x, s, kind.w);
  else if (which == 2) {
    float round_ = min(min(half_.x, half_.y) * 0.62, 70.0), w = wave(q, s); vec2 e = abs(q) - half_ + round_;
    d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - round_ + w; d = max(d, length(q - more.xy) - kind.w + w * 1.6);
  } else if (which == 3) d = swath(q, half_, s, kind.w, more.z);
  else { float x = clamp(q.x, -half_.x, half_.x), k = (x + half_.x) / (2.0 * half_.x); d = length(vec2(q.x - x, q.y)) - half_.y * mix(0.18, 0.86, k * k); d = smin(d, length(q - vec2(half_.x - half_.y, 0.0)) - half_.y, half_.y * 0.5); }
  float amount = clamp(0.5 - d / (2.0 * soft), 0.0, 1.0);
  color = mask * amount;
}`;

/** 壁ぜんたいの墨。R に明るい墨、G に濃い墨の量を持つ（塗り重ねると、下の墨は、その分だけ消える）。高さは、これをぼかした絵から決める */
export function field(gl: WebGL2RenderingContext) {
  const paint = link(gl, VERTEX, FRAGMENT), buffer = gl.createBuffer()!, shape = gl.createVertexArray()!, texture = gl.createTexture()!, frame = gl.createFramebuffer()!;
  gl.bindVertexArray(shape); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null);
  let queue: Stamp[] = [], levels = 1;
  const me = {
    texture, wide: 1, high: 1, scale: 0.5, ready: () => paint.ready(),
    /** 壁の大きさ（px）。変わると、塗ったものは、ぜんぶ消える */
    size(wide: number, high: number, most: number) {
      const scale = Math.min(0.5, 4096 / high, 4096 / wide, Math.sqrt(most / (wide * high))); if (me.wide === wide && me.high === high && me.scale === scale) return false;
      Object.assign(me, { wide, high, scale }); const [w, h] = [Math.ceil(wide * scale), Math.ceil(high * scale)]; levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
      gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0); me.clear(); return true;
    },
    clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, texture); gl.generateMipmap(gl.TEXTURE_2D); queue = []; },
    add(...stamps: Stamp[]) { queue.push(...stamps); },
    /** たまった分を、壁に押す。何か塗ったら true */
    flush() {
      if (!queue.length) return false;
      const [w, h] = [Math.ceil(me.wide * me.scale), Math.ceil(me.high * me.scale)]; gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.bindVertexArray(shape); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const at = paint.use(); gl.uniform2f(at('wall'), me.wide, me.high); gl.uniform1f(at('soft'), 2.6 / me.scale * 0.8);
      // 同じ墨が続く間は、1 度に押す
      for (let from = 0; from < queue.length;) {
        let to = from; while (to < queue.length && queue[to].team === queue[from].team) to++;
        const data = new Float32Array((to - from) * 12); queue.slice(from, to).forEach((s, i) => data.set([s.x, s.y, s.w, s.h ?? s.w, s.turn ?? 0, s.seed ?? 0, KINDS[s.shape], s.front ?? 1e5, s.hit?.[0] ?? 0, s.hit?.[1] ?? 0, s.frayed ?? 60, 0], i * 12));
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW); const mine = queue[from].team === A;
        gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform4f(at('mask'), mine ? 1 : 0, mine ? 0 : 1, 0, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
        gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR); gl.uniform4f(at('mask'), mine ? 0 : 1, mine ? 1 : 0, 0, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
        from = to;
      }
      gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.bindVertexArray(null); queue = []; gl.bindTexture(gl.TEXTURE_2D, texture); gl.generateMipmap(gl.TEXTURE_2D); return true;
    },
    levels: () => levels,
    drop() { gl.deleteTexture(texture); gl.deleteFramebuffer(frame); gl.deleteBuffer(buffer); gl.deleteVertexArray(shape); gl.deleteProgram(paint.id); },
  };
  return me;
}
