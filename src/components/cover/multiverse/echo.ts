/**
 * 標志の動きを、うしろの宇宙へ伝える係。標志の画布は四角く、動きはその端で終わるので、
 * 宇宙が何も返さないと、標志だけが上に貼られて見える。標志の光をまわりのガスへ漏らし、切り替わりの勢いを、画布の外へ波として広げる
 */

/** 標志の絵を縮めて持つ大きさ。ぼんやりした光にしか使わない */
const SIDE = 128;
/** ぼんやりとした光だけを、1 秒に最大 30 回取り直す */
const FRESH_MS = 33;
/** 波が画布の端へ届くまでと、画面の外で消えるまで（秒）。どの標志も、動きが端へ届くのは切り替わって 0.5 秒ほど */
const LEAVES = 0.18;
const ENDS = 2.3;

/** 標志の場所：画面の真ん中からのずれと、画布の半分の大きさ（画面の高さの半分を 1 とする） */
export type Hub = [x: number, y: number, half: number];
export interface Echo { light: () => WebGLTexture; hub: Hub; wave: [far: number, force: number]; surge: number }

const soft = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function makeEcho(gl: WebGL2RenderingContext) {
  const small = document.createElement('canvas');
  small.width = small.height = SIDE;
  const pen = small.getContext('2d');
  // The light is blurred again in the mip chain. A single linear sample is enough.
  if (pen) pen.globalCompositeOperation = 'copy';
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, SIDE, SIDE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let hub: Hub = [0, 0, 0.6];
  let age = ENDS;
  let taken = 0;

  // Only copy between canvases on frames when the nebula actually samples the light.
  function light(source?: HTMLCanvasElement) {
    const now = performance.now();
    if (source && pen && now - taken >= FRESH_MS) {
      taken = now;
      pen.drawImage(source, 0, 0, SIDE, SIDE);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, small);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return texture;
  }

  return {
    place(at: Hub) { hub = at; },
    /** 標志が切り替わり始めた */
    strike() { age = 0; },
    take(source: HTMLCanvasElement | undefined, seconds: number): Echo {
      age += seconds;
      const t = Math.max(0, age - LEAVES);
      return {
        light: () => light(source), hub,
        wave: [hub[2] * 0.45 + 1.75 * t ** 0.85, soft(LEAVES, 0.5, age) * (1 - soft(1.1, ENDS, age))],
        surge: soft(0.05, 0.4, age) * (1 - soft(0.7, 1.7, age)),
      };
    },
  };
}
