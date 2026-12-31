import { calm } from '../stage/egg';
import type { Ink } from './well-art';
import { BATS, CAT, CAT_HEADS, CAT_LOAF, CAT_TAILS, CHAMELEON, HEDGEHOG, HEDGEHOG_BALL, HEDGEHOG_FEET, LAND_PELTS, OWL, OWL_HEADS } from './well-beasts-land';
import { CAPYBARA, DUCK, DUCKLING, FISH, HERON, HERON_NECKS, PELTS, PUP, type Pelt } from './well-beasts-water';
import { hash, meets, ROWS, type Box } from './well-dots';

/**
 * 井戸に住む動物が、どこにいて、何をしているか。1 部屋に 1〜2 組だけ、ゆっくり、ときどき動く（文章を読むじゃまをしない）。
 * 明かり（マウス）が近づくと、それぞれ違う返事をする：こうもりは飛び立ち、ふくろうは目で追い、はりねずみは丸まり、カピバラは気にしない
 */
export interface Seat { /** 絵の左下 */ x: number; y: number; /** ふさぐ所 */ box: Box; /** 行き来する、右の端 */ to?: number; /** 枝の長さ */ long?: number; flip?: boolean }
export interface Cave {
  n: number; wide: number; taken: readonly Box[];
  ledges: readonly { from: number; to: number; y: number }[];
  /** その列の、床（水の底）と天井の高さ。その点が岩か */
  floor: (x: number) => number; roof: (x: number) => number; solid: (x: number, y: number) => boolean;
}
export interface Pen {
  /** 部品（[絵, 右へ, 下へ]）を重ねて 1 匹にして置く。(x, y) は左下。glow は、自分で光る文字 */
  put: (parts: readonly (readonly [rows: readonly string[], dx: number, dy: number])[], pelt: Pelt, x: number, y: number, how?: { flip?: boolean; glow?: string; level?: number }) => void;
  /** 光る 1 ドットと、明かりに照らされる 1 ドット */
  spark: (x: number, y: number, ink: Ink, level?: number) => void;
  wood: (x: number, y: number, ink: Ink) => void;
}
interface Now { t: number; /** 明かりの場所（ドット） */ torch: readonly [number, number] | null; /** 電話が鳴っている */ ring: boolean; cave: Omit<Cave, 'taken'> }
export interface Act { find: (cave: Cave) => Seat | null; draw: (pen: Pen, seat: Seat, now: Now) => void }
type Want = readonly [number, number];

/** 水面と、乾いた床の高さ */
const WATER = 30, SHORE = 32;
const FOAM: Ink = [206, 214, 232], LIGHT: Ink = [150, 240, 255];

/** 時計を span 秒ごとに区切り、そのどこかで 1 回だけ起きる、long 秒の出来事。始まってからの秒数（起きていなければ -1） */
export function beat(t: number, span: number, long: number, seed: number) {
  if (calm) return -1;
  const turn = Math.floor(t / span), age = t - (turn + hash(turn, seed) * (1 - long / span)) * span;
  return age >= 0 && age < long ? age : -1;
}
/** from と to の間を、端で休みながら行き来する。いまの場所と向き（-1 は左） */
function stroll(t: number, from: number, to: number, speed: number, rest: number): [number, -1 | 1] {
  const walk = Math.max(0.1, (to - from) / speed), k = (t % (2 * (walk + rest)) + 2 * (walk + rest)) % (2 * (walk + rest));
  return k < walk ? [from + k * speed, 1] : k < walk + rest ? [to, 1] : k < 2 * walk + rest ? [to - (k - walk - rest) * speed, -1] : [from, -1];
}
const near = (torch: Now['torch'], x: number, y: number, far: number) => torch !== null && Math.hypot(torch[0] - x, torch[1] - y) < far;

