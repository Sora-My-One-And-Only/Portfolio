import coatUrl from '../../assets/textures/kratos/things-coat.avif';
import formUrl from '../../assets/textures/kratos/things-form.avif';
import SHEET from '../../assets/textures/kratos/things.json';
import type { Uniforms } from '../finale/gl';
import { keepDrawing } from '../stage/egg';
import { seen } from './kratos-sight';

/**
 * 板壁に置く、本物の物（鉄の斧・古い傷・大蛇の目）。Blender で、色と、面の向き・高さだけを撮ってあり（scripts/scenes/kratos_axe.py と kratos_eye.py）、
 * 明かりは、彫り物と同じたいまつを、その場で当てる。絵は 1 枚にまとめてある（scripts/pack-wall-things.mjs）
 */

/** 1 度に置ける数 */
export const MOST = 4;

/** 絵を読む。上下は返さず、色も変えない（面の向きが入っているため） */
export async function sheetOf(gl: WebGL2RenderingContext, url: string, repeat = false) {
  const blob = await (await fetch(url)).blob();
  const image = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  image.close();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}

type Cell = keyof typeof SHEET.cells;
export interface Thing {
  cell: Cell;
  /** 基準の点の場所（px） */
  at: readonly [number, number];
  /** 物の 1u が、壁の何 u に見えるか */
  size: number;
  /** 傾き（ラジアン。右回り） */
  turn?: number;
  /** 回る速さで、ぶれて見える角度 */
  blur?: number;
  /** 壁から突き出た先ほど大きく動く、揺れ（u） */
  sway?: readonly [number, number];
  alpha?: number;
  /** 壁に刺さっているか。刺さった物は、壁と一緒に彫られて、影を落とす */
  set?: boolean;
  /** 刻んだ文字の光 */
  glow?: number;
  /** 壁からの離れ具合（0〜1）。影が、その分ずれる */
  lift?: number;
}

export interface Rack { form: WebGLTexture; coat: WebGLTexture }
/** 絵が届くまでの代わりを置いておき、景色が落ち着いてから、裏で読む */
export function rackOf(gl: WebGL2RenderingContext) {
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  const rack: Rack & { ready: boolean } = { form: blank, coat: blank, ready: false };
  let asked = false;
  return {
    rack,
    load() {
      if (asked) return;
      asked = true;
      void Promise.all([sheetOf(gl, formUrl), sheetOf(gl, coatUrl)]).then(([form, coat]) => { Object.assign(rack, { form, coat, ready: true }); keepDrawing(); }, error => { asked = false; console.warn('Wall things unavailable', error); });
    },
  };
}

/** 絵の中の場所（画素）。大蛇の目は、ここから直に使う */
export const cellOf = (name: Cell) => SHEET.cells[name];

const [spots, cells, holds, poses, rises] = [0, 0, 0, 0, 0].map(() => new Float32Array(MOST * 4));
/** 置く物を、シェーダーへ渡す。scale は、px に対する、描く絵の画素数 */
export function hang(gl: WebGL2RenderingContext, put: Uniforms, list: readonly Thing[], scale: number) {
  const shown = list.slice(0, MOST);
  shown.forEach(({ cell, at, size, turn = 0, blur = 0, sway = [0, 0], alpha = 1, set = false, glow = 1, lift = 0 }, i) => {
    const [x, y, w, h, ax, ay, unit, tall] = SHEET.cells[cell], f = size * seen.unit / unit;
    spots.set([at[0], at[1], f, Math.max(0, -Math.log2(f * scale))], i * 4);
    cells.set([x, y, w, h], i * 4);
    holds.set([ax, ay, Math.hypot(Math.max(ax, w - ax), Math.max(ay, h - ay)), alpha], i * 4);
    poses.set([turn, blur, sway[0] * unit, sway[1] * unit], i * 4);
    rises.set([tall * size, set ? 1 : 0, glow, lift], i * 4);
  });
  for (const [name, values] of Object.entries({ spots, cells, holds, poses, rises })) gl.uniform4fv(put(name), values);
  gl.uniform1i(put('things'), shown.length);
}

/** 置いた物を、画面の点 at（px）で見る関数。彫る絵と、光を当てる絵の、両方が使う */
export const THINGS = `
uniform sampler2D thingForm, thingCoat;
uniform int things;
uniform vec4 spots[${MOST}], cells[${MOST}], holds[${MOST}], poses[${MOST}], rises[${MOST}];
struct Thing { vec3 tone; vec2 n; float metal, h, a; };

/** 絵の中の場所（画素） */
vec2 within(int i, vec2 d, float turn) {
  float c = cos(turn), s = sin(turn);
  return vec2(d.x * c + d.y * s, d.y * c - d.x * s) + holds[i].xy;
}
/** ぼかした形。影に使う */
float veil(int i, vec2 at, float blur) {
  vec2 d = (at - spots[i].xy) / spots[i].z;
  if (length(d) > holds[i].z) return 0.0;
  vec2 p = within(i, d, poses[i].x), side = min(p, cells[i].zw - p);
  return textureLod(thingForm, (cells[i].xy + p) / vec2(textureSize(thingForm, 0)), blur).a * smoothstep(0.0, 16.0, min(side.x, side.y)) * holds[i].w;
}
/** 影を落とすときの高さ（u）。絵は、輪郭の外まで、なめらかに続けてある */
float stands(int i, vec2 at) {
  vec2 p = within(i, (at - spots[i].xy) / spots[i].z, poses[i].x);
  return textureLod(thingForm, (cells[i].xy + clamp(p, vec2(4.0), cells[i].zw - 4.0)) / vec2(textureSize(thingForm, 0)), 3.0).z * rises[i].x;
}
Thing grasp(int i, vec2 at) {
  Thing t = Thing(vec3(0.0), vec2(0.0), 0.0, 0.0, 0.0);
  vec2 d = (at - spots[i].xy) / spots[i].z, size = vec2(textureSize(thingForm, 0));
  if (length(d) > holds[i].z) return t;
  // 回っている間は、少しずつ前の向きを重ねて、ぶれさせる。軸から遠いほど間が空くので、その分だけ、ぼけた絵を使う
  int many = abs(poses[i].y) < 0.01 ? 1 : 9;
  float lod = max(spots[i].w, log2(max(1.0, length(d) * abs(poses[i].y) / float(many) * 1.3)));
  for (int k = 0; k < many; k++) {
    float turn = poses[i].x - poses[i].y * float(k) / 9.0, c = cos(turn), s = sin(turn);
    vec2 p = within(i, d, turn);
    // 突き出た先ほど、大きく揺れる
    if (poses[i].z != 0.0 || poses[i].w != 0.0) p -= poses[i].zw * textureLod(thingForm, (cells[i].xy + clamp(p, vec2(1.0), cells[i].zw - 1.0)) / size, 2.0).z;
    vec2 side = min(p, cells[i].zw - p);
    if (min(side.x, side.y) < 1.0) continue;
    vec2 q = (cells[i].xy + p) / size;
    vec4 f = textureLod(thingForm, q, lod), g = textureLod(thingCoat, q, lod);
    vec2 m = f.xy * 2.0 - 1.004;
    t.n += vec2(m.x * c + m.y * s, m.y * c - m.x * s) * f.a;
    t.tone += g.rgb * f.a;
    t.metal += g.a * f.a;
    t.h += f.z * f.a;
    t.a += f.a;
  }
  if (t.a > 0.0) { t.n /= t.a; t.tone /= t.a; t.metal /= t.a; t.h /= t.a; }
  t.h *= rises[i].x;
  t.a *= holds[i].w / float(many);
  return t;
}`;
