import { link, type Target } from './gl';
import type { Hand } from './score';
import { HAND_FRAGMENT, HAND_VERTEX } from './tar-shader';

/** すき間を埋める色。手形の絵の赤（scripts/make-finale-hands.py の TAR）を、いちばん濃くしたもの */
export const DEEP = [0.22, 0.025, 0.031] as const;
/** 重なっても手の形が読めるよう、赤を少しずつ濃くする割合 */
const TONES = [1, 0.8, 0.62] as const;

/** 手形を、来た順に塗り重ねていく絵 */
export function createTar(gl: WebGL2RenderingContext, map: Target, prints: WebGLTexture, hands: readonly Hand[], aspect: number) {
  const hand = link(gl, HAND_VERTEX, HAND_FRAGMENT);
  const plain = gl.createVertexArray();
  let next = 0;

  return {
    ready: hand.ready,
    /** now 秒までに触れた手を押し、その番号を返す */
    step(now: number) {
      const landed: number[] = [];
      if (next >= hands.length || hands[next].at > now) return landed;
      gl.bindFramebuffer(gl.FRAMEBUFFER, map.frame);
      gl.viewport(0, 0, map.width, map.height);
      gl.bindVertexArray(plain);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const at = hand.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, prints);
      gl.uniform1i(at('prints'), 0);
      while (next < hands.length && hands[next].at <= now) {
        const { x, y, size, turn, left, tone, print } = hands[next];
        gl.uniform2f(at('at'), x, y);
        gl.uniform2f(at('sheet'), print % 2, Math.floor(print / 2));
        for (const [name, value] of Object.entries({ aspect, size, turn, flip: Number(left), tone: TONES[tone] })) gl.uniform1f(at(name), value);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        landed.push(next++);
      }
      gl.disable(gl.BLEND);
      return landed;
    },
  };
}
