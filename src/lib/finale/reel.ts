import { link, picture, type Program } from './gl';
import { PAGES, REEL_FRAGMENT, REEL_VERTEX } from './reel-shader';
import { END, FLIP_FROM, flips, LANDS, LOGO, REVEAL, type Flip } from './score';
import type { Point } from './shatter';

/** 標志の絵の 1 辺（scripts/shoot-emblems.mjs の large） */
const SIDE = 512;
/** 標志の画布の中で、うさぎの顔がある所（上から、高さを 1 とする） */
export const FACE = 0.375;
/** はじめに芯から見えてくるときの大きさ（里版の標志の大きさを 1 とする） */
const SEED = 0.13;
/** 1 枚がめくれるのにかかる秒数。速くめくれている間も、めくれきってから次が来るまでに、はっきり見える間を残す（間隔に対する割合） */
const TURNS = 0.24;
const SHARE = 0.72;
/** うしろの暗がりを、標志の何倍の広さに描くか */
const SPREAD = 2.4;
/** めくれる間隔が、これより短くなるにつれて、明るさをそろえる（秒） */
const EVENS = [0.32, 0.2];

const between = (now: number, from: number, to: number) => Math.min(1, Math.max(0, (now - from) / (to - from)));

/** 芯から出てきた標志の大きさ（0〜1）。奥から近づくように、はじめはゆっくり、最後は里版の標志の大きさで止まる */
export const growth = (now: number) => SEED ** ((1 - between(now, FLIP_FROM, LANDS)) ** 1.8);

/**
 * 大爆発の芯から、いろいろなゲームの標志が、次々とめくれながら大きくなり、最後に SORA STUDIO の標志になって止まる。
 * ここから先の里版では、標志が世界の入口で、いくつもあって替わっていくものだと、見て分かるようにするため。
 * marks は、流れる順に並べた標志の絵。own は、最後に残る標志の絵
 */
export async function createReel(gl: WebGL2RenderingContext, aspect: number, marks: readonly HTMLImageElement[], own: HTMLImageElement) {
  const program: Program = link(gl, REEL_VERTEX, REEL_FRAGMENT);
  const tiles = await Promise.all(marks.map(mark => createImageBitmap(mark, { premultiplyAlpha: 'premultiply' })));
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(SIDE)) + 1, gl.RGBA8, SIDE, SIDE, tiles.length);
  tiles.forEach((tile, i) => {
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, SIDE, SIDE, 1, gl.RGBA, gl.UNSIGNED_BYTE, tile);
    tile.close();
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, wrap, gl.CLAMP_TO_EDGE);
  let last = picture(gl, own, true);

  const tape: Flip[] = flips(marks.length);
  /** 1 枚ごとの、明るさをそろえる強さ。前後の短いほうの間隔で決める。最後の 1 枚は、里版の標志と同じ明るさのままにする */
  const evens = tape.map(({ at }, i) => i === tape.length - 1 ? 0 : between(-Math.min(at - (tape[i - 1]?.at ?? -Infinity), tape[i + 1].at - at), -EVENS[0], -EVENS[1]));

  return {
    ready: () => program.ready(),
    /** 里版の標志が描けたら、最後の 1 枚を、その画布そのものに差し替える */
    setOwn(canvas: HTMLCanvasElement) {
      gl.deleteTexture(last);
      last = picture(gl, canvas, true);
    },
    /** heart は宇宙の真ん中、box は里版の標志の画布の 1 辺（どちらも、画面の高さを 1 とする） */
    draw(now: number, heart: Point, box: number, plain: WebGLVertexArrayObject) {
      if (now < FLIP_FROM || now >= END || !program.ready()) return;
      const half = (box / 2) * growth(now);
      // いちばん新しくめくれて出てきたもの。その上に、まだめくれきっていないものが重なっている
      let top = tape.length - 1;
      while (top > 0 && tape[top].at > now) top--;
      const turns = Math.min(TURNS, SHARE * ((tape[top + 1]?.at ?? Infinity) - tape[top].at));
      const [layer, even, turn] = [new Float32Array(PAGES).fill(-1), new Float32Array(PAGES), new Float32Array(PAGES)];
      for (let i = 0; i < PAGES && top - i >= 0; i++) {
        layer[i] = tape[top - i].mark;
        even[i] = evens[top - i];
        // 次の標志が出てきた瞬間から、めくれ始める
        turn[i] = i ? between(now, tape[top].at, tape[top].at + turns) : 0;
        if (turn[i] >= 1) layer[i] = -1;
      }
      const at = program.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.uniform1i(at('marks'), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, last);
      gl.uniform1i(at('own'), 1);
      gl.uniform1fv(at('layer'), layer);
      gl.uniform1fv(at('even'), even);
      gl.uniform1fv(at('turn'), turn);
      gl.uniform2f(at('center'), heart[0], heart[1] + (0.5 - FACE) * 2 * half);
      const born = between(now, FLIP_FROM, FLIP_FROM + 0.45);
      const values = {
        half_: half, aspect, spread: SPREAD, count: marks.length, blur: 0.016 / turns,
        hot: (1 - born) ** 1.5, corona: between(now, REVEAL - 0.9, REVEAL + 0.3),
        // 下の標志が動き始めたら、重ねていた絵は引く
        seen: born * (1 - between(now, LOGO + 0.18, LOGO + 0.5)),
        shade: 0.86 * born * (1 - between(now, REVEAL, LOGO)),
      };
      for (const [name, value] of Object.entries(values)) gl.uniform1f(at(name), value);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(plain);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
    },
  };
}
