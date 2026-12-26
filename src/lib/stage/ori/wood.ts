import { link } from '../../finale/gl';
import { AIR } from './air';
import { KINDS, TALL, type Kind } from './sheets';

/** 森の部品 1 つ。x・y は、その章に着いたときの画面の位置（y の端が ±1。x は side の端からの離れ方）、size は幅、deep は遠さ（1 が、うさぎのいる所。大きいほど奥） */
export interface Piece { kind: Kind | 'mist' | 'shaft'; side: -1 | 0 | 1; x: number; y: number; size: number; tall?: number; deep?: number; flip?: boolean; turn?: number; moss?: number; glow?: number; sway?: number; mist?: number; blur?: number; dark?: number; see?: number; /** うさぎが、この上に立つ */ floor?: boolean; /** 見えている、章の範囲。書かなければ、その章の前後 */ when?: [number, number] }
export interface Placed extends Piece { area: number; at: [number, number] }

const VERTEX = `#version 300 es
precision highp float; in vec4 i0, i1, i2, i3; uniform vec2 cam; uniform vec3 fit; uniform float time;
out vec2 q, scr, wp; flat out vec4 v1, v2, v3; flat out vec2 rot;
void main() { vec2 c = vec2(gl_VertexID % 2, gl_VertexID / 2); q = c; vec2 k = (c - 0.5) * i1.xy;
  // 風：草は先が、垂れるものは下が、ゆっくり揺れる
  float s = i2.z, bend = s > 0.0 ? c.y * c.y : (1.0 - c.y) * (1.0 - c.y); k.x += abs(s) * bend * (sin(time * 0.72 + i2.w * 6.0 + i0.x * 1.3) + 0.45 * sin(time * 1.63 + i2.w * 17.0)) * i1.y * 0.045;
  rot = vec2(cos(i0.w), sin(i0.w)); k = mat2(rot.x, rot.y, -rot.y, rot.x) * k; wp = i0.xy + k; scr = (wp - cam) / i0.z; v1 = i1; v2 = i2; v3 = i3; gl_Position = vec4(scr.x / fit.x, (scr.y - fit.z) / fit.y, 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 q, scr, wp; flat in vec4 v1, v2, v3; flat in vec2 rot; out vec4 o;
uniform sampler2DArray sheet; uniform vec3 pal[36]; uniform vec4 lamps[6]; uniform vec4 hare, hand; uniform vec3 hareC;
${AIR}
vec4 soft(vec3 at, float lod) { if (lod < 1.6) return textureLod(sheet, at, lod); int l = int(lod + 0.5); vec2 size = vec2(textureSize(sheet, l).xy), p = at.xy * size - 0.5, f = fract(p), i = floor(p) + 0.5, f2 = f * f, f3 = f2 * f, w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = (i - 1.0 + w1 / g0) / size, b = (i + 1.0 + w3 / g1) / size; float L = float(l);
  return g0.y * (g0.x * textureLod(sheet, vec3(a, at.z), L) + g1.x * textureLod(sheet, vec3(b.x, a.y, at.z), L)) + g1.y * (g0.x * textureLod(sheet, vec3(a.x, b.y, at.z), L) + g1.x * textureLod(sheet, vec3(b, at.z), L)); }
void main() { int area = int(v3.w); float keep = fract(v3.w) / 0.96; vec4 lamp = lamps[area]; vec3 fogC = air(scr);
  if (v1.w < -1.5) { float c = abs(q.x - 0.5) * 2.0, along = smoothstep(0.0, 0.16, q.y) * smoothstep(1.0, 0.72, q.y), s = noise(vec2(q.x * 7.0 + v2.w * 9.0, time * 0.06)) * 0.6 + noise(vec2(q.x * 21.0, time * 0.09 + v2.w)) * 0.4; o = vec4(pal[area * 6 + 4] * pow(1.0 - c, 1.5) * along * smoothstep(0.15, 0.85, s) * v2.y * keep, 0.0); return; }
  if (v1.w < -0.5) { vec2 c = q * 2.0 - 1.0; float f = fbm(wp * vec2(1.1, 2.0) / max(v3.y, 0.2) + vec2(time * 0.022, v2.w * 9.0)), e = max(0.0, 1.0 - dot(c, c)); float a = e * e * smoothstep(0.16, 0.78, f) * v2.y * keep; o = vec4(mix(fogC, pal[area * 6 + 2], 0.25) * 1.08 * a, a); return; }
  vec2 at = q; if (v1.z < 0.0) at.x = 1.0 - at.x; bool tall = v1.w > 63.5; float layer = tall ? v1.w - 64.0 : v1.w; vec4 t = soft(vec3(tall ? at.yx : vec2(at.x, 1.0 - at.y), layer), v3.y); if (t.a < 0.004) discard; t.rgb /= t.a;
  // 素材の端で、まっすぐ切れて見えないように、ぼろぼろとほどく
  vec2 e = min(q, 1.0 - q) * v1.xy / min(v1.x, v1.y); float m = min(e.x, e.y) / 0.15; if (m < 1.6) { float rag = noise(wp * 11.0 + v2.w * 20.0) * 0.6 + noise(wp * 27.0) * 0.4; t.a *= smoothstep(0.22, 0.95, m + (rag - 0.5) * 0.85) * smoothstep(0.0, 0.2, m); } t.a *= keep;
  vec2 n = t.rg * 2.0 - 1.0; n.x *= v1.z; n = mat2(rot.x, rot.y, -rot.y, rot.x) * n; float nz = sqrt(max(0.0, 1.0 - dot(n, n)));
  float moss = smoothstep(0.08, 0.56, n.y + 0.55 * (noise(wp * 4.3 + v2.w) - 0.5)) * v2.x; vec3 base = mix(pal[area * 6], pal[area * 6 + 1], moss) * (0.10 + 1.18 * t.b);
  vec3 k = base * mix(pal[area * 6 + 3], pal[area * 6 + 2], 0.5 + 0.5 * n.y);
  // 奥の光：光のほうを向いた縁が、細く光る
  vec2 d = lamp.xy - scr; float dl = max(length(d), 0.001), face = max(dot(n, d / dl), 0.0), fall = 1.0 / (1.0 + dl * dl * lamp.z), rim = pow(1.0 - nz, 1.8) * face; k += pal[area * 6 + 4] * fall * lamp.w * (base * (0.95 * face + 0.12 * nz) + rim * (0.35 + v2.y));
  // うさぎの光と、マウスの光：近くの木肌を照らす
  vec3 h = vec3(hare.xy - wp, 0.30); float hl = dot(h, h); h /= sqrt(hl); float near = hare.w / (1.0 + hl * hare.z), lit = max(dot(vec3(n, nz), h), 0.0); k += hareC * near * (base * 1.9 * lit + 0.55 * pow(1.0 - nz, 2.0) * max(dot(n, h.xy), 0.0));
  h = vec3(hand.xy - scr, 0.26); hl = dot(h, h); h /= sqrt(hl); near = hand.w / (1.0 + hl * hand.z); lit = max(dot(vec3(n, nz), h), 0.0); k += pal[area * 6 + 4] * near * (base * 1.7 * lit + 0.5 * pow(1.0 - nz, 2.0) * max(dot(n, h.xy), 0.0));
  k += pal[area * 6 + 5] * v2.y * (0.20 + 0.55 * t.b) * step(0.001, v2.y); k = mix(k, fogC, v3.x); k *= 1.0 - v3.z; o = vec4(k, 1.0) * t.a; }`;

