import { seen } from './kratos-sight';
import type { Sprite } from './sprites';

/** 飛び散るもの（木くず・からすの羽・光の粒）。場所は、ページの中の px で持つので、スクロールすると、壁と一緒に流れる */
interface Bit {
  cell: string;
  x: number; y: number;
  /** 速さ（u／秒。下向きが正） */
  vx: number; vy: number;
  turn: number; spin: number;
  /** 1u の大きさの割合 */
  size: number;
  born: number; life: number;
  /** 落ちる強さと、空気の重さ */
  fall: number; drag: number;
  /** ひらひらと左右へ振れる幅（u／秒）と、速さ */
  sway: number; beat: number;
  flip: number;
  alpha: number;
}
export type Fresh = Partial<Bit> & Pick<Bit, 'cell' | 'x' | 'y'>;

export const between = (from: number, to: number) => from + Math.random() * (to - from);

export function flurry() {
  let bits: Bit[] = [];
  return {
    /** at は画面の px */
    add(bit: Fresh, now: number) {
      bits.push({ vx: 0, vy: 0, turn: between(0, 6.28), spin: 0, size: 1, life: 1, fall: 0, drag: 0, sway: 0, beat: 1, flip: 0, alpha: 1, ...bit, y: bit.y + scrollY, born: now });
    },
    busy: () => bits.length > 0,
    step(now: number, step: number): Sprite[] {
      bits = bits.filter(bit => now - bit.born < bit.life);
      return bits.map(bit => {
        const age = now - bit.born, slow = Math.exp(-bit.drag * step), swing = Math.sin(age * bit.beat + bit.turn);
        bit.vx *= slow;
        bit.vy = bit.vy * slow + bit.fall * step;
        bit.x += (bit.vx + swing * bit.sway) * step * seen.unit;
        bit.y += (bit.vy - Math.abs(swing) * bit.sway * 0.35) * step * seen.unit;
        const k = age / bit.life;
        return {
          cell: bit.cell, at: [bit.x / seen.wide, 1 - (bit.y - scrollY) / seen.high], size: bit.size * seen.unit / seen.high,
          // 羽は、振れるのに合わせて傾き、木くずは、くるくる回る
          turn: bit.turn + bit.spin * age + swing * bit.sway * 0.10, squash: [bit.flip ? 0.6 + 0.4 * Math.abs(Math.cos(age * bit.flip + bit.turn)) : 1, 1],
          alpha: bit.alpha * Math.min(1, age / 0.05) * Math.min(1, (1 - k) / 0.35),
        };
      });
    },
  };
}
export type Flurry = ReturnType<typeof flurry>;
