import { BANG_FRAGMENT } from './bang-shader';
import { link, picture, SCREEN_VERTEX, type Program, type Uniforms } from './gl';
import { BANG, END, GATES, REVEAL, seeded } from './score';
import type { Point } from './shatter';
import { DUST_FRAGMENT, DUST_VERTEX, WINDOW_FRAGMENT, WINDOW_VERTEX } from './universe-shader';

/** 世界の絵（finale-worlds.webp）の並び。左上から、行ごとに数える */
const COLS = 4;
const ROWS = 2;
export const WORLDS = COLS * ROWS;
/** もとのページを映すかけらの番号 */
const HOME = WORLDS;
/** 爆発の真ん中が、手前からどれだけ奥にあるか。シェーダーにも同じ値を渡す */
const DEEP = 2.4;

/** 爆発から、次の宇宙へ突き破るまで（秒） */
const PASSES = GATES.map(at => at - BANG);

/** 大きさの組：枚数・画面での半径（高さに対する割合）・真ん中からの距離・奥行き（負は手前） */
const GROUPS = [
  { count: 11, radius: [0.2, 0.36], away: [0.3, 0.74], depth: [-0.7, 4.2] },
  { count: 46, radius: [0.07, 0.17], away: [0.16, 0.8], depth: [-1.2, 5.5] },
  { count: 170, radius: [0.012, 0.05], away: [0.06, 0.85], depth: [-1.7, 6.5] },
] as const;
/** 突き破るたびに、手前へはじけ飛ぶかけらの数 */
const FLUNG = 30;
const DUST = 1100;
/** 隣り合う数えごとに、この角度だけ回すと、同じ向きに固まらない */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * 1 枚のガラスの形。割れ残ったように、細長くとがらせ、へこみのない多角形にする。
 * 辺の途中にも角を入れておき、最後に、真ん中から放射状に割れるようにする。
 */
export function pane(random: () => number): { rim: Point[]; hub: Point } {
  const corners = 3 + Math.floor(random() * 3);
  const thin = 0.42 + random() * 0.4;
  const lean = random() * Math.PI;
  const angles = Array.from({ length: corners }, (_, i) => ((i + 0.15 + random() * 0.7) / corners) * Math.PI * 2);
  const tips = angles.map((angle): Point => {
    const [x, y] = [Math.cos(angle), Math.sin(angle) * thin];
    return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)];
  });
  const rim = tips.flatMap((tip, i): Point[] => {
    const next = tips[(i + 1) % corners];
    const part = 0.3 + random() * 0.4;
    return [tip, [tip[0] + (next[0] - tip[0]) * part, tip[1] + (next[1] - tip[1]) * part]];
  });
  const middle = [0, 1].map(axis => tips.reduce((sum, tip) => sum + tip[axis], 0) / corners);
  return { rim, hub: [middle[0] + (tips[0][0] - middle[0]) * 0.3, middle[1] + (tips[0][1] - middle[1]) * 0.3] };
}

const length = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** 点から、直線 a-b までの距離 */
const off = (p: Point, a: Point, b: Point) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) / Math.max(1e-6, length(a, b));

/** 1 頂点の値：形の中の位置 3・縁と割れ目までの距離 3（厚みの面では、-1・手前からの割合・模様）・面の向き 3・割れたあとの 1 片の真ん中 2・置き場所 3・大きさ 1・くせ 1・世界 1・生まれる時刻 1（0 は、爆発と一緒） */
const WINDOW_LAYOUT = [['spot', 3], ['edges', 3], ['facing', 3], ['bit', 2], ['place', 3], ['habit', 4]] as const;
const DUST_LAYOUT = [['place', 3], ['corner', 2], ['habit', 1]] as const;

