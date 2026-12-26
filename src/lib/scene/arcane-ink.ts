import { link, target, type Target } from '../finale/gl';
import type { View } from './arcane-sheet';
import { STRIDE, type Pen } from './arcane-pen';

/**
 * ペンの線と、輪の呪文の字を、墨の濃さの絵に描く。赤が墨・緑が金・青が章の色の墨で、濃さ（alpha）が、その色の番号になる。
 * 紙を回しても、近づいても、毎回その大きさで描くので、線はいつもくっきりしている
 */

/** 書く順番の組と、線の動き方の数 */
export const SLOTS = 16;
const RINGS = 4;

export interface Batch { array: WebGLVertexArrayObject; buffer: WebGLBuffer; count: number }
/** ひとまとまりの字 */
export interface Words extends Batch { atlas: WebGLTexture; reach: number }
/** ひとまとまりの線と字と、いま見えている場所。drawn は、組ごとに、どこまで書いたか（0〜1）。base は、線が決めた太さになる縮尺。spin は、線の動き方ごとの、回った角度。
    core は、呪文の帯の、上の半分のほかの濃さ（0〜1。帯をアーチにして見せるとき、内側の線と、下の半分を隠す）、clip は、描いてよい所の上と下（画布の px。縦に流れる画面で、章ごとの紙を分けるのに使う） */
export interface Leaf { lines: Batch; words?: Words | null; view: View; drawn: Float32Array; base: number; spin?: Float32Array; core?: number; clip?: readonly [number, number] }
/** 線と一緒に、墨の絵へ入れるもの（写真の下書き）。key が同じ間は、描き直さない */
export interface Extra { key: string; draw: () => void }
export interface Letter { x: number; y: number; size: number; turn: number; char: string; part: number; from: number; long: number }
export interface Atlas { pixels: Uint8Array; width: number; height: number; /** 字の升の、絵の中の場所（0〜1） */ cell: (char: string) => [number, number, number, number]; /** 絵の濃さの幅（0〜1）が、升の幅のどれだけにあたるか */ reach: number }

