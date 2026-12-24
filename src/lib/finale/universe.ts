import { BANG_FRAGMENT } from './bang-shader';
import { link, picture, SCREEN_VERTEX, type Program, type Uniforms } from './gl';
import { BANG, COOLING, END, REVEAL, seeded, universeAge } from './score';
import type { Point } from './shatter';
import { DUST_FRAGMENT, DUST_VERTEX, PIECE_FRAGMENT, PIECE_VERTEX } from './universe-shader';

/** 世界の絵（finale-worlds.webp）の並び。左上から、行ごとに数える */
const COLS = 4;
const ROWS = 4;
export const WORLDS = COLS * ROWS;
/** もとのページを映すかけらの番号 */
const HOME = WORLDS;
/** 宇宙の真ん中が、手前からどれだけ奥にあるか */
const DEEP = 6;

/** 真ん中から噴き出し続ける長さ（秒）。勢いが尽きるころに止まり、最後のかけらは、ほどけながら標志のまわりを離れる */
export const POURS = COOLING - BANG + 0.25;
/** はじめの爆風（秒）と、そこで一度に出る割合 */
const BLAST = 0.3;
const AT_ONCE = 0.2;
/** 大きさの組：枚数・半径・横へ飛ぶ速さ・手前へ飛ぶ速さ・縁の角の数 */
const GROUPS = [
  { count: 60, radius: [0.4, 0.78], away: [0.9, 2.5], near: [2.6, 4.6], corners: [3, 5] },
  { count: 330, radius: [0.14, 0.36], away: [0.7, 3.6], near: [1.8, 5], corners: [3, 5] },
  { count: 900, radius: [0.025, 0.1], away: [0.5, 4.6], near: [1.2, 5.6], corners: [3, 4] },
] as const;
const DUST = 1500;
/** 隣り合う数えごとに、この角度だけ回すと、同じ向きに固まらない */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export interface Piece { group: number; angle: number; away: number; near: number; size: number; habit: number; world: number; born: number }

/** どのかけらが、いつ、どちらへ飛び出すか。爆風で一度に出たあとも、同じ勢いで出続ける */
export function pour(random: () => number): Piece[] {
  const range = ([from, to]: readonly [number, number]) => from + (to - from) * random();
  let nth = Math.floor(random() * 40);
  return GROUPS.flatMap(({ count, radius, away, near }, group) => Array.from({ length: count }, (_, i): Piece => {
    nth++;
    const early = i / count < AT_ONCE;
    // 出る間隔は、そろえない。
    const later = BLAST + (POURS - BLAST) * ((i - count * AT_ONCE + random() * 1.6) / (count * (1 - AT_ONCE)));
    return {
      group, angle: nth * GOLDEN + random() * 0.7, away: range(away), near: range(near), size: range(radius), habit: random(),
      world: group === 1 && random() < 0.03 ? HOME : nth % WORLDS,
      born: early ? 0.03 + BLAST * random() ** 1.5 : Math.min(POURS, later),
    };
  }));
}

/** 1 枚のかけらの形。割れ残ったように、大きさも角もそろわない、へこみのない多角形にする */
export function outline(random: () => number, corners: number): Point[] {
  const thin = 0.42 + random() * 0.42;
  const lean = random() * Math.PI;
  return Array.from({ length: corners }, (_, i): Point => {
    const angle = ((i + random() * 0.92) / corners) * Math.PI * 2;
    const [x, y] = [Math.cos(angle), Math.sin(angle) * thin];
    return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)];
  });
}

const length = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** 点から、直線 a-b までの距離 */
const off = (p: Point, a: Point, b: Point) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) / Math.max(1e-6, length(a, b));

/** 1 頂点の値：形の中の位置 3・縁までの距離と厚みの面か 2・面の向き 3・飛ぶ速さ 3・大きさ 1・くせ 1・世界 1・生まれる時刻 1 */
const PIECE_LAYOUT = [['spot', 3], ['rim', 2], ['facing', 3], ['speed', 3], ['habit', 4]] as const;
const DUST_LAYOUT = [['speed', 3], ['corner', 2], ['habit', 2]] as const;