/** 候補のうち、文章にもほかの動物にも隠れず、want（部屋の横と縦に対する割合）にいちばん近い所 */
function nearest(cave: Cave, seats: readonly Seat[], want: Want): Seat | null {
  let best: Seat | null = null, least = Infinity;
  for (const seat of seats) {
    const { x, y, w, h } = seat.box, far = Math.hypot(x + w / 2 - want[0] * cave.wide, y + h / 2 - want[1] * ROWS);
    // 横は、文章やボタンから、少し離れる
    if (far < least && x >= 0 && x + w <= cave.wide && !cave.taken.some(one => meets({ x: x - 3, y, w: w + 6, h }, one, 1))) [best, least] = [seat, far];
  }
  return best;
}
/** 体が、壁や、張り出した足場に埋まる所か（縦に長い窓では、壁がすぐそばまで来る）。岸の高さまでは、足が草や土に隠れるだけなので、数えない */
function buried({ n, solid }: Cave, { x, y, w, h }: Box) {
  if (n < 5) for (let i = 2; i < w - 1; i += 3) for (let j = Math.max(y, SHORE) + 1; j < y + h; j += 3) if (solid(x + i, j)) return true;
  return false;
}
/** 立てる所。w × h の絵の、足のある列（feet）が、水の中か、乾いた床か、足場の上にそろう所。井戸の外では、山の上 */
function spots(cave: Cave, where: 'pool' | 'shore' | 'ledge', w: number, h: number, feet: readonly [number, number], sink = 0): Seat[] {
  const { n, wide, floor, ledges } = cave, seats: Seat[] = [];
  const add = (x: number, y: number) => {
    const box = { x, y: Math.max(y, where === 'pool' && n < 5 ? WATER : 0), w, h: h - (n < 5 ? sink : 0) };
    if (!buried(cave, box)) seats.push({ x, y, box });
  };
  for (let x = 0; x + w <= wide; x += 2) {
    if (n > 4) { add(x, Math.min(floor(x + feet[0]), floor(x + feet[1])) - 1 - (sink > 6 ? 0 : sink)); continue; }
    const stand: number[] = [];
    for (let i = feet[0]; i <= feet[1]; i += 4) stand.push(floor(x + i));
    stand.push(floor(x + feet[1]));
    if (where === 'pool' ? stand.every(y => y < WATER) : where === 'shore' && stand.every(y => y === SHORE)) add(x, where === 'pool' ? WATER - sink : SHORE);
  }
  if (where === 'ledge' && n < 5) for (const { from, to, y } of ledges) for (let x = from - feet[0]; x + feet[1] <= to; x += 2) add(x, y);
  return seats;
}
/** ひと続きの、水たまり（または乾いた床）。[左端, 右端] */
function stretches({ wide, floor }: Cave, test: (y: number) => boolean): [number, number][] {
  const all: [number, number][] = [];
  for (let x = 0, from = -1; x <= wide; x += 8) { const on = x < wide && test(floor(x)); if (on && from < 0) from = x; if (!on && from >= 0) { all.push([from, x]); from = -1; } }
  return all.sort(([a, b], [c, d]) => d - c - b + a);
}
/** 壁から、部屋の中へ伸びた、長さ long の枝。先に、w × h の動物が乗れる所だけ。x は枝の左端、flip は左の壁から。tail は、壁の側の、高さが半分しかない所（尾）の幅 */
function boughs(cave: Cave, long: number, w: number, h: number, tail = 0): Seat[] {
  const seats: Seat[] = [];
  if (cave.n < 5) for (let y = 84; y < 152; y++) for (const flip of [false, true]) {
    let wall = cave.wide / 2;
    while (wall > 0 && wall < cave.wide && !cave.solid(wall, y)) wall += flip ? -1 : 1;
    const x = flip ? wall : wall - long, box = { x: ridden({ x, flip }, long, w), y, w, h }, twig = { x, y: y - 4, w: long, h: 6 };
    const open = (one: Box, step: number, low = 0) => { for (let i = 0; i <= one.w; i += step) for (let j = 0; j <= one.h; j += step) if (cave.solid(one.x + i, one.y + j) && !(j > one.h / 2 && (flip ? i < low : i > one.w - low))) return false; return true; };
    if (open(box, 3, tail) && open({ ...twig, x: x + (flip ? 4 : 0), w: long - 4 }, 3) && !cave.taken.some(one => meets(twig, one, 1))) seats.push({ x, y, box, flip, long });
  }
  return seats;
}
/** 枝の上の、動物の左端 */
const ridden = ({ x, flip }: Pick<Seat, 'x' | 'flip'>, long: number, w: number) => (flip ? x + long - 5 - w : x + 5);
const BARK: readonly Ink[] = [[120, 74, 70], [78, 44, 54], [44, 24, 38]];
/** 枝の、壁から dx の所の高さ */
const bend = (dx: number) => Math.round(1.6 * Math.sin(dx * 0.16 + 1));
function bough(pen: Pen, { x, y, flip, long = 0 }: Seat, bud: Ink) {
  const at = (dx: number) => (flip ? x + dx : x + long - 1 - dx);
  for (let dx = 0; dx < long; dx++) for (let k = 0; k < (dx < long * 0.28 ? 4 : dx < long * 0.78 ? 3 : 2); k++) pen.wood(at(dx), y + bend(dx) - k, BARK[Math.min(2, k)]);
  // 先は、小枝に分かれて、芽がついている
  const [tip, high] = [long - 3, bend(long - 1)];
  for (const [dx, up] of [[0, 1], [1, 2], [2, 3], [2, 0], [3, 0]]) pen.wood(at(tip + dx), y + high + up, up > 2 ? bud : BARK[1]);
}
/** 水の輪。age 秒前に起きて、左右へ 1 ドットずつ広がる */
function ripple(pen: Pen, { floor, n }: Now['cave'], x: number, age: number, level = 0.5) {
  if (age < 0 || age > 1.5 || n > 4) return;
  for (const side of [-1, 1]) { const at = x + side * (2 + age * 8); if (floor(at) < WATER) pen.spark(at, WATER, FOAM, level * (1 - age / 1.5)); }
}

