import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import { BURSTS, INKS, type Ink } from './well-art';
import { clearing, filled, GLOW, hash, ROWS, type Box, type Dots } from './well-dots';
import { drawHare } from './well-hare';

/**
 * 井戸の外の山に座って、花火を見ているうさぎ。青い明かりがなくても、花火の光には、姿が映る。
 * 押すと、自分の花火を上げる：うさぎの顔・足あと・卵の形に開く
 */

/** 上がる時間・開いている時間（秒）と、火の粉の間（ドット） */
const RISE = 0.8, OPEN = 3.4, GAP = 2.2;
/** 同時に上がる数 */
const MOST = 3;

interface Shell { from: readonly [number, number]; at: readonly [number, number]; shape: number; born: number }
const size = (shape: number) => [BURSTS[shape][0].length * GAP, BURSTS[shape].length * GAP] as const;

/** 山の高さ。noise は、シェーダーと同じむら */
export const hillOf = (noise: (x: number, y: number) => number) => (x: number) => 30 + Math.floor(9 * noise(x * 0.03, 2) + 7 * noise(x * 0.11, 5));

/** 文章に隠れず、いちばん山の端に近い所 */
export function hillSeat(wide: number, taken: readonly Box[], hill: (x: number) => number) {
  const free = clearing(taken, wide, [20, 24], [wide * 0.8, 52], (x, y) => { const top = hill(x + 10); return y > top - 1 ? null : (top - y) * 0.5; });
  if (!free) return null;
  // 山の端のすぐ下なら、端の上に座らせる
  const top = hill(free.x + 10);
  return { x: free.x + 2, y: top - free.y < 5 ? top : free.y };
}

export function hillAct(hill: (x: number) => number) {
  const pressed = poked('hill', 'rocket');
  let seat: { x: number; y: number } | null = null, measured = -1, scrolled = -1, shells: Shell[] = [], count = 0, glad = -1e6, blink = 4;

  return {
    middle: (): [number, number] | null => (seat ? [seat.x + 8, seat.y + 11] : null),
    /** 花火の照り返し */
    step(layer: Dots, wide: number, now: number): Ink {
      const fresh = pressed();
      if (scrollY !== scrolled || measured !== innerWidth * 1e5 + innerHeight) [scrolled, measured, seat] = [scrollY, innerWidth * 1e5 + innerHeight, hillSeat(wide, filled(wide), hill)];
      if (fresh && seat) {
        const shape = count++ % BURSTS.length, [w, h] = size(shape), flying: Box[] = shells.map(one => { const [a, b] = size(one.shape); return { x: one.at[0] - a / 2, y: one.at[1] - b / 2, w: a, h: b }; });
        const want = [seat.x + 8 - wide * 0.05, 136] as const, taken = filled(wide), above = (_: number, y: number) => (y < 58 ? null : 0);
        const free = clearing([...taken, ...flying], wide, [w, h], want, above) ?? clearing(flying, wide, [w, h], want, above);
        const at = free ? [free.x + w / 2, free.y + h / 2] as const : want;
        shells = [...shells, { from: [seat.x + 8, seat.y + 22] as const, at, shape, born: now }].slice(-MOST);
        glad = now;
        soundFX.playEgg('rocket', { pan: at[0] / wide * 1.2 - 0.6 });
      }
      shells = shells.filter(one => now - one.born < RISE + OPEN);
      let flare: [number, number, number] = [0, 0, 0];
      for (const one of shells) flare = flare.map((v, i) => v + burst(layer, one, now)[i]) as [number, number, number];
      if (shells.length || now - glad < 2) keepDrawing();

      if (seat) {
        if (now > blink + 0.14) blink = now + 2 + Math.random() * 3;
        const cheer = now - glad, hop = calm || cheer > 1.1 ? 0 : Math.round(4 * Math.abs(Math.sin(cheer * 8.6)) * (1 - cheer / 1.1)), over = isPointed('hill');
        drawHare(layer, seat.x, seat.y + hop, { look: cheer < 2.6 ? 'glad' : now > blink && !calm ? 'shut' : 'cross', lift: over ? 1 : 0 });
      }
      return flare;
    },
  };
}

/** 花火 1 つを描いて、照り返しの色を返す */
function burst(layer: Dots, { from, at, shape, born }: Shell, now: number): Ink {
  // 動きを減らす設定では、開ききった形を、そのまま見せる
  const age = calm ? Math.max(RISE + 0.9, now - born) : now - born;
  if (age < RISE) {
    const t = 1 - (1 - age / RISE) ** 2, x = from[0] + (at[0] - from[0]) * t, y = from[1] + (at[1] - from[1]) * t;
    for (let i = 0; i < 9; i++) layer.dot(x - (at[0] - from[0]) * 0.012 * i, y - i, INKS.a, GLOW, 1 - i / 9);
    return [0.12, 0.09, 0.04];
  }
  const s = (age - RISE) / OPEN, fade = 1 - s, grow = 1 - Math.exp(-5 * s), rows = BURSTS[shape], tick = Math.floor(now * 12), hot = Math.max(0, 0.7 - s * 3.5);
  rows.forEach((row, r) => [...row].forEach((letter, i) => {
    const ink = INKS[letter];
    if (!ink) return;
    const x = at[0] + (i - (row.length - 1) / 2) * GAP * grow, y = at[1] + ((rows.length - 1) / 2 - r) * GAP * grow - 16 * s * s;
    if (y < 0 || y > ROWS || (!calm && hash(Math.round(x) + tick * 7, Math.round(y)) > fade * 1.7)) return;
    layer.dot(x, y, ink.map(v => v + (255 - v) * hot) as [number, number, number], GLOW, Math.min(1, 0.35 + fade));
  }));
  return [0.55 * fade * fade, 0.6 * fade * fade, 0.8 * fade * fade];
}
