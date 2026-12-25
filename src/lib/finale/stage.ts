import type { ChapterPicture } from './chapter-picture';
import { coreAt, createBlackHole } from './black-hole';
import { breakChapters, CHAPTER_VERTEX, layPieces, type Chapter } from './chapters';
import { link, picture, SCREEN_VERTEX, target, type Uniforms } from './gl';
import { createReel } from './reel';
import { FACE_FRAGMENT, FACE_VERTEX, HOLE_FRAGMENT, LAST_FRAGMENT } from './hole-shader';
import { BANG, BLACK, BREAK, CLOSING, COOLING, crackReach, easeIn, END, FLOOD, glitchAt, GONE, layHands, REVEAL, RUSH, RUSH_SECONDS, STARE, SUCK, type Hand } from './score';
import { middleOf, SHARD_STRIDE, shardMesh, shatter, type Point } from './shatter';
import { SHARD_FRAGMENT, SHARD_VERTEX } from './shard-shader';
import { createTar, DEEP } from './tar';
import { SCENE_FRAGMENT, SCENE_VERTEX } from './tar-shader';
import { createUniverse } from './universe';

/** 手形を重ねる絵の、長いほうの辺の画素数。4K でも、これより細かくしても違いが分からない */
const MAP_LONGEST = 2048;
/** 1 つ飛び出してくる手ごとの、画面の揺れ */
const SHAKE = 0.0035;

const between = (now: number, from: number, to: number) => Math.min(1, Math.max(0, (now - from) / (to - from)));