/* ---- さぎ：水の中に立ち、ときどき光る魚をつかまえて飲みこむ。光が、首を下りていく ---- */
const GULLET: readonly Want[] = [[7, 3], [10, 4], [11, 6], [10, 9], [8, 12], [10, 15], [14, 17]];
const heron = (want: Want): Act => ({
  find: cave => nearest(cave, spots(cave, 'pool', 27, 40, [14, 17], 14), want),
  draw(pen, { x, y }, { t, torch, cave }) {
    const dry = cave.n > 4, pick = dry ? -1 : beat(t, 24, 3.6, 3), look = beat(t, 15, 4, 5), close = near(torch, x + 12, y + 28, 48);
    const neck = pick < 0 ? ((close ? torch![0] > x + 14 : look >= 0) ? 'right' : 'left') : pick < 0.16 || (pick > 1.5 && pick < 1.68) ? 'low' : pick < 1.5 ? 'dip' : 'left';
    pen.put([[HERON, 0, 10], [HERON_NECKS[neck], 0, 0]], PELTS.heron, x, y);
    ripple(pen, cave, x + 15, t % 4.2);
    if (pick > 0.2) ripple(pen, cave, x + 2, pick - 0.2, 0.9);
    if (pick > 1.7) { const s = (pick - 1.7) / 1.9 * (GULLET.length - 1), i = Math.min(GULLET.length - 2, Math.floor(s)), [a, b] = [GULLET[i], GULLET[i + 1]]; pen.spark(x + a[0] + (b[0] - a[0]) * (s - i), y + 39 - a[1] - (b[1] - a[1]) * (s - i), LIGHT, 1.05 - s * 0.1); }
  },
});

