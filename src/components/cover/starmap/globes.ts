import { link, type Uniforms } from '../../../lib/finale/gl';
import { GLOBE } from './camera';
import { CLIP, DISCS, EYE } from './galaxy-shader';
import { BENDS, globeFragment, globeVertex, THREADS, threadVertex, THREAD_FRAGMENT } from './globe-shader';
import type { Vec3 } from './places';

/** 読みこんだ絵を、この大きさにそろえて持つ */
const SCENE = { width: 512, height: 384 }, EMBLEM = { width: 256, height: 256 };

export interface Orb {
  /** どの銀河の、円盤のどこの上に浮かぶか */
  home: number; foot: Vec3; tone: Vec3;
  /** 画面での中心（px）・半径（px）・目からの遠さ */
  x: number; y: number; radius: number; deep: number;
  /** 指されている強さ・ほかが指されて沈んでいる強さ */
  lit: number; dim: number;
  /** 球の濃さ・標志の濃さ */
  seen: number; mark: number;
  /** 中の景色が、左右へずれる分（-1〜1）と、遠くにかすむ強さ */
  turn: number; far: number;
}
/** 光の糸の綱。home は、どの銀河の中を伸びるか（負なら、銀河と銀河の間）、end は着く先（x・z・高さ） */
export interface Rope { home: number; end: Vec3; tone: Vec3; lit: number; /** 濃さ */ strength: number; /** どこまで伸びたか */ grown: number }
/** 球の中に見せる景色と、標志の絵の置き場所 */
export interface Picture { scene: string; emblem: string }

/** 絵を、裏で読みこんで、大きさをそろえる */
async function fetchPicture(url: string, { width, height }: typeof SCENE) {
  // Use the same blob decoder as the world fragments. The offline build
  // supplies local assets through fetch, keeping the pixels usable by WebGL.
  const response = await fetch(url);
  if (!response.ok) throw Error(`Globe texture ${response.status}`);
  return createImageBitmap(await response.blob(), { resizeWidth: width, resizeHeight: height, resizeQuality: 'high', premultiplyAlpha: 'premultiply' });
}

/** 行き先の球と、光の糸を描く */
export function createGlobes(gl: WebGL2RenderingContext, count: number, ropes: number) {
  const threads = link(gl, threadVertex(ropes, EYE, DISCS, CLIP), THREAD_FRAGMENT), globes = link(gl, globeVertex(count), globeFragment(GLOBE));
  const shelf = ({ width, height }: typeof SCENE) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(width, height))) + 1, gl.RGBA8, width, height, count);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, name, value);
    return texture;
  };
  const scenes = shelf(SCENE), emblems = shelf(EMBLEM);
  const furnished = Array.from({ length: count }, () => 0);
  const lines = { ends: new Float32Array(ropes * 4), states: new Float32Array(ropes * 2), tones: new Float32Array(ropes * 3), homes: new Int32Array(ropes) };
  const numbers = { tones: new Float32Array(count * 3), places: new Float32Array(count * 4), looks: new Float32Array(count * 4), extras: new Float32Array(count * 3) };
  let closed = false;

  return {
    ready: () => [threads.ready(), globes.ready()].every(Boolean),
    /** 絵を 1 枚ずつ読みこむ。読めなかった絵は、ないまま続ける */
    async furnish(pictures: Picture[]) {
      const put = async (shelfOf: WebGLTexture, url: string, size: typeof SCENE, layer: number) => {
        if (closed) return false;
        const picture = await fetchPicture(url, size).catch(() => null);
        if (!picture) return false;
        try {
          if (closed) return false;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, shelfOf);
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size.width, size.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, picture);
          return true;
        } finally { picture.close(); }
      };
      const settle = (shelfOf: WebGLTexture) => { if (closed) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, shelfOf); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); };
      for (const [i, { emblem }] of pictures.entries()) await put(emblems, emblem, EMBLEM, i);
      settle(emblems);
      const has: boolean[] = [];
      for (const [i, { scene }] of pictures.entries()) has[i] = await put(scenes, scene, SCENE, i);
      settle(scenes);
      has.forEach((one, i) => { furnished[i] = one ? 1 : 0; });
    },
    /** 糸 → 球の順に描く。糸は光だけなので、重ねる順を選ばない */
    draw(orbs: Orb[], cords: Rope[], { look, width, height, ratio, time, veil }: { look: (at: Uniforms) => void; width: number; height: number; ratio: number; time: number; veil: number }) {
      cords.forEach(({ home, end, tone, lit, strength, grown }, i) => {
        lines.ends.set([...end, grown], i * 4);
        lines.states.set([lit, strength], i * 2);
        lines.tones.set(tone, i * 3);
        lines.homes[i] = home;
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (cords.some(cord => cord.grown > 0.002) && veil > 0.002) {
        const at = threads.use();
        look(at);
        gl.uniform4fv(at('ends'), lines.ends);
        gl.uniform2fv(at('states'), lines.states);
        gl.uniform3fv(at('tones'), lines.tones);
        gl.uniform1iv(at('homes'), lines.homes);
        gl.uniform2f(at('pixels'), width / 2, height / 2);
        gl.uniform1f(at('thick'), Math.max(1.3, 1.5 * ratio));
        gl.uniform1f(at('time'), time);
        gl.uniform1f(at('veil'), veil);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, BENDS * 2, cords.length * THREADS);
      }
      const order = orbs.map((orb, i) => ({ orb, i })).filter(({ orb }) => orb.seen > 0.002).sort((a, b) => b.orb.deep - a.orb.deep);
      if (!order.length) return;
      order.forEach(({ orb, i }, slot) => {
        numbers.places.set([(orb.x * ratio / width) * 2 - 1, 1 - (orb.y * ratio / height) * 2, orb.radius * ratio, 0], slot * 4);
        numbers.looks.set([i, orb.seen * (1 - 0.35 * orb.dim), orb.mark, orb.lit], slot * 4);
        numbers.tones.set(orb.tone, slot * 3);
        numbers.extras.set([orb.turn * 0.15, orb.far, furnished[i]], slot * 3);
      });
      const at = globes.use();
      gl.uniform4fv(at('places'), numbers.places);
      gl.uniform4fv(at('looks'), numbers.looks);
      gl.uniform3fv(at('tones'), numbers.tones);
      gl.uniform3fv(at('extras'), numbers.extras);
      gl.uniform2f(at('pixels'), width / 2, height / 2);
      for (const [unit, texture, name] of [[3, scenes, 'scenes'], [4, emblems, 'emblems']] as const) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
        gl.uniform1i(at(name), unit);
      }
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, order.length);
    },
    close() { closed = true; },
  };
}
