import type { Moment } from '../scene/runner';
import type { Sprite } from '../scene/sprites';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { aboard, everyone } from './crabs';
import { on, type Place } from './sights';

/**
 * 船のそばを飛んでいる、赤い子。毛の生えた、耳の長い、どう見ても翼の付いたうさぎが、押されるたびに、自分は竜だと言いはる。
 * 言葉は content/world-words/sky.ts、出すのは worlds/sky/SkyEggs.tsx の SkyDrake。表紙では船尾のそば、お礼の章では、帰っていく船の横にいる
 */
export type DrakeRoom = 'cover' | 'ending';
/** 言うことの名前。表紙では順に、火をふくと言ったあとは、ほんとうにふこうとする。お礼の章では、船に蟹がいれば、まずそのことを言う */
export type DrakeLine = 'who' | 'fur' | 'proof' | 'ears' | 'threat' | 'cough' | 'crabs' | 'all' | 'dusk' | 'name' | 'apple';
const COVER: readonly DrakeLine[] = ['who', 'fur', 'proof', 'ears', 'threat', 'cough'];
const ENDING: readonly DrakeLine[] = ['dusk', 'name', 'apple'];

interface Perch {
  /** 居場所（船の絵の左上からの、幅・高さに対する割合）。縦に長い窓では、別の所にいる */
  wide: readonly [number, number];
  tall: readonly [number, number];
  /** 1 m が、船の絵の幅の何倍か。小さな窓での、いちばん小さい大きさ（1 m の px） */
  metre: number;
  least: number;
}
const PERCHES: Record<DrakeRoom, Perch> = {
  cover: { wide: [0.07, 0.14], tall: [0.95, 0.20], metre: 0.072, least: 46 },
  ending: { wide: [1.25, 0.15], tall: [1.24, 0.72], metre: 0.17, least: 42 },
};
/** 言い終わってから、ふくれている間（秒） */
const SULK = 4.2;

interface Mind { poked: () => number; line: DrakeLine; since: number; over: number; pointed: boolean; turns: number; beat: number; drawn: number }
const mind = (room: DrakeRoom): Mind => ({ poked: poked(`drake-${room}`, 'huff', 'flap', ...(room === 'cover' ? ['cough'] : [])), line: 'who', since: -1e6, over: -1e6, pointed: false, turns: 0, beat: 0, drawn: 0 });
const minds: Record<DrakeRoom, Mind> = { cover: mind('cover'), ending: mind('ending') };
export const drakeSpots: Record<string, readonly [number, number]> = {};

function next(room: DrakeRoom, one: Mind): DrakeLine {
  if (room === 'cover') return COVER[one.turns++ % COVER.length];
  const lines: readonly DrakeLine[] = aboard().length ? [everyone() ? 'all' : 'crabs', ...ENDING] : ENDING;
  return lines[one.turns++ % lines.length];
}

/** 話している間の顔。口を開けたり閉じたり、不ぞろいに動かす */
function faceOf(line: DrakeLine, t: number, time: number) {
  if (t > SULK) return !calm && time % 3.9 < 0.13 ? 'drake-blink' : 'drake-idle';
  if (calm) return 'drake-huff';
  if (line === 'cough') return t < 0.45 ? 'drake-huff' : t < 0.8 ? 'drake-shout' : t < 1.9 ? 'drake-blink' : 'drake-huff';
  const talking = t < 1.9 && Math.sin(t * 23) + Math.sin(t * 37) > -0.3;
  if (line === 'dusk' || line === 'name' || line === 'apple') return line === 'apple' && t > 1.3 ? (talking ? 'drake-shout' : 'drake-huff') : talking ? 'drake-idle' : 'drake-blink';
  return talking ? 'drake-shout' : 'drake-huff';
}