/** 縦長の画面では、横にはみ出しすぎない大きさにする */
const fitting = (aspect: number) => Math.min(1, 0.5 + 0.36 * aspect);

export function pieceMesh(aspect: number, seed: number) {
  const random = seeded(seed);
  const fit = fitting(aspect);
  const data: number[] = [];
  // あとから出たものほど奥にあるので、先に描く。
  for (const { group, angle, away, near, size, habit, world, born } of pour(random).sort((a, b) => b.born - a.born)) {
    const [fewest, most] = GROUPS[group].corners;
    const rim = outline(random, fewest + Math.floor(random() * (most - fewest + 1)));
    const thick = [0.05, 0.09, 0.2][group] / 2;
    const last = [Math.cos(angle) * away, Math.sin(angle) * away, near, size * fit, habit, world, born];
    const hub: Point = [0, 1].map(axis => rim.reduce((sum, tip) => sum + tip[axis], 0) / rim.length) as Point;
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length];
      const along = Math.max(1e-6, length(a, b));
      const facing = [(b[1] - a[1]) / along, (a[0] - b[0]) / along, 0];
      for (const [[x, y], z] of [[a, -thick], [b, -thick], [b, thick], [a, -thick], [b, thick], [a, thick]] as const) data.push(x, y, z, 0, 1, ...facing, ...last);
      // 表と裏。どちらを向いて飛んでいても、世界が見える。
      for (const side of [-1, 1]) for (const p of [hub, a, b]) data.push(p[0], p[1], side * thick, p === hub ? off(p, a, b) : 0, 0, 0, 0, side, ...last);
    });
  }
  return new Float32Array(data);
}

function dustMesh(seed: number) {
  const random = seeded(seed);
  const data: number[] = [];
  for (let i = 0; i < DUST; i++) {
    const angle = random() * Math.PI * 2;
    const away = 0.3 + 4.6 * Math.sqrt(random());
    const same = [Math.cos(angle) * away, Math.sin(angle) * away, 1 + random() * 4.4];
    // 半分は、爆風と一緒に出る。
    const habit = [random() < 0.4 ? 0.05 * random() : random(), random()];
    for (const corner of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) data.push(...same, ...corner, ...habit);
  }
  return new Float32Array(data);
}

/** 縁のなめらかな、奥行きのある画面。かけらが重なり合っても、前後が正しく見える */
function deepScreen(gl: WebGL2RenderingContext) {
  const [frame, tint, depth] = [gl.createFramebuffer(), gl.createRenderbuffer(), gl.createRenderbuffer()];
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
  let [width, height] = [0, 0];
  return {
    open(w: number, h: number) {
      if (w !== width || h !== height) {
        [width, height] = [w, h];
        for (const [buffer, format, at] of [[tint, gl.RGBA8, gl.COLOR_ATTACHMENT0], [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
          gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, buffer);
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    },
    copyTo(target: WebGLFramebuffer) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, frame);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    },
  };
}

function lay(gl: WebGL2RenderingContext, { id }: Program, layout: readonly (readonly [string, number])[], data: Float32Array) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const stride = layout.reduce((sum, [, size]) => sum + size, 0);
  let at = 0;
  for (const [name, size] of layout) {
    const place = gl.getAttribLocation(id, name);
    if (place >= 0) {
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride * 4, at * 4);
    }
    at += size;
  }
  return { vao, count: data.length / stride };
}

/** 世界の絵を、1 枚ずつ重ねて持つ。並べたままだと、小さく描いたときに隣の世界がにじむ */
async function stack(gl: WebGL2RenderingContext, sheet: HTMLImageElement) {
  const [width, height] = [Math.floor(sheet.naturalWidth / COLS), Math.floor(sheet.naturalHeight / ROWS)];
  const tiles = await Promise.all(Array.from({ length: WORLDS }, (_, i) => createImageBitmap(sheet, (i % COLS) * width, Math.floor(i / COLS) * height, width, height)));
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(width, height))) + 1, gl.RGBA8, width, height, WORLDS);
  tiles.forEach((tile, i) => {
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, width, height, 1, gl.RGBA, gl.UNSIGNED_BYTE, tile);
    tile.close();
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  // 端まで来たら、鏡のように折り返す。
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  return texture;
}

