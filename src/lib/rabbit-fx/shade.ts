import { link, SCREEN_VERTEX } from '../finale/gl';
import type { Draw, Look } from './index';
import { aim, paintMark, sheetOf, wipe } from './paint';

/** 色は、画布の 2D と同じ文字（#rrggbb や rgb()）で受け取り、シェーダーへ 0〜1 で渡す */
function rgb(colour: string) {
  const pen = sheetOf(1, 1);
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map(value => value / 255);
}

/** シェーダーで描く故障が使う WebGL は、画面に出さない 1 枚を使い回す（種類ごとに作ると、数の上限に当たる） */
let shared: { gl: WebGL2RenderingContext; programs: Map<string, ReturnType<typeof link>>; mask: WebGLTexture } | null = null;
function lens() {
  if (shared && !shared.gl.isContextLost()) return shared;
  const gl = document.createElement('canvas').getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const mask = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, mask);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  shared = { gl, programs: new Map(), mask };
  return shared;
}

/** どのシェーダーにも渡すもの。mark は、マークの座標（120 × 120）でのその画素の場所。body は、そこにマークの面があるか（0〜1） */
const HEAD_LINES = `#version 300 es
precision highp float;
in vec2 uv; out vec4 colour;
uniform sampler2D mask; uniform vec2 from, span; uniform float at, now; uniform vec3 ink, red, cyan;
float body(vec2 mark) { return texture(mask, (mark - from) / span).a; }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
`;

/** シェーダーを組み立てる。時間がかかるので、使う前に始めておく（index.ts の prepare） */
export function assemble(fragment: string) {
  const tool = lens();
  if (tool && !tool.programs.has(fragment)) tool.programs.set(fragment, link(tool.gl, SCREEN_VERTEX, HEAD_LINES + fragment));
  return tool;
}

/** マークを 1 枚の絵にして読ませ、シェーダーで描く。組み立てが済むまでと、描けない端末では、いつものマークを出す */
export function shade(look: Look, fragment: string, after?: Draw): Draw {
  const { ctx, width, height, ratio, unit, left, top, ink } = look;
  const pen = sheetOf(width * ratio, height * ratio);
  const colours = Object.entries({ ink, red: look.red, cyan: look.cyan }).map(([name, value]) => [name, rgb(value)] as const);
  const tool = assemble(fragment);
  const program = tool?.programs.get(fragment);
  return (at, now) => {
    wipe({ ...look, ctx: pen });
    aim({ ...look, ctx: pen });
    paintMark(pen, ink, look.gaze(), look.letter());
    wipe(look);
    if (!tool || !program || tool.gl.isContextLost() || !program.ready()) {
      ctx.drawImage(pen.canvas, 0, 0, width, height);
      return;
    }
    const { gl, mask } = tool;
    const { canvas } = gl;
    if (canvas.width !== pen.canvas.width || canvas.height !== pen.canvas.height) [canvas.width, canvas.height] = [pen.canvas.width, pen.canvas.height];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, mask);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    const place = program.use();
    gl.uniform1f(place('flip'), 1);
    gl.uniform2f(place('from'), -left / unit, -top / unit);
    gl.uniform2f(place('span'), width / unit, height / unit);
    gl.uniform1f(place('at'), at);
    gl.uniform1f(place('now'), now);
    for (const [name, [r, g, b]] of colours) gl.uniform3f(place(name), r, g, b);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.drawImage(canvas, 0, 0, width, height);
    if (!after) return;
    aim(look);
    after(at, now);
  };
}
