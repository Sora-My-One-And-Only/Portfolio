import type { Moment } from '../scene/runner';
import type { Sprite } from '../scene/sprites';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { course } from './course';
import { on, type Place } from './sights';

/**
 * 島ごとに 1 匹ずつ隠れている、耳の長い蟹。見つかると、とび上がって、はさみを振りまわし、島の縁まで横に走って、兔の耳の付いた落下傘で逃げる。
 * 逃げた蟹は、お礼の章の船に集まっている（crew.ts）。空図の上の 1 匹だけは、画面の部品（worlds/sky/SkyDoodle.tsx）
 */
const IDS = ['mill', 'town', 'fields', 'map', 'ruin'] as const;
export type CrabId = typeof IDS[number];

interface Hideout {
  /** 隠れている所と、走っていく先の縁（島の絵の左上からの、幅・高さに対する割合）。wide は島の絵の幅、aspect は画面の横（どちらも、画面の高さの何倍か） */
  at: readonly [number, number] | ((wide: number, aspect: number) => readonly [number, number]);
  rim: readonly [number, number];
  /** 1 m が、島の絵の幅の何倍か */
  metre: number;
  /** 前にかぶっている物。見つかると、stone だけは放り投げる */
  prop: 'bush' | 'wheat' | 'wall' | 'stone';
  /** のぞいたときに、目が物の上に出るように、体を持ち上げる高さ（m） */
  lift: number;
}
const HIDEOUTS: Record<Exclude<CrabId, 'map'>, Hideout> = {
  mill: { at: [0.75, 0.56], rim: [0.985, 0.60], metre: 0.069, prop: 'bush', lift: 0.20 },
  town: { at: [0.53, 0.385], rim: [0.578, 0.385], metre: 0.042, prop: 'wall', lift: 0 },
  // 作品の章で見えるのは、帆の左の細いすき間だけ。窓の形が変わっても、そこに来る所を選ぶ
  fields: { at: (wide, aspect) => [0.5 - 0.097 * aspect / wide, 0.53], rim: [0, 0.56], metre: 0.045, prop: 'wheat', lift: 0.16 },
  ruin: { at: [0.732, 0.35], rim: [0.66, 0.35], metre: 0.047, prop: 'stone', lift: 0.12 },
};
/** 小さな窓でも、見つけられる大きさ（1 m の px） */
const LEAST = 15;

/** とび上がって、はさみを振りまわす・走り出す（秒）と、走る速さ（m/秒） */
const LEAP = 0.12, LAND = 0.5, RUN = 1.05, SPEED = 2.1;
/** 縁から跳んでから、落下傘が開くまでと、見えなくなるまで（秒） */
const OPEN = 0.42, DRIFT = 7;

/** 見つかった蟹と、その時刻（秒）。ページを開いている間だけ覚える */
const found = new Map<CrabId, number>();
export const aboard = (): readonly (readonly [CrabId, number])[] => [...found];
/** 横へ渡る広い画面でだけ、きちんと見える蟹。縦に流れる画面では、作品や旗のうしろになる */
const WIDE: readonly CrabId[] = ['town', 'fields'];
/** いまの画面で会える蟹が、みんな見つかったか */
export const everyone = () => IDS.every(id => found.has(id) || (!course.sails && WIDE.includes(id)));

/** 足音 1 回分の長さ（秒）。長く走るときは、続けて鳴らす */
const STEPS = 0.75;

/** 見つけた。押した瞬間に、はさみが鳴る。pan は、画面の左右。runs は、走っているのが見える長さ（秒） */
export function catchCrab(id: CrabId, pan = 0, runs = 0) {
  if (found.has(id)) return;
  found.set(id, performance.now() / 1000);
  soundFX.playEgg('snip', { pan });
  if (!calm) for (let at = 0; at < Math.max(STEPS, runs - 0.5); at += STEPS) soundFX.playEgg('scuttle', { pan, wait: RUN + at, rate: 1 + at * 0.07, level: 0.8 - at * 0.24 });
  tell(`crab-${id}`, 'gone');
  tell('crew', String(found.size));
  if (!everyone()) return;
  soundFX.playEgg('all', { wait: 1.8 });
  tell('crabs', 'all');
  // 行列（SkyParade）が下りきったら、片づける
  setTimeout(() => tell('crabs', ''), 11000);
}