/**
 * 黒い穴がつぶれたあとの大爆発。宇宙の真ん中が光り続け、そこから、別々のゲームの世界が見えるかけらが、くるくる回りながら四方へ噴き出し続ける。
 * 最後は、勢いが尽きて冷め、かけらは星雲になってほどけ、里版の表紙の宇宙に溶け合う（bang-shader.ts）。
 */
export async function createUniverse(gl: WebGL2RenderingContext, aspect: number, art: { worlds: HTMLImageElement; sky: TexImageSource; shell: TexImageSource }) {
  // 組み立てに何秒もかかるので、待たずに始める。使うのは、ずっとあと。
  const programs = { sky: link(gl, SCREEN_VERTEX, BANG_FRAGMENT), pieces: link(gl, PIECE_VERTEX, PIECE_FRAGMENT), dust: link(gl, DUST_VERTEX, DUST_FRAGMENT) };
  const [sky, shell] = [picture(gl, art.sky), picture(gl, art.shell)];
  const worlds = await stack(gl, art.worlds);
  const screen = deepScreen(gl);
  // 飛び方と世界の並びは、見るたびに違う。
  const seed = Math.floor(Math.random() * 1000);
  let laid: { pieces: ReturnType<typeof lay>; dust: ReturnType<typeof lay> } | undefined;

  const numbers = (at: Uniforms, values: Record<string, number>) => Object.entries(values).forEach(([name, value]) => gl.uniform1f(at(name), value));
  const hold = (at: Uniforms, name: string, unit: number, kind: number, texture: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(kind, texture);
    gl.uniform1i(at(name), unit);
  };
  return {
    ready() {
      if (laid) return true;
      if (!Object.values(programs).every(program => program.ready())) return false;
      laid = { pieces: lay(gl, programs.pieces, PIECE_LAYOUT, pieceMesh(aspect, seed)), dust: lay(gl, programs.dust, DUST_LAYOUT, dustMesh(seed)) };
      return true;
    },
    draw(now: number, [wide, tall]: readonly [number, number], heart: Point, plain: WebGLVertexArrayObject, page: WebGLTexture, target: WebGLFramebuffer) {
      if (!laid) return;
      const age = universeAge(now);
      const part = (from: number, to: number) => Math.min(1, Math.max(0, (now - from) / (to - from)));
      const cooled = part(COOLING - 0.4, REVEAL + 0.3);
      const same = {
        aspect, age, deep: DEEP, unit: 1 / tall, opened: part(REVEAL, END),
        settled: cooled * cooled * (3 - 2 * cooled), melt: part(REVEAL - 0.35, END - 0.5),
      };
      const start = (program: Program) => {
        const at = program.use();
        gl.uniform2f(at('middle'), ...heart);
        numbers(at, same);
        return at;
      };
      screen.open(wide, tall);
      const at = start(programs.sky);
      numbers(at, { flip: 0 });
      hold(at, 'sky', 0, gl.TEXTURE_2D, sky);
      hold(at, 'shell', 1, gl.TEXTURE_2D, shell);
      gl.bindVertexArray(plain);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (age > 0) {
        gl.enable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const piece = start(programs.pieces);
        numbers(piece, { count: WORLDS });
        hold(piece, 'page', 0, gl.TEXTURE_2D, page);
        hold(piece, 'worlds', 1, gl.TEXTURE_2D_ARRAY, worlds);
        gl.bindVertexArray(laid.pieces.vao);
        gl.drawArrays(gl.TRIANGLES, 0, laid.pieces.count);

        // 星くずは、かけらの後ろへは隠れるが、星くずどうしは隠し合わない。
        gl.depthMask(false);
        gl.blendFunc(gl.ONE, gl.ONE);
        numbers(start(programs.dust), { stop: POURS });
        gl.bindVertexArray(laid.dust.vao);
        gl.drawArrays(gl.TRIANGLES, 0, laid.dust.count);
        gl.depthMask(true);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
      }
      screen.copyTo(target);
    },
  };
}