/** 名前を呼んだあとの幕切れの絵。描けない端末では、エラーを投げる */
export async function createStage(canvas: HTMLCanvasElement, art: { hands: TexImageSource; rabbit: TexImageSource; worlds: HTMLImageElement; sky: TexImageSource; shell: TexImageSource; marks: readonly HTMLImageElement[]; own: HTMLImageElement }) {
  const made = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!made) throw Error('webgl2');
  const gl: WebGL2RenderingContext = made;
  const aspect = window.innerWidth / window.innerHeight;
  const middle = middleOf(aspect);
  const hands: Hand[] = layHands(aspect);
  const fit = MAP_LONGEST / Math.max(aspect, 1);
  const map = target(gl, Math.round(Math.min(window.innerWidth * 1.5, fit * aspect)), Math.round(Math.min(window.innerHeight * 1.5, fit)));
  const tar = createTar(gl, map, picture(gl, art.hands, true), hands, aspect);
  const scene = target(gl, 2, 2);
  const frame = target(gl, 2, 2);
  const rabbitMap = picture(gl, art.rabbit);
  let pageMap = picture(gl, new ImageData(1, 1));
  let chapters: Chapter[] = [];

  const blackHole = createBlackHole(gl, aspect, middle);

  const programs = {
    scene: link(gl, SCENE_VERTEX, SCENE_FRAGMENT), hole: link(gl, SCREEN_VERTEX, HOLE_FRAGMENT),
    shards: link(gl, SHARD_VERTEX, SHARD_FRAGMENT), chapters: link(gl, CHAPTER_VERTEX, SHARD_FRAGMENT), face: link(gl, FACE_VERTEX, FACE_FRAGMENT), last: link(gl, SCREEN_VERTEX, LAST_FRAGMENT),
  };
  const universe = await createUniverse(gl, aspect, art);
  const reel = await createReel(gl, aspect, art.marks, art.own);
  while (![tar, ...Object.values(programs)].every(program => program.ready())) await new Promise(done => { window.setTimeout(done, 30); });
  const plain = gl.createVertexArray();
  const mesh = shardMesh(shatter(aspect), 3, true);
  const pieces = layPieces(gl, programs.shards, mesh);

  const bind = (at: Uniforms, textures: Record<string, WebGLTexture>) => Object.entries(textures).forEach(([name, texture], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(at(name), i);
  });
  const numbers = (at: Uniforms, values: Record<string, number>) => Object.entries(values).forEach(([name, value]) => gl.uniform1f(at(name), value));
  const onto = (frameBuffer: WebGLFramebuffer | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const shake = { x: 0, y: 0, power: 0 };
  /** 里版の表紙で、標志のうさぎがいる所。宇宙の真ん中は、そこへ少しずつ寄る */
  let home = middle;
  /** 里版の標志の画布の 1 辺（画面の高さを 1 とする）。測るまでは、StudioIdent の大きさの決め方から見当をつけておく */
  let box = Math.min(0.94 * aspect, 0.61, 548 / window.innerHeight);
  const heartAt = (now: number): Point => {
    const near = between(now, BANG + 1.6, REVEAL);
    return [middle[0] + (home[0] - middle[0]) * near, middle[1] + (home[1] - middle[1]) * near];
  };

  function drawFace(now: number) {
    const rush = easeIn((now - RUSH) / RUSH_SECONDS, 2.6);
    const biggest = Math.min(2.5, (1.55 * aspect) / 0.47);
    const lurk = 0.24 * Math.min(1, aspect * 1.3);
    // 飛び出したあとも、止まらずに、じわりと迫る。
    const size = (lurk + (biggest - lurk) * rush) * (1 + 0.1 * between(now, RUSH + RUSH_SECONDS, GONE));
    const at = programs.face.use();
    bind(at, { rabbit: rabbitMap });
    gl.uniform2f(at('middle'), middle[0] + Math.sin(now * 31) * 0.012 * rush, middle[1] + (1 - rush) * 0.02 * (1 - between(now, STARE, STARE + 0.7)));
    gl.uniform2f(at('size'), size, size * (1 + 0.1 * rush));
    numbers(at, {
      aspect, time: now, tilt: 0.16 * between(now, STARE + 0.55, STARE + 0.62) * (1 - rush) - 0.07 * rush, blur: 0.34 * rush * (1 - between(now, RUSH + RUSH_SECONDS - 0.04, RUSH + RUSH_SECONDS + 0.1)),
      near: Math.max(0.35 * between(now, STARE, STARE + 0.7), rush), gone: between(now, GONE - 0.06, GONE + 0.22), scream: rush,
    });
    gl.bindVertexArray(plain);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }

  function drawChapters(now: number) {
    const at = programs.chapters.use();
    gl.uniform2f(at('middle'), ...middle);
    for (const { map: page, pieces: own, count, aspect: shape, height } of chapters) {
      bind(at, { scene: page, page, rabbit: rabbitMap });
      // crack は、どのかけらも割れきっている、という印。
      numbers(at, { wide: aspect, tall: height / canvas.clientHeight, aspect: shape, time: now, unit: 1 / height, crack: 99, suck: now - SUCK, worlds: 0.22 * between(now, SUCK + 0.6, SUCK + 3.2) });
      gl.bindVertexArray(own);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    }
  }

  /** つぶれきってからは、これまでの絵は使わない。1 点の光と、爆発だけを描く */
  function drawBang(now: number) {
    const opened = between(now, REVEAL, END);
    onto(frame.frame);
    if (!universe.ready()) {
      gl.clearColor(0, 0, 0, 1 - opened);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    universe.draw(now, [canvas.width, canvas.height], heartAt(now), plain, pageMap, frame.frame);
    onto(frame.frame);
    reel.draw(now, heartAt(now), box, plain);
  }

  function finish(now: number, holes: { hole: WebGLTexture; trail: WebGLTexture }) {
    const sucked = now >= SUCK && now < BLACK;
    onto(null);
    const at = programs.last.use();
    bind(at, { frame: frame.texture, ...holes });
    gl.uniform2f(at('middle'), ...(now < BANG ? middle : heartAt(now)));
    gl.uniform2f(at('shake'), shake.x / aspect, shake.y);
    numbers(at, {
      flip: 1, aspect, time: now, core: sucked ? coreAt(now, aspect) : 0, suck: sucked ? now - SUCK : 0, closing: between(now, CLOSING, BLACK),
      glitch: glitchAt(now), punch: 0.02 * Math.min(1, shake.power / 4), rush: now < BANG ? 0 : (0.01 + 0.11 * Math.exp(-(now - BANG) * 2.4)) * (1 - between(now, COOLING, REVEAL)),
      grain: now < BANG ? 0.028 : 0.006,
      dim: now < BLACK ? 0.62 * between(now, FLOOD.from, FLOOD.to) : 0,
    });
    gl.bindVertexArray(plain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function shudder(now: number, passed: number) {
    shake.power *= Math.exp(-passed * (now > BANG ? 3.2 : 9));
    shake.x = Math.sin(now * 67) * SHAKE * shake.power;
    shake.y = Math.cos(now * 53) * SHAKE * shake.power;
  }

  return {
    hands, aspect,
    /** 割れ始める前に、いまのページを写した絵を渡す */
    setPage(page: TexImageSource) { pageMap = picture(gl, page); },
    /** 里版の標志のうさぎが、画面のどこにいるか（左上から、画面の幅と高さを 1 とする）と、その画布の 1 辺（画面の高さを 1 とする） */
    setHome(x: number, y: number, size: number) { [home, box] = [[x * aspect, y], size]; },
    setOwn: reel.setOwn,
    /** 表紙と一緒に吸い込まれる、ほかの章の絵を渡す */
    setChapters(pictures: readonly ChapterPicture[]) { chapters = breakChapters(gl, programs.chapters, pictures, window.innerHeight); },
    /** 1 コマ描く。新しく触れた手の番号を返す */
    draw(now: number, passed: number, scale: number) {
      const size = [Math.round(canvas.clientWidth * scale), Math.round(canvas.clientHeight * scale)];
      if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
      const stale = scene.resize(size[0], size[1]);
      frame.resize(size[0], size[1]);
      if (now >= BLACK) {
        if (now >= BANG && now - passed < BANG) shake.power = 7;
        if (now < BANG) shake.power = 0;
        shudder(now, passed);
        drawBang(now);
        finish(now, { hole: frame.texture, trail: frame.texture });
        return [];
      }
      const unit = 1 / canvas.clientHeight;
      const seconds = (from: number) => Math.max(0, now - from);
      const landed = now < SUCK ? tar.step(now) : [];
      const broken = now >= BREAK;

      gl.bindVertexArray(plain);
      // 吸い込まれ始めたら、焦油はもう動かない。
      if (now < SUCK + 0.1 || stale) {
        onto(scene.frame);
        const at = programs.scene.use();
        bind(at, { tar: map.texture, page: pageMap });
        gl.uniform3f(at('ink'), ...DEEP);
        numbers(at, { flip: 0, aspect, solid: Number(crackReach(now) > 0), flood: between(now, FLOOD.from, FLOOD.to) ** 1.4 });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      onto(frame.frame);
      const sucked = now >= SUCK && blackHole.ready();
      // 吸い込み始めたら、ここにはかけらだけを描き、穴は別の絵に描く。
      if (broken && !sucked) {
        const at = programs.hole.use();
        gl.uniform2f(at('middle'), ...middle);
        numbers(at, { flip: 0, aspect, time: now, glow: 0.35 * between(now, BREAK, STARE) + 0.75 * between(now, STARE, RUSH) - 0.75 * between(now, GONE, GONE + 0.6) });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      const facing = now >= STARE && now < GONE + 0.25;
      // 穴の奥にいる間は、割れた縁の向こう側に描く。
      if (facing && now < RUSH + RUSH_SECONDS * 0.45) drawFace(now);
      {
        const at = programs.shards.use();
        bind(at, { scene: scene.texture, page: pageMap, rabbit: rabbitMap });
        gl.uniform2f(at('middle'), ...middle);
        numbers(at, { aspect, time: now, unit, crack: crackReach(now), broke: seconds(BREAK), suck: seconds(SUCK), worlds: 0.72 * between(now, SUCK + 0.2, SUCK + 3.2) });
        gl.bindVertexArray(pieces);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.length / SHARD_STRIDE);
      }
      if (sucked) drawChapters(now);
      if (facing && now >= RUSH + RUSH_SECONDS * 0.45) drawFace(now);

      for (const index of landed) shake.power = Math.min(1.6, shake.power + (index < 14 ? 1 : 0.35));
      if (broken && now - passed < BREAK) shake.power = 5;
      if (now > RUSH && now < GONE) shake.power = 4;
      if (now > SUCK) shake.power = Math.max(shake.power, 0.5 + 0.9 * between(now, SUCK, CLOSING));
      shudder(now, passed);

      const holes = sucked ? blackHole.draw(now, passed, frame) : { hole: frame.texture, trail: frame.texture };
      finish(now, holes);
      return landed;
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
