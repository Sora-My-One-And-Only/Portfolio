import { link, SCREEN_VERTEX } from '../finale/gl';
import { layPlanks, PLANKS } from './kratos-planks';

/** 見えている所の上下に、余分に持っておく行の数 */
const SPARE = 48;

/** 板壁だけを、画面と同じ細かさで描く。face は面の向き・明るさ・すき間、rest は出っぱり・釘（半分までが、まわりの陰、その上が、頭）・錆・木の色の抜け方 */
const LAYING = `#version 300 es
precision highp float;
layout(location = 0) out vec4 face;
layout(location = 1) out vec4 rest;
uniform float left, first, fine, tall;
${PLANKS}
void main() {
  // 絵は、上下が輪につながっている。足りない行のはじめ（first）から数えて、壁のどの行かを出す
  Plank one = board(vec2(gl_FragCoord.x / fine + left, (first + mod(gl_FragCoord.y - first, tall)) / fine), fine);
  face = vec4(one.n * 0.5 + 0.5, one.tone * 0.8, one.gap);
  rest = vec4(one.lift + 0.5, (one.iron + one.pit) * 0.5, one.rust, one.age);
}`;

/** 描いておいた板を読む。at は、壁の左上からの画素の数 */
export const BOARDS = `
uniform sampler2D face, rest;
struct Plank { vec2 n; float tone, gap, lift, iron, pit, rust, age; };
Plank board(vec2 at) {
  vec2 q = at / vec2(textureSize(face, 0));
  vec4 a = textureLod(face, q, 0.0), b = textureLod(rest, q, 0.0);
  return Plank(a.xy * 2.0 - 1.004, a.z * 1.25, a.w, b.x - 0.502, max(0.0, b.y * 2.0 - 1.0), min(1.0, b.y * 2.0), b.z, b.w);
}`;

/**
 * 板壁の描きおき。板は動かないので、毎コマ組み直さず、スクロールで新しく見えた行だけを描き足す
 * （どの画素でも、どの板か・返すか・釘があるかを計算し直すと、弱い GPU では、壁を彫る時間の 3 割がここで消える）
 */
export function boards(gl: WebGL2RenderingContext) {
  const program = link(gl, SCREEN_VERTEX, LAYING), frame = gl.createFramebuffer(), [face, rest] = [gl.createTexture(), gl.createTexture()];
  // from から to の手前までの行は、もう描いてある
  let [wide, tall, thin, from, to] = [0, 0, 0, 0, 0];
  const rows = (put: ReturnType<typeof program.use>, first: number, last: number) => {
    gl.uniform1f(put('first'), first);
    // 輪の切れ目をまたぐときは、2 回に分ける
    for (let row = first; row < last;) {
      const at = ((row % tall) + tall) % tall, many = Math.min(last - row, tall - at);
      gl.scissor(0, at, wide, many);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      row += many;
    }
  };
  return {
    ready: program.ready,
    /** 画面の上の端が、壁の top 行目にあるときの板を用意する。fine は、1u の画素数 */
    draw(planks: WebGLTexture, [width, height]: readonly number[], top: number, fine: number) {
      const [first, last] = [Math.floor(top) - 1, Math.ceil(top + height) + 1];
      if (width !== wide || height + SPARE * 2 !== tall || fine !== thin) {
        [wide, tall, thin, from, to] = [width, height + SPARE * 2, fine, first, first];
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        [face, rest].forEach((texture, i) => {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
        });
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      }
      if (first >= from && last <= to) return { face, rest };
      const put = program.use();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, planks);
      gl.uniform1i(put('planks'), 1);
      layPlanks(put, gl);
      for (const [name, value] of Object.entries({ left: -wide / fine / 2, fine, tall })) gl.uniform1f(put(name), value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, wide, tall);
      gl.enable(gl.SCISSOR_TEST);
      // 遠くへ飛んだときは、はじめから
      if (first >= to || last <= from) [from, to] = [first, first];
      if (last > to) { rows(put, to, last); to = last; from = Math.max(from, to - tall); }
      if (first < from) { rows(put, first, from); from = first; to = Math.min(to, from + tall); }
      gl.disable(gl.SCISSOR_TEST);
      return { face, rest };
    },
  };
}