/* ---- こうもり：つるの間に 3 匹ぶら下がり、照らされると、別の所へ飛ぶ ---- */
const ASLEEP: Pelt = { ...LAND_PELTS.bat, e: LAND_PELTS.bat.m };
const bats = (): Act => {
  let perches: { x: number; y: number }[] = [];
  let flock: { at: number; from: number; since: number; long: number }[] = [];
  return {
    find(cave) {
      const free: { x: number; y: number }[] = [];
      for (let x = 10; x < cave.wide - 16; x += 4) {
        const y = cave.roof(x + 3) - 13, box = { x, y, w: 7, h: 13 };
        if (cave.roof(x) === y + 13 && cave.roof(x + 6) === y + 13 && !free.some(one => Math.abs(one.x - x) < 14) && !cave.taken.some(one => meets(box, one, 2))) free.push({ x, y });
      }
      perches = free;
      // 飛び移れる所が、いつも 2 つは空いているように
      if (free.length < 3) return null;
      flock = [0.17, 0.27, 0.8].slice(0, free.length - 2).reduce<typeof flock>((all, k) => [...all, { from: -1, since: 0, long: 1, at: free.map((_, i) => i).filter(i => !all.some(one => one.at === i)).sort((a, b) => Math.abs(free[a].x - k * cave.wide) - Math.abs(free[b].x - k * cave.wide))[0] }], []);
      return { x: 0, y: 0, box: { x: 0, y: ROWS, w: 0, h: 0 } };
    },
    draw(pen, _, { t, torch }) {
      flock.forEach((bat, i) => {
        const home = perches[bat.at], lit = near(torch, home.x + 3, home.y + 4, 17);
        if (bat.from < 0 && !calm && (lit || beat(t, 26, 0.2, 60 + i) >= 0)) {
          // いまの所からいちばん遠い、空いている所へ
          const next = perches.map((_, k) => k).filter(k => !flock.some(one => one.at === k)).sort((a, b) => Math.abs(perches[b].x - home.x) - Math.abs(perches[a].x - home.x))[Math.floor(hash(Math.floor(t), i) * 2)];
          if (next !== undefined) [bat.from, bat.at, bat.since, bat.long] = [bat.at, next, t, 1.2 + Math.abs(perches[next].x - home.x) / 62];
        }
        const s = (t - bat.since) / bat.long;
        if (bat.from >= 0 && s >= 0 && s < 1) {
          const [a, b] = [perches[bat.from], perches[bat.at]], dip = 14 + 22 * hash(bat.since, i);
          pen.put([[BATS[(['up', 'mid', 'down', 'mid'] as const)[Math.floor(t * 11 + i) % 4]], 0, 0]], LAND_PELTS.bat, a.x + (b.x - a.x) * s - 6, a.y + (b.y - a.y) * s - dip * 4 * s * (1 - s) + 2 * Math.sin(t * 9 + i));
          return;
        }
        bat.from = -1;
        const { x, y } = perches[bat.at], awake = beat(t, 9, 1.6, 70 + i) >= 0;
        pen.put([[BATS.hang, 0, 0]], awake ? LAND_PELTS.bat : ASLEEP, x, y, { glow: awake ? 'e' : '' });
      });
    },
  };
};

/* ---- カピバラの親子：水につかって、何が来ても気にしない。子は、親のまわりを泳いで回る ---- */
const LID = ['mll', 'ddd', 'lmm'] as const, PUP_LID = ['ll', 'dd'] as const, EAR = ['...........lll', '...........llm'] as const;
const capybaras = (want: Want): Act => ({
  find(cave) {
    const wide = nearest(cave, spots(cave, 'pool', 80, 22, [2, 76], 5), want);
    if (wide) return { ...wide, x: wide.x + 21 };
    return nearest(cave, spots(cave, 'pool', 38, 22, [8, 34], 5), want);
  },
  draw(pen, { x, y, box }, { t, cave }) {
    // 井戸の外では、草の上に寝そべって、泳がない
    const family = box.w > 40, dry = cave.n > 4, loop = dry ? 0 : t % 34, swim = loop < 13 ? 0 : loop < 17 ? (loop - 13) / 4 : loop < 30 ? 1 : 1 - (loop - 30) / 4;
    const moving = swim > 0 && swim < 1, child = x - 21 + swim * 60, back = moving && loop < 17, right = moving ? loop < 20 : swim < 0.5;
    const low = dry ? Math.min(cave.floor(child + 5), cave.floor(child + 15)) - 5 : y + 1 + (moving ? 0 : Math.round(0.5 + 0.5 * Math.sin(t * 1.3)));
    const pup = () => pen.put(beat(t, 5, 0.16, 12) >= 0 ? [[PUP, 0, 0], [PUP_LID, 4, 3]] : [[PUP, 0, 0]], PELTS.capybara, child, low, { flip: right });
    if (family && !back) pup();
    const twitch = beat(t, 7, 0.34, 8), shut = beat(t, 6.5, 1.8, 9) >= 0;
    pen.put([[CAPYBARA, 0, 0], ...(shut ? [[LID, 6, 5] as const] : []), ...(twitch >= 0 && Math.floor(twitch * 12) % 2 ? [[EAR, 1, 0] as const] : [])], PELTS.capybara, x, y);
    if (family && back) pup();
    // 山の上では、かもの親子が、カピバラの背中から花火を見ている
    if (family && dry) {
      pen.put([[DUCK, 0, 0]], PELTS.duck, x + 13, y + 15);
      for (const [i, [at, up]] of [[x + 30, y + 13], [x + 2, y + 18], [child + 1, low + 8]].entries()) pen.put([[DUCKLING, 0, 0]], PELTS.duckling, at, up + (beat(t, 5, 0.3, 80 + i) >= 0 ? 1 : 0));
    }
    ripple(pen, cave, x + 20, (t % 6.4) - 0.4, 0.45);
    if (family && moving) { const wake = child + (right ? 1 : 19); for (let i = 0; i < 4; i++) if (cave.floor(wake) < WATER) pen.spark(wake + (right ? -1 : 1) * i * 3, WATER, FOAM, 0.5 - i * 0.12); }
  },
});

