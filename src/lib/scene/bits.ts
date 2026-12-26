import type { Sprite } from './sprites';

/** 景色を描いている画布の大きさ（px） */
export interface Screen { wide: number; high: number }
export function screenNow(): Screen {
  const canvas = document.querySelector('.world-scene');
  return { wide: canvas?.clientWidth || innerWidth, high: canvas?.clientHeight || innerHeight };
}

/** 飛び散る小さな物（刺・花びら・綿毛）。場所は、ページの中の px で持つので、スクロールすると、文章と一緒に流れる */
interface Bit {
  cell: string;
  x: number; y: number;
  /** 速さ（m／秒。上向きが正） */
  vx: number; vy: number;
  turn: number; spin: number;
  /** 1 m が、何 px に見えるか */
  size: number;
  /** はじめの大きさから、消えるまでに、何倍になるか。thick は、横幅だけの倍率 */
  grow: number; thick: number;
  born: number; life: number;
  /** 落ちる強さと、空気の重さ */
  fall: number; drag: number;
  /** ひらひらと左右へ振れる幅（m／秒）と、速さ */
  sway: number; beat: number;
  flip: number;
  alpha: number;
  tint?: readonly [number, number, number];
}
export type Fresh = Partial<Bit> & Pick<Bit, 'cell' | 'x' | 'y' | 'size'>;

export const between = (from: number, to: number) => from + Math.random() * (to - from);
export const oneOf = <T>(all: readonly T[]) => all[Math.floor(Math.random() * all.length)];

export function scatter() {
  let bits: Bit[] = [];
  return {
    /** x と y は、画面の px（左上から）。wait は、出てくるまでの秒数 */
    add({ wait = 0, ...bit }: Fresh & { wait?: number }, now: number) {
      bits.push({ vx: 0, vy: 0, turn: between(0, 6.28), spin: 0, grow: 1, thick: 1, life: 1, fall: 0, drag: 0, sway: 0, beat: 1, flip: 0, alpha: 1, ...bit, y: bit.y + scrollY, born: now + wait });
    },
    busy: () => bits.length > 0,
    step(now: number, step: number, { wide, high }: Screen): Sprite[] {
      bits = bits.filter(bit => now - bit.born < bit.life);
      return bits.filter(bit => now >= bit.born).map(bit => {
        const age = now - bit.born, k = age / bit.life, slow = Math.exp(-bit.drag * step), swing = Math.sin(age * bit.beat + bit.turn);
        bit.vx *= slow;
        bit.vy = bit.vy * slow - bit.fall * step;
        bit.x += (bit.vx + swing * bit.sway) * step * bit.size;
        bit.y -= (bit.vy + Math.abs(swing) * bit.sway * 0.35) * step * bit.size;
        return {
          cell: bit.cell, at: [bit.x / wide, 1 - (bit.y - scrollY) / high], size: bit.size * (1 + (bit.grow - 1) * k) / high,
          turn: bit.turn + bit.spin * age + swing * bit.sway * 0.4, squash: [bit.thick * (bit.flip ? 0.35 + 0.65 * Math.abs(Math.cos(age * bit.flip + bit.turn)) : 1), 1],
          alpha: bit.alpha * Math.min(1, age / 0.05) * Math.min(1, (1 - k) / 0.35), tint: bit.tint,
        };
      });
    },
  };
}
export type Bits = ReturnType<typeof scatter>;
