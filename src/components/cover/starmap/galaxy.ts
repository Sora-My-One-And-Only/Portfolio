import { CORNERS, link, SCREEN_VERTEX, target, type Program, type Target, type Uniforms } from '../../../lib/finale/gl';
import { BAKE, COMPOSE, FAR, GAS, GLOW_FRAGMENT, glowVertex, MANY, STARS_FRAGMENT, STARS_VERTEX } from './galaxy-shader';
import { createGlobes, type Orb, type Rope } from './globes';
import { FOCAL, type Basis } from './camera';
import type { Cluster, Vec3 } from './places';

/** 円盤の絵の細かさ */
const MAP = 768;
/** 銀河 1 つの星の数。小さく描く間は、少しで足りる */
const CROWD = 15_000;
/** ガスは、画面のこの割合の細かさで描いて広げる。もともとぼやけた光なので、違いは見えない */
const COARSE = 0.5;

/** 銀河の、いまの置き方。axes は横・上・手前の軸、spin は回った角度 */
export interface Placed { at: Vec3; size: number; axes: [Vec3, Vec3, Vec3]; spin: number; hues: Cluster['hues'] }
export interface Scene {
  basis: Basis;
  lift: number;
  /** 開き具合。0 のときは、さっきまで中にいた宇宙の絵が、そのまま画面いっぱいに見える */
  phase: number;
  /** はじめの 1 つは、いつも真ん中の銀河 */
  clusters: Placed[];
  time: number;
  /** 銀河の光・包む膜と遠くのほかの宇宙・全体の濃さ（下の宇宙へ戻るとき、透ける） */
  birth: number;
  others: number;
  veil: number;
  /** 引き始めたときの、目の向き。膜の絵の上下を合わせる */
  start: number;
  /** さっきまで中にいた銀河。膜は、その円盤の上に置く */
  from: number;
  orbs: Orb[];
  ropes: Rope[];
  /** 光のない所を透かして、遠くの星も描かない（入口のボタンの中の銀河） */
  clear?: boolean;
}