/* ---- ふくろう：明かりのほうへ顔を向け、まぶしいと目を細める。ときどき、まうしろを向く ---- */
/** 枝の長さ。壁ぎわがふさがっている窓では、長いほうを使う */
const PERCHES = [34, 44, 56];
const owl = (want: Want): Act => ({
  find: cave => nearest(cave, [...spots(cave, 'ledge', 17, 23, [3, 13]), ...PERCHES.flatMap(long => boughs(cave, long, 17, 24)), ...(cave.n > 4 ? [] : spots(cave, 'shore', 17, 23, [3, 13]))], want),
  draw(pen, seat, { t, torch }) {
    let { x, y } = seat;
    if (seat.long) { bough(pen, seat, [150, 250, 255]); x = ridden(seat, seat.long, 17); y += bend(seat.long - 14) + 1; }
    const side = torch ? torch[0] - x - 8 : 0, glare = near(torch, x + 8, y + 16, 13), back = beat(t, 21, 3.4, 21) >= 0 && !near(torch, x + 8, y + 16, 60), idle = beat(t, 8, 3, 22);
    const head = glare || beat(t, 5, 0.15, 23) >= 0 ? 'shut' : back ? 'back' : torch && Math.abs(side) > 16 ? (side < 0 ? 'left' : 'right') : !torch && idle >= 0 ? (hash(Math.floor(t / 8), 24) > 0.5 ? 'left' : 'right') : 'front';
    pen.put([[OWL, 0, 9], [OWL_HEADS[head], 0, !calm && t % 4.4 > 2.6 ? 1 : 0]], LAND_PELTS.owl, x, y);
  },
});

/* ---- かもの親子：水たまりの端から端まで、1 列で泳ぐ ---- */
const ducks = (): Act => ({
  find(cave) {
    for (const [from, to] of stretches(cave, y => y < WATER)) if (to - from > 72) return { x: from + 2, y: WATER - 3, to: to - 18, box: { x: from, y: ROWS, w: 0, h: 0 } };
    return null;
  },
  draw(pen, { x, y, to }, { t, cave }) {
    for (let i = 3; i >= 0; i--) {
      // 子は、少しずつ遅れて、親の通った所をたどる
      const [at, way] = stroll(t - i * 1.55 - (i ? 1.3 : 0), x, to!, 5, 3.4), bob = Math.round(0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.7));
      pen.put([[i ? DUCKLING : DUCK, 0, 0]], i ? PELTS.duckling : PELTS.duck, at + (i ? (way > 0 ? 5 : 3) : 0), y + bob + (i ? 1 : 0), { flip: way > 0 });
      const tail = at + (way > 0 ? 0 : i ? 9 : 17);
      for (let k = 0; k < (i ? 1 : 3); k++) if (cave.floor(tail) < WATER) pen.spark(tail - way * (k * 3 + 1), WATER, FOAM, 0.42 - k * 0.12);
    }
  },
});