/** 画面の広さ：横・縦・縦の真ん中（森の座標） */
export type Fit = [number, number, number];

/** 森の部品を、奥から順に、1 度にまとめて描く */
export function wood(gl: WebGL2RenderingContext, texture: WebGLTexture, wide: number) {
  const program = link(gl, VERTEX, FRAGMENT), buffer = gl.createBuffer(), array = gl.createVertexArray(), room = 320, data = new Float32Array(room * 16);
  let bound = false, order: Placed[] = [], cut = 0, ends: [number, number] = [0, 0];
  const bind = () => { gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); ['i0', 'i1', 'i2', 'i3'].forEach((name, k) => { const at = gl.getAttribLocation(program.id, name); if (at < 0) return; gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 64, k * 16); gl.vertexAttribDivisor(at, 1); }); gl.bindVertexArray(null); bound = true; };
  return {
    ready: program.ready, program,
    /** 部品を並べ直す。手前のもの（deep が 1 より小さい）は、うさぎの上に重ねる */
    put(all: Placed[]) { order = [...all].sort((a, b) => (b.deep ?? 1) - (a.deep ?? 1)); },
    /** いま見えている部品だけを選んで、送る */
    fill([cx, cy]: [number, number], [asp, tall0, mid]: Fit, unit: number, keep: (one: Placed) => number) {
      if (!bound) bind(); let n = 0; cut = -1;
      for (const one of order) {
        const seen = keep(one); if (seen <= 0.004) continue;
        const D = one.deep ?? 1, light = one.kind === 'mist' || one.kind === 'shaft', tall = !light && TALL.has(one.kind as Kind), long = one.size * D, [w, h] = light ? [long, (one.tall ?? one.size * 0.5) * D] : tall ? [long, long * 2] : [long, long / 2], reach = Math.hypot(w, h) / 2;
        if (D < 1 && cut < 0) cut = n; if (Math.abs(one.at[0] - cx) - reach > asp * D || Math.abs(one.at[1] - cy - mid * D) - reach > tall0 * D || n >= room) continue;
        const lod = Math.max(0, Math.log2(wide / (Math.max(w, h) / D * unit))) + (one.blur ?? 0), layer = one.kind === 'mist' ? -1 : one.kind === 'shaft' ? -2 : KINDS.indexOf(one.kind as Kind) + (tall ? 64 : 0);
        data.set([one.at[0], one.at[1], D, one.turn ?? 0, w, h, one.flip ? -1 : 1, layer, one.moss ?? 0.8, light ? one.see ?? 0.6 : one.glow ?? 0, one.sway ?? 0, (one.x * 7.31 + one.y * 3.7 + one.size) % 1, one.mist ?? 0, light ? 1 : lod, one.dark ?? 0, one.area + Math.min(1, seen) * 0.96], n * 16); n++;
      }
      if (cut < 0) cut = n; ends = [cut, n]; gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 16));
    },
    /** 0：うさぎより奥、1：手前 */
    draw(which: 0 | 1) {
      const [a, b] = which ? ends : [0, ends[0]]; if (b <= a) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture); gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      ['i0', 'i1', 'i2', 'i3'].forEach((name, k) => { const at = gl.getAttribLocation(program.id, name); if (at >= 0) gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 64, k * 16 + a * 64); }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b - a); gl.bindVertexArray(null);
    },
  };
}