/** うずくまった体が、うしろに隠れきる大きさ */
const PROP_SIZE = { bush: 1, wheat: 1, wall: 1, stone: 1.36 };
const flag = (foot: readonly [number, number], size: number, turn: number, bend = 0): Sprite => ({ cell: 'flag', at: [foot[0] + 0.62 * size * innerHeight / innerWidth, foot[1] + 0.42 * size], size, turn, bend });

const ids = Object.keys(HIDEOUTS) as Exclude<CrabId, 'map'>[];
const caught = Object.fromEntries(ids.map(id => [id, poked(`crab-${id}`, 'snip', 'scuttle', 'all')]));
/** 指されて、のぞいている高さ（0〜1）と、指された時刻、前に描いた時刻 */
const peeks = Object.fromEntries(ids.map(id => [id, { up: 0, since: -1e6, over: false, drawn: 0 }]));

export const crabSpots: Record<string, readonly [number, number]> = {};

const swing = (time: number, fast: number) => Math.floor(time * fast) % 2 === 0;
const ease = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** 落下傘にぶら下がった蟹。wide は、傘の開き具合 */
export function chuted(at: readonly [number, number], size: number, wide: number, turn: number, alpha = 1): Sprite[] {
  const [s, c] = [Math.sin(turn), Math.cos(turn)], aspect = innerWidth / innerHeight, hold = 0.8 * size;
  return [
    { cell: 'chute', at: [at[0] - s * hold / aspect, at[1] + c * hold], size, squash: [wide, 0.3 + 0.7 * wide], turn, alpha },
    { cell: 'float', at, size, turn, alpha },
  ];
}

/** 隠れている所。ふだんは、うずくまって、耳とはさみの先だけが物の上に出ている。指されると、がさっと揺れて、目を出してこちらを見る */
function hiding(id: keyof typeof HIDEOUTS, foot: readonly [number, number], size: number, time: number): Sprite[] {
  const { prop, lift } = HIDEOUTS[id], one = peeks[id], over = isPointed(`crab-${id}`);
  if (over && !one.over) one.since = time;
  one.over = over;
  one.up += ((over ? 1 : 0) - one.up) * (calm ? 1 : 1 - Math.exp(-Math.min(0.1, time - one.drawn) * (over ? 15 : 5)));
  one.drawn = time;
  const rustle = calm ? 0 : Math.max(0, 1 - (time - one.since) / 0.6) * Math.sin(time * 34);
  const blink = !calm && (time + ids.indexOf(id) * 1.3) % 4.1 < 0.14;
  const low = 1 - one.up, breath = calm ? 0 : 0.012 * Math.sin(time * 2.1);
  const crab: Sprite = { cell: blink ? 'blink' : 'hide', at: [foot[0], foot[1] + (lift * one.up - 0.10 * low) * size], size, squash: [1 + low * 0.04, 1 - low * 0.20 + breath], bend: calm ? 0 : 0.014 * Math.sin(time * 1.3) };
  const stiff = prop === 'wall' || prop === 'stone';
  return [...(prop === 'wall' ? [flag(foot, size, 0, calm ? 0 : 0.03 * Math.sin(time * 2.2))] : []), crab, { cell: prop, at: foot, size: size * PROP_SIZE[prop], turn: prop === 'wall' ? 0 : rustle * 0.035, bend: stiff ? 0 : rustle * 0.05 }];
}