export function drakeCast(room: DrakeRoom, place: Place, now: Moment): Sprite[] {
  const time = performance.now() / 1000, one = minds[room], perch = PERCHES[room], { aspect } = now;
  const size = Math.max(perch.metre * place.w, perch.least / innerHeight), over = isPointed(`drake-${room}`);
  if (one.poked()) {
    one.line = next(room, one);
    one.since = time;
    tell(`drake-${room}`, `${one.turns} ${one.line}`);
    const cough = one.line === 'cough', pan = room === 'cover' ? -0.1 : 0.2;
    soundFX.playEgg(cough ? 'flap' : 'huff', { pan });
    if (cough) soundFX.playEgg('cough', { wait: 0.45, pan });
  }
  if (over && !one.pointed) { one.over = time; soundFX.playEgg('flap', { level: 0.7 }); }
  one.pointed = over;
  const t = time - one.since, angry = t < 0.5;
  // 羽ばたき。指されたときと、怒ったときは、せわしなくなる
  const step = Math.min(0.1, time - one.drawn);
  one.drawn = time;
  one.beat += calm ? 0 : step * (time - one.over < 0.8 || t < 1.2 ? 21 : 10.5);
  if (over || t < SULK + 0.5) keepDrawing();

  const drift = calm ? [0, 0] : [0.20 * Math.sin(time * 0.83), 0.13 * Math.sin(time * 1.31 + 0.8) - 0.05 * Math.cos(one.beat)];
  const [across, py] = on(place, aspect < 1 ? perch.tall : perch.wide, aspect);
  // 細い窓でも、翼が画面の外へ切れないように
  const px = Math.min(across, 1 - 1.08 * size / aspect);
  const jump = calm ? 0 : 0.22 * Math.max(0, Math.sin(Math.min(1, t / 0.32) * Math.PI));
  const shake = calm ? 0 : one.line === 'cough' && t > 0.8 && t < 1.7 ? 0.035 * Math.sin(t * 52) : angry ? 0.02 * Math.sin(t * 60) : 0;
  const at: [number, number] = [px + (drift[0] + shake) * size / aspect, py + (drift[1] + jump) * size];
  // 指した人のほうへ、少し体を乗り出す
  const big = size * (over ? 1.06 : 1), turn = calm ? 0 : 0.05 * Math.sin(time * 0.83 + 1.2);
  const flap = calm ? 0.1 : 0.12 + 0.52 * Math.sin(one.beat), press = 1 - 0.16 * Math.max(0, -Math.sin(one.beat));
  const swell = one.line === 'cough' && t < 0.45 && !calm ? 1 + 0.16 * Math.sin(t / 0.45 * Math.PI / 2) : 1;
  const wing = (side: 1 | -1): Sprite => ({
    cell: 'wing', at: [at[0] + (side * 0.10 * Math.cos(turn) - 0.44 * Math.sin(turn)) * big / aspect, at[1] + 0.44 * big], size: big * 0.92,
    squash: [side * (1 - 0.08 * Math.abs(Math.cos(one.beat))), press], turn: turn + side * flap,
  });
  drakeSpots[`drake-${room}`] = [at[0], 1 - at[1] - 0.58 * size];
  // 吹き出しは、揺れる体を追わせない（読みにくいため）
  drakeSpots[`say-${room}`] = [px, 1 - py - 0.62 * size];
  const made: Sprite[] = [wing(1), wing(-1), { cell: faceOf(one.line, t, time), at, size: big, turn, squash: [swell, 1 / Math.sqrt(swell) + (calm ? 0 : 0.012 * Math.cos(one.beat))] }];
  // 火のつもりが、小さな炎がぽっと出て、煙になる
  const f = t - 0.48, mouth = (across: number, up: number): [number, number] => [at[0] - across * big / aspect, at[1] + up * big];
  if (one.line === 'cough' && f > 0 && f < 1.9) {
    if (f < 0.34) made.push({ cell: 'flame', at: mouth(0.13, 0.52), size: big * (0.55 + 1.1 * Math.sin(f / 0.34 * Math.PI)), turn: 0.10 * Math.sin(f * 60) });
    else made.push({ cell: 'puff', at: mouth(0.34 + 0.16 * f, 0.44 + 0.34 * (f - 0.34)), size: big * (0.7 + 0.5 * f), alpha: Math.min(1, (1.9 - f) * 1.3), turn: f * 0.5 });
  }
  return made;
}
