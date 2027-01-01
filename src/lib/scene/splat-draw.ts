import { link, SCREEN_VERTEX, type Uniforms } from '../finale/gl';
import type { field } from './splat-field';
import { packed, type Hare } from './splat-hare';
import { LIGHT, MOST, RELIEF } from './splat-shader';
import type { Word } from './splat-words';

export type Rgb = [number, number, number];
/** 壁の上の四角（px）：左・上・右・下 */
export type Box = [number, number, number, number];
/** 壁の貼り紙：場所（真ん中）・半分の大きさ・傾き・絵の番号・濃さ・墨より前に出すか */
export interface Decal { x: number; y: number; w: number; h: number; turn: number; art: number; seen?: number; front?: boolean }
/** 1 コマの材料。どれも、壁の上の px */
export interface Shown {
  unit: number; pair: [Rgb, Rgb]; next: [Rgb, Rgb] | null; tide: [number, number, number];
  hares: Hare[]; /** 波紋：場所・始まってからの秒数・強さ */ rings: [number, number, number, number][]; /** 粒：場所・半径・明るい墨か（1 か 0） */ beads: [number, number, number, number][];
  words: Word[]; decals: Decal[]; maps: { x: number; y: number; w: number; h: number; top: number }[];
}
type Field = ReturnType<typeof field>;

export const unite = (a: Box, b: Box): Box => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
/** 重なる四角や、近い四角をまとめて、描き直す回数を減らす */
export function gather(list: Box[]) {
  const out: Box[] = [];
  for (let one of list) {
    for (let i = 0; i < out.length;) { const o = out[i], both = unite(o, one), area = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]); if (area(both) <= (area(o) + area(one)) * 1.25) { one = both; out.splice(i, 1); i = 0; } else i++; }
    out.push(one);
  }
  return out;
}

