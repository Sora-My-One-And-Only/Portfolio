import { BLACK_HOLE_FRAGMENT, DUST_FRAGMENT, DUST_VERTEX, TRAIL_FRAGMENT } from './black-hole-shader';
import { CORNERS, link, SCREEN_VERTEX, target } from './gl';
import { BLACK, CLOSING, SUCK } from './score';

/** 穴と尾は、ぼけていても分からないので、粗く描いて引き伸ばす。長いほうの辺の、いちばん多い画素数 */
const HOLE_LONGEST = 1150;
const TRAIL_LONGEST = 1300;
const DUST = 1500;

const between = (now: number, from: number, to: number) => Math.min(1, Math.max(0, (now - from) / (to - from)));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** 黒い影の半径（画面の高さに対する割合）。点から生まれ、脈を打ちながら育つ。最後は、画面ごと縮める（hole-shader.ts の closing） */
export function coreAt(now: number, aspect: number) {
  if (now < SUCK) return 0;
  const seconds = now - SUCK;
  const small = Math.min(1, 0.62 + 0.38 * aspect);
  const beat = 0.014 * Math.sin(seconds * 4.4) * Math.exp(-seconds * 0.55) * between(seconds, 0.1, 0.7);
  const grown = 0.012 + 0.088 * smooth(between(seconds, 0, 3.4)) + 0.026 * between(now, SUCK + 3, CLOSING);
  return (grown + beat) * small;
}

/** 黒い穴の本体（hole）と、吸い込まれるものの尾（trail）。どちらも、仕上げの絵（hole-shader.ts の LAST_FRAGMENT）で重ねる */
export function createBlackHole(gl: WebGL2RenderingContext, aspect: number, middle: readonly [number, number]) {
  const programs = { hole: link(gl, SCREEN_VERTEX, BLACK_HOLE_FRAGMENT), trail: link(gl, SCREEN_VERTEX, TRAIL_FRAGMENT), dust: link(gl, DUST_VERTEX, DUST_FRAGMENT) };
  const hole = target(gl, 2, 2);
  let [trail, spare] = [target(gl, 2, 2), target(gl, 2, 2)];
  const plain = gl.createVertexArray();
  const fit = (longest: number, width: number, height: number) => {
    const scale = Math.min(1, longest / Math.max(width, height));
    return [Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale))] as const;
  };
  /** 円盤の傾きと、画面の中での傾き */
  const pose = (now: number) => ({ lean: 0.5 + 0.86 * smooth(between(now, SUCK + 0.5, SUCK + 3.6)), roll: -0.42 + 0.2 * between(now, SUCK, BLACK) });

  return {
    ready: () => Object.values(programs).every(program => program.ready()),
    /** frame は、かけらだけを描いた絵 */
    draw(now: number, passed: number, frame: { texture: WebGLTexture; width: number; height: number }) {
      const core = coreAt(now, aspect);
      const { lean, roll } = pose(now);
      gl.bindVertexArray(plain);
      const paint = (at: (name: string) => WebGLUniformLocation | null, values: Record<string, number>) => {
        gl.uniform2f(at('middle'), ...middle);
        for (const [name, value] of Object.entries({ aspect, core, flip: 0, ...values })) gl.uniform1f(at(name), value);
      };
      hole.resize(...fit(HOLE_LONGEST, frame.width, frame.height));
      gl.bindFramebuffer(gl.FRAMEBUFFER, hole.frame);
      gl.viewport(0, 0, hole.width, hole.height);
      paint(programs.hole.use(), {
        time: now, suck: now - SUCK, lean, roll, spread: smooth(between(now, SUCK + 0.3, SUCK + 3.4)),
        heat: 0.25 + 0.75 * smooth(between(now, SUCK + 0.1, SUCK + 1.8)), glow: 0.35,
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const size = fit(TRAIL_LONGEST, frame.width, frame.height);
      trail.resize(...size);
      spare.resize(...size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, spare.frame);
      gl.viewport(0, 0, spare.width, spare.height);
      const at = programs.trail.use();
      [trail.texture, frame.texture].forEach((texture, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
      gl.uniform1i(at('before'), 0);
      gl.uniform1i(at('frame'), 1);
      paint(at, { passed, bend: core * 1.3, pull: 0.3 + 1.5 * between(now, SUCK, SUCK + 3) + 2.5 * between(now, CLOSING - 0.6, BLACK) });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const dust = programs.dust.use();
      paint(dust, { wide: aspect, suck: now - SUCK, dot2: 1 / 480, lean, roll });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLES, 0, DUST * CORNERS);
      gl.disable(gl.BLEND);
      [trail, spare] = [spare, trail];
      return { hole: hole.texture, trail: trail.texture };
    },
  };
}