/** 紙の上の場所を、画面の上の場所へ直す所。どの線も絵も、これで始める */
export const PLACE = `#version 300 es
precision highp float;
uniform vec2 size, middle;
uniform float turn, scale, heavy, drawn[${SLOTS}], spin[${RINGS}];
vec2 round_(vec2 q, float a) { float c = cos(a), s = sin(a); return vec2(c * q.x - s * q.y, s * q.x + c * q.y); }
vec2 onto(vec2 q) { return round_(q, turn) * scale + middle; }
vec4 show(vec2 p) { return vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }
`;
const LINE_VERTEX = `${PLACE}
layout(location = 0) in vec4 ends; layout(location = 1) in vec4 nib; layout(location = 2) in vec3 kind;
uniform float core;
flat out vec4 way; flat out vec4 worn; flat out float faint; out vec2 at, spot;
void main() {
  float far = drawn[int(kind.x)], own = spin[int(kind.z)], k = clamp((far - nib.z) / max(nib.w - nib.z, 1e-6), 0.0, 1.0);
  vec2 p = round_(ends.xy, own), q = round_(ends.zw, own), a = onto(p), b = mix(a, onto(q), k);
  float wa = nib.x * scale * heavy * 0.5, wb = mix(nib.x, nib.y, k) * scale * heavy * 0.5, reach = max(wa, wb) + 1.0, l = length(b - a);
  vec2 n = l > 1e-4 ? (b - a) / l : vec2(1.0, 0.0), c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  at = (c.x < 0.0 ? a : b) + n * c.x * reach + vec2(-n.y, n.x) * c.y * reach;
  way = vec4(a, b); worn = vec4(wa, wb, kind.y, kind.z);
  spot = mix(p, q, c.x * 0.5 + 0.5);
  faint = length(ends.xy) < 1.95 || a.y > middle.y ? core : 1.0;
  gl_Position = far <= nib.z || faint <= 0.0 ? vec4(2.0, 2.0, 0.0, 1.0) : show(at);
}`;
/** 標志のまわりの、4 つの小さな印の場所と大きさ（arcane-circle.ts と同じ） */
export const SEAL = { at: 0.53 * Math.SQRT1_2, r: 0.078 };
const LINE_FRAGMENT = `#version 300 es
precision highp float;
flat in vec4 way; flat in vec4 worn; flat in float faint; in vec2 at, spot; out vec4 color;
void main() {
  // 小さな印の下では、輪の線を切る
  if ((worn.w == 1.0 || worn.w == 2.0) && length(abs(spot) - ${SEAL.at.toFixed(4)}) < ${(SEAL.r + 0.003).toFixed(4)}) discard;
  vec2 d = way.zw - way.xy, p = at - way.xy;
  float h = clamp(dot(p, d) / max(dot(d, d), 1e-4), 0.0, 1.0), half_ = mix(worn.x, worn.y, h);
  // 1 画素より細い線は、薄くする
  float ink = clamp(half_ + 0.5 - length(p - d * h), 0.0, 1.0) * min(1.0, half_ * 2.0) * faint;
  color = worn.z < 0.5 ? vec4(ink, 0.0, 0.0, 0.0) : worn.z < 1.5 ? vec4(0.0, ink, 0.0, 0.0) : vec4(0.0, 0.0, ink, worn.z / 8.0);
}`;
const GLYPH_VERTEX = `${PLACE}
layout(location = 0) in vec4 spot; layout(location = 1) in vec4 cell; layout(location = 2) in vec3 when;
uniform float core;
out vec2 at, inside; flat out float grown, sharp;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1), o = (c - 0.5) * spot.z;
  at = cell.xy + c * cell.zw; inside = c;
  grown = (drawn[int(when.x)] - when.y) / when.z; sharp = spot.z * scale;
  gl_Position = grown <= 0.0 || (core <= 0.0 && onto(spot.xy).y > middle.y) ? vec4(2.0, 2.0, 0.0, 1.0) : show(onto(round_(spot.xy + round_(o, spot.w), spin[3])));
}`;
const GLYPH_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D atlas; uniform float reach;
in vec2 at, inside; flat in float grown, sharp; out vec4 color;
void main() {
  float d = texture(atlas, at).r - 0.5;
  // 左上から右下へ、墨が置かれていく
  float laid = smoothstep(0.0, 0.3, grown * 1.7 - inside.x * 0.45 - inside.y * 0.75);
  color = vec4(clamp((d + (laid - 1.0) * 0.5) * reach * sharp + 0.5, 0.0, 1.0) * laid, 0.0, 0.0, 0.0);
}`;

/** 描き手。同じ見え方の間は、描き直さない */
export function inker(gl: WebGL2RenderingContext) {
  const line = link(gl, LINE_VERTEX, LINE_FRAGMENT), glyph = link(gl, GLYPH_VERTEX, GLYPH_FRAGMENT);
  const feed = (data: Float32Array, sizes: number[], count: number): Batch => {
    const array = gl.createVertexArray(), buffer = gl.createBuffer(), stride = sizes.reduce((a, b) => a + b, 0) * 4;
    const kept = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    let from = 0;
    sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, from); gl.vertexAttribDivisor(i, 1); from += n * 4; });
    gl.bindVertexArray(kept);
    return { array, buffer, count };
  };
  let page: Target | null = null, before = '', made = 0;
  const still = new Float32Array(RINGS);
  return {
    ready: () => line.ready() && glyph.ready(),
    lines(pen: Pen): Batch { made++; return feed(pen.lines, STRIDE, pen.count); },
    drop({ array, buffer }: Batch) { gl.deleteVertexArray(array); gl.deleteBuffer(buffer); },
    /** 字の束を作る。before は、入れ替える前の束 */
    letter(letters: Letter[], { pixels, width, height, cell, reach }: Atlas, before?: Words | null): Words {
      if (before) { gl.deleteVertexArray(before.array); gl.deleteBuffer(before.buffer); gl.deleteTexture(before.atlas); }
      const data = new Float32Array(letters.flatMap(({ x, y, size, turn, char, part, from, long }) => [x, y, size, turn, ...cell(char), part, from, long]));
      const atlas = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, pixels);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
      made++;
      return { ...feed(data, [4, 4, 3], letters.length), atlas, reach };
    },
    /** scale は、画面の 1 px が、絵の何画素か */
    draw(leaves: readonly Leaf[], size: readonly number[], scale: number, extra?: Extra): WebGLTexture {
      const key = [made, size, scale.toFixed(4), extra?.key, ...leaves.flatMap(({ view: v, drawn, spin, core, clip }) => [v.x.toFixed(2), v.y.toFixed(2), v.turn.toFixed(5), v.unit.toFixed(3), ...drawn, ...(spin ?? []), core, clip])].join();
      if (key === before && page) return page.texture;
      before = key;
      gl.activeTexture(gl.TEXTURE0);
      if (!page) page = target(gl, size[0], size[1]); else page.resize(size[0], size[1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, page.frame);
      gl.viewport(0, 0, size[0], size[1]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // 線が重なっても、濃くならないようにする
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      const kept = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
      const place = (put: (name: string) => WebGLUniformLocation | null, { view, drawn, base, spin = still, core = 1, clip }: Leaf) => {
        const [from, to] = clip ? clip.map(y => Math.min(size[1], Math.max(0, Math.round(y * scale)))) : [0, size[1]];
        gl.scissor(0, size[1] - to, size[0], Math.max(0, to - from));
        gl.uniform1f(put('core'), core);
        gl.uniform2f(put('size'), size[0], size[1]);
        gl.uniform2f(put('middle'), view.x * scale, view.y * scale);
        gl.uniform1f(put('turn'), view.turn);
        gl.uniform1f(put('scale'), view.unit * scale);
        // 遠ざかるほど、線を太めに描く（そのままだと、画素より細くなって消える）
        gl.uniform1f(put('heavy'), Math.min(2.6, Math.max(0.85, (base / view.unit) ** 0.45)));
        gl.uniform1fv(put('drawn'), drawn);
        gl.uniform1fv(put('spin'), spin);
      };
      gl.enable(gl.SCISSOR_TEST);
      const put = line.use();
      for (const leaf of leaves) {
        if (!leaf.lines.count) continue;
        place(put, leaf);
        gl.bindVertexArray(leaf.lines.array);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, leaf.lines.count);
      }
      const own = glyph.use();
      for (const leaf of leaves) {
        if (!leaf.words) continue;
        place(own, leaf);
        gl.uniform1f(own('reach'), leaf.words.reach);
        gl.bindTexture(gl.TEXTURE_2D, leaf.words.atlas);
        gl.uniform1i(own('atlas'), 0);
        gl.bindVertexArray(leaf.words.array);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, leaf.words.count);
      }
      gl.disable(gl.SCISSOR_TEST);
      extra?.draw();
      gl.bindVertexArray(kept);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
      return page.texture;
    },
  };
}
export type Inker = ReturnType<typeof inker>;