/** 外から見た銀河を描く。描けない端末では、エラーを投げる */
export function createGalaxy(canvas: HTMLCanvasElement, count: number, ropes: number) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw Error('webgl2');
  const programs = {
    bake: link(gl, SCREEN_VERTEX, BAKE), gas: link(gl, SCREEN_VERTEX, GAS), compose: link(gl, SCREEN_VERTEX, COMPOSE),
    stars: link(gl, STARS_VERTEX, STARS_FRAGMENT), glow: link(gl, glowVertex(count), GLOW_FRAGMENT),
  };
  const globes = createGlobes(gl, count, ropes);
  gl.bindVertexArray(gl.createVertexArray());
  let map: Target | null = null;
  const gas = target(gl, 8, 8);
  const sheet = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, sheet);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 6, 16, 255]));
  const numbers = { marks: new Float32Array(count * 4), tones: new Float32Array(count * 3), homes: new Int32Array(count) };
  const layout = { discs: new Float32Array(MANY * 4), frames: new Float32Array(MANY * 9), spins: new Float32Array(MANY), hues: new Float32Array(MANY * 12), order: new Int32Array(MANY) };

  const bind = (unit: number, texture: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };
  const screen = (frame: WebGLFramebuffer | null, width: number, height: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, width, height); };
  const aim = (at: Uniforms, { basis, lift }: Scene) => {
    for (const name of ['eye', 'right', 'up', 'ahead'] as const) gl.uniform3fv(at(name), basis[name]);
    gl.uniform1f(at('aspect'), canvas.width / canvas.height);
    gl.uniform1f(at('lift'), lift);
    gl.uniform4fv(at('discs'), layout.discs);
    gl.uniformMatrix3fv(at('frames'), false, layout.frames);
    gl.uniform1fv(at('spins'), layout.spins);
  };
  /** 銀河の置き方を、シェーダーへ渡す形にする。奥の銀河から重ねるので、順番も決める */
  const arrange = ({ clusters, basis: { eye } }: Scene) => {
    clusters.forEach(({ at, size, axes, spin, hues }, i) => {
      layout.discs.set([...at, size], i * 4);
      layout.frames.set(axes.flat(), i * 9);
      layout.spins[i] = spin;
      layout.hues.set(hues.flat(), i * 12);
    });
    const away = clusters.map(({ at }) => Math.hypot(...at.map((v, i) => v - eye[i])));
    layout.order.set(clusters.map((_, i) => i).sort((a, b) => away[b] - away[a]));
  };
  const look = (program: Program, scene: Scene) => {
    const at = program.use();
    gl.uniform1f(at('flip'), 0);
    aim(at, scene);
    return at;
  };
  /** 円盤の絵を、1 度だけ焼く */
  const bake = () => {
    map = target(gl, MAP, MAP);
    screen(map.frame, MAP, MAP);
    const at = programs.bake.use();
    gl.uniform1f(at('flip'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, map.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };

  return {
    /** 描く用意ができたか。シェーダーは裏で組み立てているので、済むまで待つ */
    ready() {
      if (map) return true;
      if (![...Object.values(programs), globes].map(one => one.ready()).every(Boolean)) return false;
      bake();
      return true;
    },
    /** いま見えている宇宙を写し取る。描いた直後の画布を渡すこと（lib/passage/sky.ts） */
    capture(source: TexImageSource) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      bind(0, sheet);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    },
    /** 球の中の景色と、標志の絵を読みこむ */
    furnish: globes.furnish,
    /** crowd は、星をどれだけ描くか（0〜1）、ratio は、画面の 1 px を何画素で描くか */
    draw(scene: Scene, crowd = 1, ratio = 1) {
      if (!map) return;
      const { width, height } = canvas;
      const many = scene.clusters.length;
      arrange(scene);
      // Give the transparent clouds a separate budget. The fine lines and
      // destination emblems still use the whole drawing buffer.
      const scale = COARSE * (scene.clear ? 1 : Math.max(0.52, crowd));
      gas.resize(Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale)));
      gl.disable(gl.BLEND);
      screen(gas.frame, gas.width, gas.height);
      let at = look(programs.gas, scene);
      bind(0, map.texture);
      gl.uniform1i(at('map'), 0);
      gl.uniform1f(at('birth'), scene.birth);
      gl.uniform1f(at('pixel'), 2 / (FOCAL * gas.height));
      gl.uniform1i(at('count'), many);
      gl.uniform1iv(at('order'), layout.order);
      gl.uniform3fv(at('hues'), layout.hues);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      screen(null, width, height);
      at = look(programs.compose, scene);
      bind(0, gas.texture);
      bind(1, sheet);
      bind(2, map.texture);
      gl.uniform1i(at('gas'), 0);
      gl.uniform1i(at('sheet'), 1);
      gl.uniform1i(at('map'), 2);
      gl.uniform1f(at('time'), scene.time);
      gl.uniform1f(at('others'), scene.others);
      gl.uniform1f(at('phase'), scene.phase);
      gl.uniform1f(at('wide'), width / height);
      gl.uniform1f(at('veil'), scene.veil);
      gl.uniform1f(at('clear'), scene.clear ? 1 : 0);
      gl.uniform1f(at('start'), scene.start);
      gl.uniform1f(at('pixel'), 2 / (FOCAL * height));
      gl.uniform1i(at('count'), many);
      const { at: home, size } = scene.clusters[scene.from];
      gl.uniform4f(at('film'), ...home, size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const shine = scene.birth * scene.veil;
      if (shine > 0.002) {
        at = look(programs.stars, scene);
        gl.uniform3fv(at('hues'), layout.hues);
        gl.uniform1f(at('scale'), Math.max(0.8, height / 1000));
        gl.uniform2f(at('pixels'), width, height);
        gl.uniform1f(at('birth'), scene.birth);
        gl.uniform1f(at('veil'), scene.veil);
        gl.uniform1f(at('clear'), scene.clear ? 1 : 0);
        gl.uniform1i(at('distant'), 1);
        if (!scene.clear) gl.drawArrays(gl.TRIANGLES, 0, FAR * CORNERS);
        gl.uniform1i(at('distant'), 0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, Math.round(CROWD * crowd) * CORNERS, many);
      }
      if (!scene.orbs.length) return;
      // At the start of the zoom, the halos can cover most of the viewport
      // even though the globes and threads are still wholly transparent.
      if (scene.orbs.some(orb => orb.seen > 0.002)) {
        scene.orbs.forEach(({ home, foot, tone, lit, seen }, i) => {
          numbers.homes[i] = home;
          numbers.marks.set([foot[0], foot[2], lit, seen], i * 4);
          numbers.tones.set(tone, i * 3);
        });
        at = look(programs.glow, scene);
        gl.uniform4fv(at('marks'), numbers.marks);
        gl.uniform3fv(at('tones'), numbers.tones);
        gl.uniform1iv(at('homes'), numbers.homes);
        gl.uniform1f(at('veil'), scene.veil);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, scene.orbs.length);
      } else if (!scene.ropes.some(rope => rope.grown > 0.002)) return;
      globes.draw(scene.orbs, scene.ropes, { look: at => aim(at, scene), width, height, ratio, time: scene.time, veil: shine });
    },
    dispose() { globes.close(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
export type Galaxy = ReturnType<typeof createGalaxy>;