/* ---- 水の底を行き来する、光る魚 ---- */
const fish = (count: number, kind: 'fish' | 'ember'): Act => ({
  find(cave) {
    for (const [from, to] of stretches(cave, y => y <= 16)) if (to - from > 30) return { x: from + 2, y: 18, to: to - 12, box: { x: from, y: ROWS, w: 0, h: 0 } };
    return null;
  },
  draw(pen, { x, y, to }, { t }) {
    for (let i = 0; i < count; i++) { const [at, way] = stroll(t * (0.8 + 0.3 * i) + i * 17, x, to!, 7, 1.6); pen.put([[FISH[Math.floor(t * 4 + i) % 2], 0, 0]], PELTS[kind], at, y + i * 3 % 5 + Math.round(Math.sin(t * 0.8 + i * 2)), { flip: way > 0, glow: 'abew', level: 0.92 }); }
  },
});

/* ---- カメレオン：壁から出た枝の上で、色を変えながら、目だけで追う。寄ってきた光る虫を食べると、おなかが光る ---- */
const SKINS: readonly Pelt[] = [LAND_PELTS.chameleon, { ...LAND_PELTS.chameleon, d: [30, 66, 96], m: [44, 122, 134], l: [86, 190, 170], h: [170, 240, 200], D: [96, 48, 96], M: [170, 72, 130], L: [232, 120, 150], H: [255, 190, 190] }, { ...LAND_PELTS.chameleon, d: [104, 54, 30], m: [176, 98, 40], l: [236, 160, 64], h: [255, 224, 140], D: [92, 30, 70], M: [160, 48, 90], L: [224, 90, 110], H: [255, 170, 160] }];
const blend = (a: Pelt, b: Pelt, k: number, more: number): Pelt => Object.fromEntries(Object.entries(a).map(([letter, ink]) => [letter, ink.map((v, i) => (v + (b[letter][i] - v) * k) * more) as [number, number, number]]));
const PUPIL = ['p'] as const, BOUGH = 44;
const chameleon = (want: Want): Act => ({
  find: cave => nearest(cave, boughs(cave, BOUGH, 33, 20, 13), want),
  draw(pen, seat, { t, torch }) {
    const { y, flip } = seat, hunt = beat(t, 26, 9, 31), full = hunt > 7.4 ? 1 - (hunt - 7.4) / 1.6 : 0;
    bough(pen, seat, [255, 98, 168]);
    const phase = calm ? 0 : t / 19 % SKINS.length, i = Math.floor(phase), skin = blend(SKINS[i], SKINS[(i + 1) % SKINS.length], Math.min(1, Math.max(0, (phase - i) * 3 - 2)), 1 + 0.5 * full);
    const left = ridden(seat, BOUGH, 33), mouth: Want = [flip ? left + 33 : left - 1, y + 9], bug: Want = [mouth[0] + (flip ? 1 : -1) * (12 + 4 * Math.sin(t * 2.3)), mouth[1] + 4 + 6 * Math.sin(t * 1.7)];
    // 見るもの：虫が来ていれば虫、いなければ明かり
    const goal = hunt >= 0 && hunt < 7.2 ? bug : torch, [ex, ey] = [flip ? left + 25 : left + 7, y + 10], dx = goal ? Math.sign(Math.round((goal[0] - ex) / 12)) : -1, dy = goal ? -Math.sign(Math.round((goal[1] - ey) / 12)) : 0;
    pen.put([[CHAMELEON, 0, 0], [PUPIL, 7 + (flip ? -dx : dx), 7 + dy]], skin, left, y - 2, { flip });
    if (hunt >= 0 && hunt < 7.2) {
      const reach = hunt > 6.8 ? Math.sin((hunt - 6.8) / 0.4 * Math.PI) : 0, got = hunt > 7;
      const tip: Want = [mouth[0] + (bug[0] - mouth[0]) * reach, mouth[1] + (bug[1] - mouth[1]) * reach], far = Math.hypot(tip[0] - mouth[0], tip[1] - mouth[1]);
      if (reach) for (let k = 0; k <= far; k++) pen.spark(mouth[0] + (tip[0] - mouth[0]) * k / far, mouth[1] + (tip[1] - mouth[1]) * k / far, [255, 140, 150], 0.85);
      const [bx, by] = got ? tip : bug;
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pen.spark(bx + a, by + b, [255, 240, 170], Math.min(1, hunt) * (0.75 + 0.25 * Math.sin(t * 9)));
    }
  },
});

