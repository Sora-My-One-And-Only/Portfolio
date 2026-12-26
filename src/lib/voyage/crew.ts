import type { Moment } from '../scene/runner';
import type { Sprite } from '../scene/sprites';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import { aboard, chuted, everyone } from './crabs';
import { on, type Place } from './sights';

/** お礼の章の船。島で見つかった蟹が、落下傘で乗りつけて、見張り台と帆桁に腰かけている。押すと手を振り、みんなそろっていると、紙吹雪の中で踊る */

/** 座る所（船の絵の左上からの、幅・高さに対する割合）。見つかった順に座る */
const SEATS = [[0.474, 0.373], [0.326, 0.443], [0.585, 0.409], [0.455, 0.125], [0.195, 0.400]] as const;
/** 1 m が、船の絵の幅の何倍か。小さな窓でも、だれが座っているか分かる大きさ（1 m の px）より小さくしない */
const METRE = 0.062, LEAST = 13;
/** 見つかってから、船に着くまで（秒）。島から飛んでいるうちは、まだ船にいない */
const FLIGHT = 8.5, LANDING = 2.2;
const PAPER = [[0.93, 0.36, 0.30], [0.30, 0.60, 0.92], [0.99, 0.82, 0.36], [1, 1, 1]] as const;

const hail = poked('crew', 'snip', 'all');
let waved = -1e6, party = false;
export const crewSpots: Record<string, readonly [number, number]> = {};

const some = (k: number, seed: number) => { const v = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };

function scraps(place: Place, size: number, t: number, aspect: number): Sprite[] {
  return Array.from({ length: 34 }, (_, k): Sprite => {
    const f = t - some(k, 1) * 1.6, fall = 0.9 + some(k, 2) * 0.7;
    const [x, y] = on(place, [some(k, 3) * 1.3 - 0.15, -0.25 - some(k, 4) * 0.3], aspect);
    return {
      cell: 'scrap', size: size * 1.2, tint: PAPER[k % PAPER.length], turn: some(k, 5) * 6 + f * (some(k, 6) - 0.5) * 6, squash: [1, Math.cos(f * (5 + some(k, 7) * 5))],
      at: [x + 0.5 * size / aspect * Math.sin(f * 2 + k), y - fall * f * 2 * size], alpha: Math.max(0, Math.min(1, f * 6, (3.6 - f) * 1.5)),
    };
  });
}

export function crewCast(place: Place, { aspect }: Moment): Sprite[] {
  const time = performance.now() / 1000, all = aboard(), ids = all.filter(([, since]) => calm || time - since > FLIGHT), size = Math.max(METRE * place.w, LEAST / innerHeight), over = isPointed('crew');
  const middle = on(place, [0.42, 0.34], aspect);
  crewSpots.crew = [middle[0], 1 - middle[1]];
  if (hail()) {
    waved = time;
    party = everyone();
    if (party) soundFX.playEgg('all');
    ids.slice(0, 3).forEach((_, k) => soundFX.playEgg('snip', { wait: k * 0.1 + (party ? 0.15 : 0), rate: 1 + k * 0.08, level: party ? 0.35 : 0.8, pan: k * 0.12 - 0.12 }));
  }
  const t = time - waved, long = party ? 3 : 1.25;
  if (over || t < long + 1.5) keepDrawing();
  const made = ids.map((_, k): Sprite => {
    const at = on(place, SEATS[k], aspect), f = t - k * 0.07, busy = f > 0 && f < long;
    // 踊りは、みんなで同じほうへ揺れる。手を振るときは、順にとび上がる
    const beat = f * Math.PI * 2 * 1.9, hop = !busy || calm ? 0 : party ? 0.30 * Math.abs(Math.sin(beat / 2)) : 0.42 * Math.max(0, Math.sin(f * 7.5)) * Math.exp(-f * 1.6);
    const lively = over && !calm ? Math.sin(time * 9 + k) : 0;
    return {
      cell: busy ? (Math.floor(f * 8) % 2 ? 'shut' : 'open') : 'rest', at: [at[0], at[1] + hop * size], size,
      turn: busy && party && !calm ? 0.20 * Math.sin(beat / 2) : 0.03 * lively, squash: [1, 1 + 0.03 * lively + (calm ? 0 : 0.012 * Math.sin(time * 1.7 + k * 2))],
    };
  });
  for (const [k, [, since]] of all.entries()) {
    const late = FLIGHT - (time - since);
    if (calm || late <= 0 || late > LANDING) continue;
    const at = on(place, SEATS[k], aspect);
    made.push(...chuted([at[0] + 0.3 * Math.sin(late * 2.4) * size / aspect, at[1] + late * 1.3 * size], size, Math.min(1, late * 5), 0.10 * Math.sin(late * 2.4), Math.min(1, (LANDING - late) * 2.5)));
  }
  return party && !calm && t < 6 ? [...made, ...scraps(place, size, t, aspect)] : made;
}