/** 奥から手前の順に並べる。広がっても順番は変わらないので、描くたびに並べ直さなくてよい */
export function windowMesh(aspect: number, seed: number, route: readonly number[]) {
  const random = seeded(seed);
  const range = ([from, to]: readonly [number, number]) => from + (to - from) * random();
  // 縦長の画面では、横にはみ出しすぎない大きさにする。
  const fit = Math.min(1, 0.45 + 0.4 * aspect);
  let nth = Math.floor(random() * 40);
  const spread = GROUPS.flatMap(({ count, radius, away, depth }, group) => Array.from({ length: count }, (_, i) => {
    const angle = nth++ * GOLDEN + random() * 0.5;
    const far = away[0] + (away[1] - away[0]) * Math.sqrt((i + random()) / count);
    const z = range(depth);
    // 狙った画面の位置と大きさに、奥行きの分を掛けて戻す。
    const reach = DEEP + z;
    return {
      place: [Math.cos(angle) * far * Math.max(0.62, aspect) * reach, Math.sin(angle) * far * reach, z],
      size: range(radius) * fit * reach, habit: random(), group, born: 0,
      world: group === 1 && random() < 0.03 ? HOME : nth % WORLDS,
    };
  })).sort((a, b) => b.place[2] - a.place[2]);
  // 割れたのは、いままでいた宇宙なので、その景色を映したまま飛ぶ。
  const flung = PASSES.flatMap((born, i) => Array.from({ length: FLUNG }, () => {
    const angle = random() * Math.PI * 2;
    const far = 0.35 + random() * 1.5;
    return { place: [Math.cos(angle) * far * Math.max(0.6, aspect * 0.8), Math.sin(angle) * far, 0], size: range([0.05, 0.3]) * fit, habit: random(), group: 1, born, world: i ? route[i - 1] : nth++ % WORLDS };
  }));
  const panes = [...spread, ...flung];

  const data: number[] = [];
  for (const { place, size, habit, world, group, born } of panes) {
    const { rim, hub } = pane(random);
    const thick = group === 0 ? 0.03 : 0.06;
    const last = [...place, size, habit, world, born];
    const sides = rim.map((a, i) => [a, rim[(i + 1) % rim.length]] as const);
    // 厚みを先に、面をあとに描く。
    for (const [a, b] of sides) {
      const along = Math.max(1e-6, length(a, b));
      const facing = [(b[1] - a[1]) / along, (a[0] - b[0]) / along, 0];
      const bit = [(a[0] + b[0] + hub[0]) / 3, (a[1] + b[1] + hub[1]) / 3];
      for (const [[x, y], z] of [[a, 0], [b, 0], [b, thick], [a, 0], [b, thick], [a, thick]] as const) data.push(x, y, z, -1, z / thick, (x + y) * 2, ...facing, ...bit, ...last);
    }
    for (const [a, b] of sides) {
      const bit = [(a[0] + b[0] + hub[0]) / 3, (a[1] + b[1] + hub[1]) / 3];
      const put = (p: Point) => data.push(p[0], p[1], 0, off(p, a, b), off(p, hub, a), off(p, hub, b), 0, 0, -1, ...bit, ...last);
      put(hub); put(a); put(b);
    }
  }
  return new Float32Array(data);
}

function dustMesh(aspect: number, seed: number) {
  const random = seeded(seed);
  const data: number[] = [];
  for (let i = 0; i < DUST; i++) {
    const angle = random() * Math.PI * 2;
    const z = -2 + random() * 8;
    const far = Math.sqrt(random()) * 0.95 * (DEEP + z);
    const same = [Math.cos(angle) * far * Math.max(0.7, aspect), Math.sin(angle) * far, z];
    const habit = random();
    for (const corner of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) data.push(...same, ...corner, habit);
  }
  return new Float32Array(data);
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
 * 黒い穴がつぶれたあとの大爆発。光の中から宇宙が広がり、別々の世界が見えるガラスの窓が、奥行きのある空間を、手前へ飛びぬけていく。
 * 画面は、別の宇宙へ次々に突き破られ（bang-shader.ts）、最後に突き破った先が、里版になる。
 */
export async function createUniverse(gl: WebGL2RenderingContext, aspect: number, middle: Point, art: { worlds: HTMLImageElement; sky: TexImageSource }) {
  // 組み立てに何秒もかかるので、待たずに始める。使うのは、ずっとあと。
  const programs = { sky: link(gl, SCREEN_VERTEX, BANG_FRAGMENT), windows: link(gl, WINDOW_VERTEX, WINDOW_FRAGMENT), dust: link(gl, DUST_VERTEX, DUST_FRAGMENT) };
  const sky = picture(gl, art.sky);
  const worlds = await stack(gl, art.worlds);
  // 世界の並びは、見るたびに違う。
  const seed = Math.floor(Math.random() * 1000);
  // 続けて通る 3 つは、別々の世界にする。
  const route = [0, 1, 2].map(i => (seed + i * 3) % WORLDS);
  let laid: { windows: ReturnType<typeof lay>; dust: ReturnType<typeof lay> } | undefined;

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
      laid = { windows: lay(gl, programs.windows, WINDOW_LAYOUT, windowMesh(aspect, seed, route)), dust: lay(gl, programs.dust, DUST_LAYOUT, dustMesh(aspect, seed)) };
      return true;
    },
    draw(now: number, tall: number, plain: WebGLVertexArrayObject, page: WebGLTexture) {
      if (!laid) return;
      const age = now - BANG;
      const opened = Math.min(1, Math.max(0, (now - REVEAL) / (END - REVEAL)));
      const same = { aspect, time: now, age, opened, deep: DEEP, unit: 1 / tall };
      const start = (program: Program) => {
        const at = program.use();
        gl.uniform2f(at('middle'), ...middle);
        numbers(at, same);
        return at;
      };
      const at = start(programs.sky);
      numbers(at, { flip: 0 });
      gl.uniform4fv(at('gates'), PASSES);
      gl.uniform4f(at('route'), route[0], route[1], route[2], 0);
      hold(at, 'sky', 0, gl.TEXTURE_2D, sky);
      hold(at, 'worlds', 1, gl.TEXTURE_2D_ARRAY, worlds);
      gl.bindVertexArray(plain);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (age <= 0) return;

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      start(programs.dust);
      gl.bindVertexArray(laid.dust.vao);
      gl.drawArrays(gl.TRIANGLES, 0, laid.dust.count);

      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const pane = start(programs.windows);
      hold(pane, 'page', 0, gl.TEXTURE_2D, page);
      hold(pane, 'worlds', 1, gl.TEXTURE_2D_ARRAY, worlds);
      gl.bindVertexArray(laid.windows.vao);
      gl.drawArrays(gl.TRIANGLES, 0, laid.windows.count);
      gl.disable(gl.BLEND);
    },
  };
}
