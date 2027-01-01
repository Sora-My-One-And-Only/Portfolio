import { CORNERS, link, SCREEN_VERTEX, target } from '../../../lib/finale/gl';
import type { Echo } from './echo';
import { GRAIN, NEBULA, NOISE_SIZE, SETTLE, SPREAD, STAR, STARS, STAR_VERTEX } from './space-shader';

/** 星雲はぼんやりした物なので、小さく描いて広げる（画素数の上限） */
const GAS_PIXELS = 330_000;
export interface Moment { clock: number; aspect: number; sway: [number, number]; day: boolean; quality: number; echo: Echo }

/** うしろの宇宙を描く係 */
export function makeSpace(gl: WebGL2RenderingContext) {
  const grain = link(gl, SCREEN_VERTEX, GRAIN);
  const nebula = link(gl, SCREEN_VERTEX, NEBULA);
  const settle = link(gl, SCREEN_VERTEX, SETTLE);
  const spread = link(gl, SCREEN_VERTEX, SPREAD);
  const stars = link(gl, STAR_VERTEX, STAR);
  const [rough, gas] = [target(gl, 2, 2), target(gl, 2, 2)];
  const empty = gl.createVertexArray();
  let volume: WebGLTexture | undefined;
  let sampled = -1;

  /** むらの元を最初の一回だけ作る */
  function bake() {
    volume = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, volume);
    gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, side, gl.REPEAT);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
    const put = grain.use();
    for (let i = 0; i < NOISE_SIZE; i++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, volume, 0, i);
      gl.uniform1f(put('layer'), (i + 0.5) / NOISE_SIZE);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.deleteFramebuffer(frame);
  }

  return {
    programs: [grain, nebula, settle, spread, stars],
    /** 画面いっぱいに描く。かけらは、このあとに重ねる */
    draw({ clock, aspect, sway, day, quality, echo }: Moment) {
      const { width, height } = gl.canvas;
      gl.bindVertexArray(empty);
      if (!volume) bake();
      // The distant gas moves slowly. Reuse its last exposure between samples,
      // but move the nearer stars, world fragments and their wave every frame.
      const scale = Math.min(0.5, Math.sqrt(GAS_PIXELS / (width * height)) * quality);
      gl.activeTexture(gl.TEXTURE0);
      const small: [number, number] = [Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale))];
      const resized = rough.resize(...small);
      gas.resize(...small);
      const hz = quality < 0.6 ? 24 : quality < 0.85 ? 30 : 60;
      if (resized || clock - sampled >= 1 / hz - 0.001) {
        sampled = clock;
        gl.bindFramebuffer(gl.FRAMEBUFFER, rough.frame);
        gl.viewport(0, 0, rough.width, rough.height);
        gl.bindTexture(gl.TEXTURE_3D, volume!);
        const put = nebula.use();
        gl.uniform1i(put('grain'), 0);
        const light = echo.light();
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, light);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(put('logo'), 1);
        gl.uniform3fv(put('hub'), echo.hub);
        gl.uniform2fv(put('wave'), echo.wave);
        gl.uniform1f(put('surge'), echo.surge);
        gl.uniform1f(put('aspect'), aspect);
        gl.uniform1f(put('clock'), clock);
        // Preserve the original ray length and density when taking fewer samples.
        // Each full-detail step increases the distance from the virtual origin by 4.5%.
        const layers = quality < 0.55 ? 18 : quality < 0.8 ? 28 : 48;
        gl.uniform1i(put('layers'), layers);
        gl.uniform1f(put('stride'), (1.045 ** (48 / layers) - 1) / 0.045);
        gl.uniform2fv(put('sway'), sway);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, gas.frame);
        gl.bindTexture(gl.TEXTURE_2D, rough.texture);
        gl.uniform1i(settle.use()('gas'), 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.bindTexture(gl.TEXTURE_2D, gas.texture);
      const show = spread.use();
      gl.uniform1i(show('gas'), 0);
      gl.uniform1f(show('day'), day ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const star = stars.use();
      gl.uniform1f(star('aspect'), aspect);
      gl.uniform1f(star('clock'), clock);
      gl.uniform1f(star('tall'), height);
      gl.uniform2fv(star('sway'), sway);
      gl.uniform3fv(star('hub'), echo.hub);
      gl.uniform2fv(star('wave'), echo.wave);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.TRIANGLES, 0, STARS * CORNERS);
      gl.disable(gl.BLEND);
    },
  };
}