/* ---- はりねずみ：草の中を行き来し、照らされると丸まる ---- */
const hedgehog = (want: Want): Act => {
  let [walked, last, scared] = [0, 0, -9];
  return {
    find(cave) {
      if (cave.n > 4) return nearest(cave, spots(cave, 'shore', 20, 12, [4, 14]), want);
      for (const [from, to] of stretches(cave, y => y === SHORE)) if (to - from >= 24) return { x: from + 1, y: SHORE - 1, to: Math.max(from + 2, to - 19), box: { x: from, y: ROWS, w: 0, h: 0 } };
      return null;
    },
    draw(pen, { x, y, to }, { t, torch }) {
      const gap = Math.min(0.2, Math.max(0, t - last)), [at, way] = to ? stroll(walked, x, to, 5, 5) : [x, -1], moved = to ? stroll(walked + 0.05, x, to, 5, 5)[0] !== at : false;
      last = t;
      if (near(torch, at + 9, y + 6, 20)) scared = t;
      if (t - scared < 2.4) { pen.put([[HEDGEHOG_BALL, 0, 0]], LAND_PELTS.hedgehog, at + 2, y); return; }
      walked += gap;
      const sniff = !moved && !calm && Math.floor(t * 3) % 3 === 0 ? 1 : 0;
      pen.put([[HEDGEHOG, 0, sniff], [[HEDGEHOG_FEET[moved ? Math.floor(t * 6) % 3 : 0]], 0, 11]], LAND_PELTS.hedgehog, at, y, { flip: way > 0 });
    },
  };
};

/* ---- 猫：電話のそばで、丸くなって寝ている。鳴ると、電話のほうを見る。上がふさがっている窓では、ずっと丸くなったまま ---- */
const CURLED = 13;
const cat = (want: Want): Act => ({
  find: cave => nearest(cave, [...spots(cave, 'shore', 27, 26, [6, 16]), ...spots(cave, 'ledge', 27, 26, [6, 16]).filter(({ y }) => y < 90)], want) ?? nearest(cave, spots(cave, 'shore', 27, CURLED, [4, 24]), want),
  draw(pen, { x, y, box }, { t, torch, ring }) {
    const loop = (t + 6) % 23, close = near(torch, x + 9, y + 18, 34), sleepy = loop < 11 && !calm && !ring && !close, curled = box.h < 20 || (sleepy && loop > 1.4 && loop < 10.4);
    const head = ring ? 'side' : (sleepy && loop < 10) || beat(t, 4.6, 0.16, 41) >= 0 ? 'shut' : 'front';
    if (curled) { pen.put([[CAT_LOAF, 2, 5], [CAT_HEADS[head], 1, ring ? 0 : head === 'shut' && t % 3 > 1.5 ? 3 : 2]], LAND_PELTS.cat, x, y - 1); return; }
    const [drop, tail] = CAT_TAILS[[0, 1, 2, 1][Math.floor(t * (ring ? 5 : 1.1)) % 4]];
    pen.put([[tail, 0, 11 + drop], [CAT, 0, 11], [CAT_HEADS[head], 1, ring ? 0 : head === 'shut' ? 2 : 1]], LAND_PELTS.cat, x, y - 1);
  },
});

/** はじめに場所の見つかった 1 組だけが、そこにいる */
const either = (...acts: Act[]): Act => {
  let live = acts[0];
  return {
    find(cave) { for (const act of acts) { const seat = act.find(cave); if (seat) { live = act; return seat; } } return null; },
    draw: (...all) => live.draw(...all),
  };
};

/** 部屋ごとの住人。いちばん下から外へ出ると、会った動物が、山の上で花火を見ている */
export const LIFE: readonly (() => readonly Act[])[] = [
  // 水たまりのない、狭い画面の表紙には、ふくろうがいる
  () => [either(heron([0.8, 0.24]), owl([0.5, 0.3])), bats()],
  () => [capybaras([0.6, 0.2])],
  () => [owl([0.84, 0.78]), ducks(), fish(2, 'fish')],
  () => [chameleon([0.9, 0.78]), hedgehog([0.1, 0.2])],
  () => [cat([0.66, 0.24]), fish(3, 'ember')],
  () => [capybaras([0.14, 0.2]), heron([0.3, 0.3]), cat([0.66, 0.22]), owl([0.93, 0.24]), hedgehog([0.48, 0.2])],
];
