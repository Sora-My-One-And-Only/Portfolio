import eggsUrl from '../../assets/textures/kratos/eggs.webp';
import SHEET from '../../assets/textures/kratos/eggs.json';
import type { Uniforms } from '../finale/gl';
import { keepDrawing } from '../stage/egg';
import { axeAct } from './kratos-axe';
import { eyeAct } from './kratos-eye';
import { flurry } from './kratos-flurry';
import { ravenAct } from './kratos-ravens';
import { hang, rackOf, type Thing } from './kratos-things';
import type { Moment, Painter } from './runner';
import { spriteSheet, whenIdle, type Sprite } from './sprites';

/** God of War の世界の彩蛋：父の斧（kratos-axe.ts）・緑のからす（kratos-ravens.ts）・板の節の奥の目（kratos-eye.ts）を、壁に組みこむ */
export function kratosEggs(gl: WebGL2RenderingContext) {
  const { rack, load } = rackOf(gl), sheet = spriteSheet(gl, eggsUrl, SHEET);
  const bits = flurry(), axe = axeAct(bits), ravens = ravenAct(axe, bits), eye = eyeAct();
  whenIdle(() => { load(); sheet.load(); });

  let last = 0;
  let sprites: Sprite[] = [];
  let things: Thing[] = [];
  let peer: ReturnType<typeof eye.step> = null;
  const frost = new Float32Array(12), ghosts = new Float32Array(8);

  return {
    rack,
    /** 壁を彫る前に、1 コマ進める */
    step(moment: Moment) {
      const now = performance.now() / 1000, delta = Math.min(0.1, last ? now - last : 0.016);
      last = now;
      if (!rack.ready || !sheet.ready()) return;
      const swung = axe.step(now, delta), flown = ravens.step(now, delta, moment);
      peer = eye.step(now, delta);
      things = swung.things;
      frost.set(swung.frost.flat());
      ghosts.fill(0);
      flown.ghosts.forEach((one, i) => ghosts.set(one, i * 4));
      sprites = [...flown.sprites, ...bits.step(now, delta)];
      // 動きを減らす設定でも、散った羽が消えきるまでは描き続ける
      if (bits.busy()) keepDrawing();
    },
    /** 彫る絵と、光を当てる絵の、両方へ渡す */
    hand(put: Uniforms, scale: number) {
      if (!put('things')) return;
      hang(gl, put, things, scale);
      gl.uniform4fv(put('rift'), peer?.rift ?? [0, 0, 0, 0]);
      gl.uniform4fv(put('gaze'), peer?.gaze ?? [0, 0, 1, 0]);
      gl.uniform1f(put('glare'), peer?.glare ?? 1);
      gl.uniform4fv(put('frost'), frost);
      gl.uniform4fv(put('ghosts'), ghosts);
    },
    painter: { ready: () => true, draw: (_, now) => sheet.draw(sprites, now) } satisfies Painter,
  };
}
