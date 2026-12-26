import { link, NOISE } from '../../finale/gl';
import type { Rgb } from './air';

/** 画面の上の四角（左上が 0、px） */
export interface Box { x: number; y: number; w: number; h: number }
const VERTEX = `#version 300 es
uniform vec4 box; uniform vec2 view; out vec2 uv; void main() { uv = vec2(gl_VertexID % 2, gl_VertexID / 2); vec2 s = box.xy + uv * box.zw; gl_Position = vec4(s.x / view.x * 2.0 - 1.0, 1.0 - s.y / view.y * 2.0, 0.0, 1.0); }`;
/** 絵は、光の筆で塗られて現れ、次の絵が、その上から塗られる */
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D was, now; uniform vec4 box, ratio; // ratio：枠の中での、絵の広さ（前の絵・いまの絵）
uniform float go, first, see; uniform vec3 tint;
${NOISE}
void main() { float bands = 6.0, slope = uv.y + 0.10 * (uv.x - 0.5) + 0.022 * (noise(vec2(uv.x * 5.0, 2.0)) - 0.5), y = slope * bands, j = clamp(floor(y), 0.0, bands - 1.0), way = mod(j, 2.0) * 2.0 - 1.0, x = way > 0.0 ? uv.x : 1.0 - uv.x, t = clamp(go * 1.75 - j * 0.13, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);
  float hair = noise(vec2(x * 2.4 + j * 9.0, uv.y * box.w * 0.16)) * 0.6 + noise(vec2(x * 5.0, uv.y * box.w * 0.42 + j)) * 0.4, front = t * 1.42 - 0.02, d = front - x - hair * 0.34, a = go >= 1.0 ? 1.0 : go <= 0.0 ? 0.0 : smoothstep(0.0, 0.05, d); vec2 u1 = (uv - 0.5) / ratio.xy + 0.5, u2 = (uv - 0.5) / ratio.zw + 0.5, e1 = min(u1, 1.0 - u1) * box.zw, e2 = min(u2, 1.0 - u2) * box.zw; vec4 b = texture(now, u2), c = texture(was, u1); vec3 k = mix(c.rgb, b.rgb, a); float in1 = smoothstep(0.0, 1.5, min(e1.x, e1.y)) * (1.0 - first), in2 = smoothstep(0.0, 1.5, min(e2.x, e2.y)), alpha = mix(in1, in2, a), light = go > 0.0 && go < 1.0 ? exp(-abs(d) * 13.0) * smoothstep(0.0, 0.10, t) * smoothstep(1.0, 0.82, t) : 0.0;
  o = vec4(k * alpha + tint * light * 1.1 * max(in1, in2), alpha) * see; }`;

export function panes(gl: WebGL2RenderingContext, urls: string[]) {
  const program = link(gl, VERTEX, FRAGMENT), kept = new Map<number, { texture: WebGLTexture; ready: boolean; long: number }>(), blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); let gone = false;
  const get = (i: number) => {
    let one = kept.get(i); if (one) return one; one = { texture: gl.createTexture()!, ready: false, long: 16 / 9 }; kept.set(i, one); const made = one;
    void fetch(urls[i]).then(r => r.blob()).then(b => createImageBitmap(b)).then(image => { if (gone) return; gl.bindTexture(gl.TEXTURE_2D, made.texture); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D); for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value); made.long = image.width / image.height; made.ready = true; }).catch(() => {});
    return one;
  };
  /** 枠の中に、切らずに収めたときの、広さの割合 */
  const fit = (i: number, { w, h }: Box): [number, number] => { const long = i < 0 ? w / h : get(i).long, k = long / (w / h); return k > 1 ? [1, 1 / k] : [k, 1]; };
  let shown = -1, was = -1, go = 1, seen = false;
  return {
    ready: program.ready, warm: (i: number) => { get(i); },
    /** index 番の絵を、box の所に描く。替わると、光の筆で塗り替える。on：いま、この章を見ている */
    draw(index: number, box: Box, [wide, high]: [number, number], dt: number, { on, calm, tint, see }: { on: boolean; calm: boolean; tint: Rgb; see: number }) {
      if (index !== shown && get(index).ready) { was = shown; shown = index; go = calm || was < 0 && seen ? 1 : 0; } if (shown < 0) return; if (on && !seen) { seen = true; was = -1; go = calm ? 1 : 0; } if (on || go > 0) go = Math.min(1, go + dt / 0.95);
      const at = program.use(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, was >= 0 ? get(was).texture : blank); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, get(shown).texture); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(at('was'), 0); gl.uniform1i(at('now'), 1); gl.uniform4f(at('box'), box.x, box.y, box.w, box.h); gl.uniform2f(at('view'), wide, high); gl.uniform4f(at('ratio'), ...fit(was, box), ...fit(shown, box)); gl.uniform1f(at('go'), go); gl.uniform1f(at('first'), was < 0 ? 1 : 0); gl.uniform1f(at('see'), see); gl.uniform3f(at('tint'), ...tint); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    going: () => go, drop() { gone = true; },
  };
}
