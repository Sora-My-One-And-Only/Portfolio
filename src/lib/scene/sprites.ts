import { link, type Uniforms } from '../finale/gl';
import { keepDrawing } from '../stage/egg';
import type { Moment } from './runner';

/**
 * 景色の上に、切り抜いた絵を何枚も重ねて描く（2D の世界の彩蛋）。絵は Blender で作り、1 枚にまとめてある（scripts/pack-sprites.py）。
 * 足もとを留めたまま、伸び縮み・傾き・しなりを付けられるので、数枚の姿だけで、生きているように動かせる
 */

/** 1 枚にまとめた絵の、中の並び。それぞれ [左, 上, 幅, 高さ, 足もとの横, 足もとの縦, 1 m の長さ]（画素。足もとは、その絵の左上から） */
export interface Sheet { size: number[]; cells: Record<string, number[]> }

export interface Sprite {
  cell: string;
  /** 足もとの場所。画面の左下が (0, 0)、右上が (1, 1) */
  at: readonly [number, number];
  /** 1 m が、画面の高さの何倍に見えるか */
  size: number;
  /** 横と縦の伸び縮み */
  squash?: readonly [number, number];
  /** 足もとを中心にした傾き（ラジアン。左回り） */
  turn?: number;
  /** 上へいくほど、横へしなる分（m） */
  bend?: number;
  alpha?: number;
  /** 掛ける色 */
  tint?: readonly [number, number, number];
}

const ROWS = 8;
const VERTEX = `#version 300 es
precision highp float;
uniform vec4 cell, box, place, pose;
out vec2 at, uv;
void main() {
  vec2 k = vec2(gl_VertexID & 1, float(gl_VertexID >> 1) / ${ROWS}.0), p = mix(box.xy, box.zw, k);
  float up = max(0.0, p.y / box.w), c = cos(pose.z), s = sin(pose.z);
  p.x += pose.w * up * up;
  p = mat2(c, s, -s, c) * (p * pose.xy);
  at = vec2(mix(cell.x, cell.z, k.x), mix(cell.w, cell.y, k.y));
  uv = place.xy + p * place.z / vec2(place.w, 1.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

export interface SpriteSheet {
  /** まだ読んでいなければ、裏で読み始める */
  load: () => void;
  ready: () => boolean;
  draw: (sprites: readonly Sprite[], now: Moment) => void;
}

/** 景色が見えてから、手のあいたときに読む */
export function whenIdle(load: () => void) {
  const later = () => setTimeout(load, 500);
  if ('requestIdleCallback' in window) requestIdleCallback(later, { timeout: 3000 }); else later();
}

/** veil は、色 c（濃さを掛けてある）を、画面の場所 uv に合わせて書き換える GLSL（霧に隠れる所など）。needs は、そのための関数 */
export function spriteSheet(gl: WebGL2RenderingContext, url: string, { size: [width, height], cells }: Sheet, veil = '', needs = '', more?: (put: Uniforms, now: Moment) => void): SpriteSheet {
  const program = link(gl, VERTEX, `#version 300 es
precision highp float;
in vec2 at, uv; out vec4 color;
uniform sampler2D sheet;
uniform vec4 ink;
uniform float aspect, chapter;
${needs}
void main() {
  vec4 c = texture(sheet, at) * ink.a;
  c.rgb *= ink.rgb;
  ${veil}
  color = c;
}`);
  let texture: WebGLTexture | null = null;
  let asked = false;
  async function fetchSheet() {
    const blob = await (await fetch(url)).blob();
    const image = await createImageBitmap(blob, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
    if (!gl.isContextLost()) {
      const made = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      texture = made;
    }
    image.close();
  }
  return {
    load() {
      if (asked) return;
      asked = true;
      keepDrawing();
      void fetchSheet().catch(error => { asked = false; console.warn('Egg pictures unavailable', error); });
    },
    ready() {
      const done = texture !== null && program.ready();
      // 動きを減らす設定では、頼まないと、あとから届いた絵が描かれない
      if (asked && !done) keepDrawing();
      return done;
    },
    draw(sprites, now) {
      if (!sprites.length || !texture || !program.ready()) return;
      const put = program.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(put('sheet'), 0);
      gl.uniform1f(put('aspect'), now.aspect);
      gl.uniform1f(put('chapter'), now.chapter);
      more?.(put, now);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const { cell, at, size, squash: [sx, sy] = [1, 1], turn = 0, bend = 0, alpha = 1, tint: [r, g, b] = [1, 1, 1] } of sprites) {
        const [x, y, w, h, fx, fy, metre] = cells[cell];
        gl.uniform4f(put('cell'), x / width, y / height, (x + w) / width, (y + h) / height);
        gl.uniform4f(put('box'), -fx / metre, (fy - h) / metre, (w - fx) / metre, fy / metre);
        gl.uniform4f(put('place'), at[0], at[1], size, now.aspect);
        gl.uniform4f(put('pose'), sx, sy, turn, bend);
        gl.uniform4f(put('ink'), r, g, b, alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (ROWS + 1) * 2);
      }
      gl.disable(gl.BLEND);
    },
  };
}