/** 壁を描く。2 枚に分け、動いた所だけを描き直す。canvas の中の絵は、次のコマにも残る（preserveDrawingBuffer） */
export function drawer(gl: WebGL2RenderingContext, art: { paper: WebGLTexture; bend: WebGLTexture; sheet: WebGLTexture; stickers: WebGLTexture }) {
  const relief = link(gl, SCREEN_VERTEX, RELIEF), light = link(gl, SCREEN_VERTEX, LIGHT), form = gl.createTexture()!, coat = gl.createTexture()!, frame = gl.createFramebuffer()!, blank = gl.createTexture()!, none = gl.createVertexArray()!; let [wide, high] = [0, 0];
  gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const hang = (list: [string, WebGLTexture][], at: Uniforms) => list.forEach(([name, texture], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texture); gl.uniform1i(at(name), i); }), pack = (rows: number[][], most: number, wide_ = 4) => { const all = new Float32Array(most * wide_); rows.slice(0, most).forEach((row, i) => all.set(row, i * wide_)); return all; };
  const tries = [relief, light]; let tried: WebGLSync | null = null;
  return {
    ready: () => { const [a, b] = [relief.ready(), light.ready()]; return a && b; },
    /** はじめて描く前に、1 つずつ、1 画素だけ描いてみて、GPU が済ませるのを待つ。壁ぜんたいをいきなり描くと、GPU の側の仕上げの組み立てが重なって、開いた瞬間に 0.5 秒止まる。size のあとに呼ぶ */
    tried() {
      if (tried) { if (gl.getSyncParameter(tried, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(tried); tried = null; }
      const one = tries.shift(); if (!one) return true;
      gl.bindFramebuffer(gl.FRAMEBUFFER, one === relief ? frame : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, blank); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); gl.viewport(0, 0, wide, high); gl.bindVertexArray(none); one.use(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); tried = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return false;
    },
    size(w: number, h: number) {
      [wide, high] = [w, h];
      for (const [i, texture] of [form, coat].entries()) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0); }
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    },
    /** view：canvas に写っている、壁の範囲（左・上・幅・高さ）。boxes：描き直す所。wash：高さは前のまま、色だけは、ぜんぶ塗り直す */
    draw(ink: Field, view: [number, number, number, number], boxes: Box[], now: Shown, wash: boolean) {
      const k = wide / view[2], { unit } = now, cut = (box: Box, more: number): Box | null => { const b: Box = [Math.max(0, Math.floor((box[0] - more - view[0]) * k)), Math.max(0, Math.floor((box[1] - more - view[1]) * k)), Math.min(wide, Math.ceil((box[2] + more - view[0]) * k)), Math.min(high, Math.ceil((box[3] + more - view[1]) * k))]; return b[2] > b[0] && b[3] > b[1] ? b : null; };
      const lod = (px: number) => Math.min(ink.levels() - 1, Math.max(1, Math.round(Math.log2(px * unit * ink.scale)))); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); gl.bindVertexArray(none); gl.viewport(0, 0, wide, high);
      const areas = boxes.map(box => [cut(box, 3), cut(box, 34 * unit)] as const);
      if (areas.length) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame); const at = relief.use(), [w0, w1] = now.words, spot = (word: Word | undefined) => (word ? [word.x, word.y, word.w, Math.floor(word.h) + Math.min(0.999, word.up / 1.25)] : [0, 0, 0, 0]) as [number, number, number, number];
        hang([['ink', ink.texture], ['word0', w0?.texture ?? blank], ['word1', w1?.texture ?? blank]], at); gl.uniform1f(at('flip'), 0); gl.uniform4f(at('view'), ...view); gl.uniform2f(at('wall'), ink.wide, ink.high); gl.uniform2f(at('grid'), Math.ceil(ink.wide * ink.scale), Math.ceil(ink.high * ink.scale)); gl.uniform1f(at('unit'), unit); gl.uniform3f(at('lods'), lod(8), lod(20), lod(48)); gl.uniform4f(at('spot0'), ...spot(w0)); gl.uniform4f(at('spot1'), ...spot(w1)); gl.uniform3f(at('deep'), ...(now.next ?? now.pair)[1]); gl.uniform3f(at('light'), ...(now.next ?? now.pair)[0]);
        gl.uniform4fv(at('hares'), pack(now.hares.map(packed), MOST.hares, 28)); gl.uniform1i(at('many'), Math.min(MOST.hares, now.hares.length)); gl.uniform4fv(at('rings'), pack(now.rings, MOST.rings)); gl.uniform1i(at('ringing'), Math.min(MOST.rings, now.rings.length)); gl.uniform4fv(at('beads'), pack(now.beads, MOST.beads)); gl.uniform1i(at('falling'), Math.min(MOST.beads, now.beads.length));
        for (const [a] of areas) if (a) { gl.scissor(a[0], a[1], a[2] - a[0], a[3] - a[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); const at = light.use(); hang([['form', form], ['coat', coat], ['ink', ink.texture], ['paper', art.paper], ['bend', art.bend], ['sheet', art.sheet], ['stickers', art.stickers]], at);
      gl.uniform1f(at('flip'), 1); gl.uniform4f(at('view'), ...view); gl.uniform2f(at('wall'), ink.wide, ink.high); gl.uniform2f(at('size'), wide, high); gl.uniform1f(at('unit'), unit); gl.uniform2f(at('span'), 640 * unit, 640 * unit); gl.uniform4f(at('tide'), now.tide[0], now.tide[1], now.next ? now.tide[2] : 0, 0);
      const [first, then] = [now.pair, now.next ?? now.pair]; gl.uniform3f(at('light'), ...first[0]); gl.uniform3f(at('deep'), ...first[1]); gl.uniform3f(at('light2'), ...then[0]); gl.uniform3f(at('deep2'), ...then[1]);
      gl.uniform4fv(at('decals'), pack(now.decals.map(d => [d.x, d.y, d.w, d.h, d.turn, d.art, d.seen ?? 1, d.front ? 1 : 0]), MOST.decals, 8)); gl.uniform1i(at('stuck'), Math.min(MOST.decals, now.decals.length)); gl.uniform4fv(at('maps'), pack(now.maps.map(m => [m.x, m.y, m.w, m.h]), MOST.maps)); gl.uniform1fv(at('tops'), pack(now.maps.map(m => [m.top]), MOST.maps, 1)); gl.uniform1i(at('mapped'), Math.min(MOST.maps, now.maps.length)); gl.uniform1f(at('mapLod'), now.maps[0] ? Math.max(0, Math.log2(ink.wide * ink.scale / now.maps[0].w / k) - 0.4) : 0);
      for (const a of wash ? [[0, 0, wide, high]] : areas.map(one => one[1])) if (a) { gl.scissor(a[0], high - a[3], a[2] - a[0], a[3] - a[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.SCISSOR_TEST);
    },
    drop() { for (const texture of [form, coat, blank]) gl.deleteTexture(texture); gl.deleteFramebuffer(frame); gl.deleteVertexArray(none); gl.deleteProgram(relief.id); gl.deleteProgram(light.id); },
  };
}
/** くり返し貼る絵・そのまま貼る絵。mip も作る */
export function art(gl: WebGL2RenderingContext, source: TexImageSource, repeat: boolean, keyed = false) {
  const texture = gl.createTexture()!, wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, keyed); gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  return texture;
}