/** 見つかってから、t 秒 */
function running(id: keyof typeof HIDEOUTS, place: Place, at: readonly [number, number], foot: readonly [number, number], size: number, t: number, aspect: number): Sprite[] {
  const { rim, prop, metre } = HIDEOUTS[id], way = Math.sign(rim[0] - at[0]);
  const long = Math.abs(rim[0] - at[0]) / metre / SPEED, off = RUN + long;
  const left: Sprite[] = prop === 'stone' ? [] : [{ cell: prop, at: foot, size: size * PROP_SIZE[prop], turn: calm || prop === 'wall' ? 0 : 0.10 * Math.sin(t * 30) * Math.max(0, 1 - t / 0.7) }];
  if (prop === 'wall') left.unshift(flag(foot, size, calm ? 0 : 0.16 * Math.sin(t * 9) * Math.exp(-t * 2.4)));
  if (calm) return t < 1.4 ? [...left, { cell: 'open', at: [foot[0], foot[1] + 0.25 * size], size, alpha: 1 - ease((t - 0.9) / 0.5) }] : left;
  if (t > off + DRIFT) return left;
  if (t < RUN) {
    const up = t < LEAP ? 0 : Math.max(0, 4 * 0.75 * (t - LEAP) / (LAND - LEAP) * (1 - (t - LEAP) / (LAND - LEAP)));
    const press = t < LEAP ? 0.18 * Math.sin(t / LEAP * Math.PI) : t > LAND ? 0.10 * Math.exp(-(t - LAND) * 9) : -0.06;
    const crab: Sprite = { cell: swing(t, 10) ? 'open' : 'shut', at: [foot[0], foot[1] + up * size], size, squash: [1 + press, 1 - press], turn: t > LAND ? 0.05 * Math.sin(t * 24) : 0 };
    // かぶっていた石は、うしろへ放り投げる
    if (prop === 'stone') left.push({ cell: 'stone', at: [foot[0] - way * t * 1.7 * size / aspect, foot[1] + (0.3 + 3.4 * t - 4.6 * t * t) * size], size: size * PROP_SIZE.stone, turn: way * t * 4.5, alpha: 1 - ease((t - 0.8) / 0.25) });
    return t < LEAP ? [crab, ...left] : [...left, crab];
  }
  if (t < off) {
    const k = (t - RUN) / long, here = on(place, [at[0] + (rim[0] - at[0]) * k, at[1] + (rim[1] - at[1]) * k], aspect);
    return [...left, { cell: swing(t, 11) ? 'run-a' : 'run-b', at: [here[0], here[1] + 0.05 * size * Math.abs(Math.sin(t * 35))], size, squash: [-way, 1] }];
  }
  // 縁から跳んで、傘が開いたら、ゆらゆらと下りていく
  const f = t - off, edge = on(place, rim, aspect), hang = Math.max(0, f - OPEN), wide = hang ? 1 - Math.exp(-hang * 7) * Math.cos(hang * 14) : 0;
  const x = way * (1.5 * Math.min(f, OPEN) + 0.62 * hang), y = f < OPEN ? 2.3 * f - 3.2 * f * f : 2.3 * OPEN - 3.2 * OPEN ** 2 - 0.72 * hang - 0.22 * Math.exp(-hang * 5) * Math.sin(hang * 12);
  const sway = hang ? 0.16 * Math.sin(hang * 2.1) * Math.min(1, hang) : -way * 0.2 * f / OPEN, alpha = 1 - ease((f - DRIFT + 1.4) / 1.3);
  const here: [number, number] = [edge[0] + x * size / aspect, edge[1] + y * size];
  return [...left, ...(hang ? chuted(here, size, wide, sway, alpha) : [{ cell: 'open', at: here, size, turn: sway }])];
}

export function crabCast(id: keyof typeof HIDEOUTS, place: Place, now: Moment): Sprite[] {
  const time = performance.now() / 1000, { at: spot, rim, metre } = HIDEOUTS[id], at = typeof spot === 'function' ? spot(place.w, now.aspect) : spot;
  const foot = on(place, at, now.aspect), size = Math.max(metre * place.w, LEAST / innerHeight);
  crabSpots[`crab-${id}`] = [foot[0], 1 - foot[1] - 0.55 * size];
  // 島の縁か、画面の端に着くまで走る
  const edge = (rim[0] > at[0] ? 1 - foot[0] : foot[0]) * now.aspect / place.w;
  if (caught[id]()) catchCrab(id, foot[0] * 1.4 - 0.7, Math.min(Math.abs(rim[0] - at[0]), edge) / metre / SPEED);
  const since = found.get(id);
  const made = since === undefined ? hiding(id, foot, size, time) : running(id, place, at, foot, size, time - since, now.aspect);
  if (isPointed(`crab-${id}`) || (since !== undefined && time - since < (calm ? 1.6 : RUN + 6 + DRIFT))) keepDrawing();
  return made;
}
