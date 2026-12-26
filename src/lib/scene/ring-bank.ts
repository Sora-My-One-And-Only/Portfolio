import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import type { Framing } from './plates';
import { onBank } from './ring-ground';
import { jarFree, mumble, wobble } from './ring-jar';
import { hareCame, hareMoved } from './ring-wall';
import type { Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * お礼の場面の、手前の岸。はじめは、草が 2 つ分へこんでいるだけで、だれもいない。
 * まぼろしの壁の奥で会った兔と、丘で助けた壺が、ここに並んで座り、大樹を見上げている
 */

/** 座る所（岸の足もとからの m） */
const HARE = [-0.52, 0] as const, JAR = [0.62, 0] as const;
/** 岸は、大樹の光を背に受けて暗い */
const SHADE = [0.62, 0.60, 0.56] as const, LIT = [0.86, 0.84, 0.78] as const;

const pat = poked('seat-hare', 'jar-hum'), knock = poked('seat-jar', 'jar-hum');
let hareAt = -1e6;
let jarAt = -1e6;
const spots: Record<string, readonly [number, number]> = {};
export const bankPins = () => spots;

export function bankCast(framing: Framing, now: Moment): Sprite[] {
  const time = performance.now() / 1000, base = onBank(framing, now.aspect, 0, 0);
  const made: Sprite[] = [{ cell: 'bank', at: base.at, size: base.size, tint: SHADE, bend: calm ? 0 : 0.006 * Math.sin(now.clock * 1.1) }];
  if (pat()) hareAt = time;
  if (knock()) { jarAt = time; mumble(time, 0.5); }
  const sit = (cell: string, [x, y]: readonly [number, number], tall: number, big: number, since: number, late: number, name: string) => {
    const { at, size } = onBank(framing, now.aspect, x, y), over = isPointed(name) && !calm, up = calm ? 0 : Math.max(0, wobble(since, 9, 3)) * 0.16;
    // となりがはねると、少し遅れて、つられる
    const turn = 0.05 * wobble(since, 22, 3.4) + 0.030 * wobble(late - 0.22, 12, 3) + (over ? 0.010 * Math.sin(time * 8) : 0), breath = calm ? 0 : 0.008 * Math.sin(now.clock * 1.6 + x * 3);
    made.push(
      { cell: 'shade', at: [at[0], at[1] + 0.02 * size], size: size * big, squash: [1, 0.7], alpha: 0.7 / (1 + up * 2) },
      { cell, at: [at[0], at[1] + up * size], size, squash: [1 - breath, 1 + breath], turn, bend: calm ? 0 : 0.012 * Math.sin(now.clock * 1.3 + x), tint: LIT },
    );
    spots[name] = [at[0], 1 - at[1] - size * tall / 2];
    if (over || since < 1.6 || late < 1.6) keepDrawing();
  };
  if (hareCame()) {
    hareMoved();
    tell('hare', 'came');
    sit('back', HARE, 1.25, 0.9, time - hareAt, time - jarAt, 'seat-hare');
  }
  if (jarFree()) sit('jar-seat', JAR, 1.6, 1.5, time - jarAt, time - hareAt, 'seat-jar');
  return made;
}
