import rock from '../../assets/textures/strand-rock.webp';
import { ramp, tile, type SceneSpec } from './runner';
import { gatherFog } from './strand-fog';
import { prowl } from './strand-hands';
import { SCAN_SECONDS } from './strand-scan';
import { STRAND_FINISH, STRAND_SCENE, STRIDE } from './strand-shader';
import { paintSign, signAt } from './strand-sign';
import { sighted, viewOf } from './strand-view';

const SIZE = 512;

/** 上下左右がつながる、岩場のようなむら。画素ごとに計算すると重いので、1 枚だけ先に作っておく */
function relief(gl: WebGL2RenderingContext) {
  const seeds = new Float32Array(4096);
  let state = 20191108;
  for (let i = 0; i < seeds.length; i++) {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 0x9e3779b9 | 0;
    seeds[i] = (state >>> 0) / 2 ** 32;
  }
  const pick = (x: number, y: number, cells: number, octave: number) => seeds[((y % cells) * 67 + (x % cells) + octave * 911) & 4095];
  const values = new Float32Array(SIZE * SIZE);
  let low = Infinity;
  let high = -Infinity;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let sum = 0;
      let share = 0.5;
      let cells = 4;
      for (let octave = 0; octave < 6; octave++) {
        const [px, py] = [x / SIZE * cells, y / SIZE * cells];
        const [ix, iy] = [Math.floor(px), Math.floor(py)];
        const [fx, fy] = [px - ix, py - iy].map(f => f * f * f * (f * (f * 6 - 15) + 10));
        const top = pick(ix, iy, cells, octave) * (1 - fx) + pick(ix + 1, iy, cells, octave) * fx;
        const bottom = pick(ix, iy + 1, cells, octave) * (1 - fx) + pick(ix + 1, iy + 1, cells, octave) * fx;
        const value = top * (1 - fy) + bottom * fy;
        // 尾根をとがらせる
        sum += share * (octave < 3 ? 1 - Math.abs(value * 2 - 1) : value);
        share *= 0.5;
        cells *= 2;
      }
      values[y * SIZE + x] = sum;
      low = Math.min(low, sum);
      high = Math.max(high, sum);
    }
  }
  for (let i = 0; i < values.length; i++) values[i] = (values[i] - low) / (high - low);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SIZE, SIZE, 0, gl.RED, gl.FLOAT, values);
  // R16F の縮小版は、色を描ける拡張がないと作れないので、自分で作る
  let from = values;
  for (let level = 1, size = SIZE / 2; size >= 1; level++, size /= 2) {
    const next = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const at = (y * 2) * size * 2 + x * 2;
        next[y * size + x] = (from[at] + from[at + 1] + from[at + size * 2] + from[at + size * 2 + 1]) / 4;
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, level, gl.R16F, size, size, 0, gl.RED, gl.FLOAT, next);
    from = next;
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return texture;
}

export const STRAND_TERRAIN: SceneSpec = {
  scene: STRAND_SCENE,
  finish: STRAND_FINISH,
  rest: SCAN_SECONDS,
  load: async gl => ({ relief: relief(gl), ground: await tile(gl, rock) }),
  uniforms(put, gl, { chapter, pulse, aspect, aside }) {
    const beach = ramp(chapter, 3.35, 4);
    const view = viewOf(chapter, aspect);
    const stir = prowl(view, chapter > 3.95 && chapter < 4.88 && aside < 0.5);
    gl.uniform1f(put('travel'), 6 + chapter * STRIDE);
    gl.uniform1f(put('pulse'), pulse);
    gl.uniform1f(put('side'), view.side);
    gl.uniform1f(put('tilt'), view.tilt);
    gl.uniform1f(put('stirred'), stir ? 1 : 0);
    gl.uniform1f(put('sink'), (stir?.held ?? 0) * 0.9);
    gl.uniform1f(put('drag'), stir?.held ?? 0);
    if (stir) gl.uniform4fv(put('prints'), stir.packed);
    gl.uniform1f(put('open'), aspect > 1.1 ? 0.92 * ramp(chapter, 0.35, 0.9) * (1 - ramp(chapter, 1.35, 1.8)) : 0.5);
    gl.uniform1f(put('dusk'), ramp(chapter, 4.5, 4.95));
    // 文章を読む章では、全体をうすくかすませ、文章のうしろにだけ、濃い霧を集める。専用ページでは、紙のまわりが騒がしくならないよう、全体をかすませる
    gl.uniform1f(put('veil'), (0.22 + 0.38 * aside) * ramp(chapter, 0.35, 0.95) * (1 - beach));
    const banks = put('banks');
    if (banks) gl.uniform4fv(banks, gatherFog(gl.canvas as HTMLCanvasElement));
  },
  paint: paintSign,
  pins({ chapter, aspect }) {
    const [x, y] = sighted(viewOf(chapter, aspect), signAt(aspect));
    return { sign: [(x + 1) / 2, (1 - y) / 2], sea: [aspect > 1.1 ? 0.72 : 0.5, 0.82] };
  },
};
