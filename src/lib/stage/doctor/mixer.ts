import { link, SCREEN_VERTEX } from '../../finale/gl';
import { REST, type Step } from './dance';
import { casing } from './kit';
import { plate } from './plate';
import type { Pens } from './pulse';

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D street, streetGlow, room, roomGlow, bezel;
/** ドットの数・窓（真ん中と大きさ）・窓の傾きとつぶれ・見えているか（窓・外）・枠の絵の、左上のずれと大きさ */
uniform vec2 grid, seen; uniform vec3 win, pose; uniform vec4 rim; uniform float veil;
in vec2 uv; out vec4 color;
/** ドットの角を、にじませず、がたつかせずに読む */
vec4 crisp(sampler2D t, vec2 at, vec2 size) { vec2 f = max(fwidth(at), vec2(1e-4)), i = floor(at + 0.5); return texture(t, (i + clamp((at - i) / f, -0.5, 0.5)) / size); }
/** 光る線のにじみ。縮めた絵を何段も重ねて、なめらかに広げる */
vec3 bloom(sampler2D t, vec2 u) { vec3 sum = vec3(0.0); vec2 one = 1.0 / vec2(textureSize(t, 0)); for (int l = 1; l <= 5; l++) { float f = float(l); vec2 d = one * exp2(f) * 0.42; sum += (textureLod(t, u + d, f).rgb + textureLod(t, u - d, f).rgb + textureLod(t, u + vec2(d.x, -d.y), f).rgb + textureLod(t, u + vec2(-d.x, d.y), f).rgb) * 0.25 * (1.05 - 0.13 * f); } return sum; }
void main() {
  vec2 at = uv * grid; vec3 c = vec3(0.027, 0.023, 0.09); if (seen.y > 0.0) c = crisp(street, at, grid).rgb + bloom(streetGlow, uv) * 0.85;
  if (seen.x > 0.0) {
    vec2 p = at - win.xy; float s = sin(pose.x), k = cos(pose.x); p = vec2(k * p.x + s * p.y, k * p.y - s * p.x) / (win.z * pose.yz); vec2 q = p + grid * 0.5, d = abs(p) - grid * 0.5; float far = max(d.x, d.y), soft = max(fwidth(p.x), fwidth(p.y)), small = 1.0 - smoothstep(0.90, 1.0, win.z);
    // 窓が浮いている間の、下に落ちる影と、監護仪の枠
    if (small > 0.0 && far > -1.0) { vec2 u = p - vec2(5.0, 9.0) / win.z, e = max(abs(u) - grid * 0.5 - 6.0, 0.0); c *= 1.0 - 0.62 * small * exp(-dot(e, e) * win.z * win.z / 190.0); vec2 b = q + rim.xy; if (b.x > 0.0 && b.y > 0.0 && b.x < rim.z && b.y < rim.w) { vec4 edge = crisp(bezel, b, rim.zw); c = c * (1.0 - edge.a) + edge.rgb; } }
    float cover = clamp(0.5 - far / soft, 0.0, 1.0); if (cover > 0.0) { vec2 u = q / grid; vec3 r = crisp(room, q, grid).rgb + bloom(roomGlow, u) * 0.85; r += vec3(0.55, 0.66, 1.0) * 0.07 * small * smoothstep(0.02, 0.0, abs(fract(u.x * 0.9 + u.y * 0.5) - 0.30) - 0.09); c = mix(c, r, cover); }
  }
  // 遠くの章へ飛ぶとき：画面が、1 本の緑の線までつぶれて、また開く
  if (veil > 0.0) { float half_ = 0.5 * pow(1.0 - veil, 1.6), y = abs(uv.y - 0.5), out_ = smoothstep(half_ - 0.002, half_ + 0.002, y); c = mix(c, vec3(0.020, 0.018, 0.065), out_); c += vec3(0.16, 1.0, 0.34) * veil * (exp(-abs(y - half_) * 420.0) + 0.35 * exp(-abs(y - half_) * 40.0)); }
  color = vec4(c, 1.0);
}`;

/** 2 枚の板（見えるままと、光る所）を、画面へ重ねる。窓は、枠ごと、縮んで、傾いて、跳ねる */
export function mixer(gl: WebGL2RenderingContext) {
  const program = link(gl, SCREEN_VERTEX, FRAGMENT), hollow = gl.createVertexArray(), names = ['street', 'streetGlow', 'room', 'roomGlow', 'bezel'] as const, sheets = names.map((_, i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const mip = i === 1 || i === 3; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; });
  let rim: [number, number, number, number] = [0, 0, 1, 1], framed = '';
  const sizes = sheets.map(() => [1, 1]);
  const load = (i: number, from: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, sheets[i]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 4);
    const size = sizes[i];
    if (size[0] === from.width && size[1] === from.height) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, from);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
      size[0] = from.width;
      size[1] = from.height;
    }
    if (i === 1 || i === 3) gl.generateMipmap(gl.TEXTURE_2D);
  };
  /** 踊っている間の、窓の枠。部屋の外側に、持ち手とぼたんの付いた監護仪を 1 台ぶん描いておく */
  const frame = (w: number, h: number) => { const key = `${w}x${h}`; if (key === framed) return; framed = key; const p = plate(w + 48, h + 58); casing(p, { x: 24, y: 34, w, h }, { rim: 11 }); load(4, p.paint()); rim = [24, 34, w + 48, h + 58]; };
  return {
    ready: () => program.ready(), frame,
    /** box は、描く先（px。左下から）。street・room は、その時に見えているものだけ渡す */
    draw([x, y, w, h]: [number, number, number, number], { street, room, step = REST, veil = 0 }: { street?: Pens | null; room?: Pens | null; step?: Step; veil?: number }) {
      const size = (street ?? room)!; if (street) { load(0, street.pad.canvas); load(1, street.glow.canvas); } if (room) { load(2, room.pad.canvas); load(3, room.glow.canvas); }
      const at = program.use(); gl.bindVertexArray(hollow); gl.viewport(x, y, w, h); names.forEach((name, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, sheets[i]); gl.uniform1i(at(name), i); });
      gl.uniform1f(at('flip'), 1); gl.uniform2f(at('grid'), size.w, size.h); gl.uniform2f(at('seen'), room ? 1 : 0, street ? 1 : 0); gl.uniform3f(at('win'), size.w / 2 + step.x, size.h / 2 + step.y, step.s); gl.uniform3f(at('pose'), step.a, step.sx, step.sy); gl.uniform4f(at('rim'), ...rim); gl.uniform1f(at('veil'), veil); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    clear(w: number, h: number) { gl.viewport(0, 0, w, h); gl.clearColor(0.043, 0.035, 0.137, 1); gl.clear(gl.COLOR_BUFFER_BIT); },
  };
}
export type Mixer = ReturnType<typeof mixer>;
/** 描く板を 1 組つくる */
export function pens(w: number, h: number): Pens { const make = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingEnabled = false; return g; }; return { pad: make(), glow: make(), w, h }; }
