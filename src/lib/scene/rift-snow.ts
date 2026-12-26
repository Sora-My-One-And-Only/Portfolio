import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import type { Framing } from './plates';
import { crowded, dawnOf, heightAt, lightOf, onGround, onScreen, stillOf } from './rift-ground';
import type { Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 広場の雪うさぎ。押すと、にんじんの焼き菓子が落ちてきて、食べるたびに丸くなり、はちきれると、小さな雪うさぎの群れになって散っていく。
 * 1 匹だけ残って、また大きくなる。表紙とお礼の広場で、同じ 1 匹
 */

/** はちきれるまでの、おやつの数と、1 つで太る分 */
const MEALS = 5, FATTER = 0.17;
/** 落ちてくる時間・食べている時間・はちきれるまで、こらえる時間（秒） */
const FALLS = 0.34, CHEWS = 0.66, HOLDS = 1.5;
/** 絵より、これだけ大きく見せる（遠くにいても、いると分かるように） */
const LARGER = 1.22;
/** はちきれそうな姿の絵は、ふだんの姿より、体がこれだけ大きく描いてある */
const DRAWN_FAT = 1.36;
const KIDS = 10;

type Place = [number, number, number];
interface Kid { from: Place; to: Place; start: number; long: number; leap: number; size: number; leaves: number; next: number }

const press = poked('snow', 'munch', 'grow', 'burst', 'squeak');
let fed = 0;
let [big, speed, target] = [1, 0, 1];
let treats: { at: number; lands: number; eaten: boolean; side: number }[] = [];
let chewsUntil = 0;
let fullAt = 0;
let burstAt = -1e6;
let heartAt = -1e6;
let kids: Kid[] = [];
let last = 0;
let hopAt = 0;
/** 小さい雪うさぎが、いま画面のどこにいるか（押されたかを調べる） */
let spots: { kid: Kid; at: readonly [number, number]; size: number }[] = [];

const between = (a: number, b: number) => a + Math.random() * (b - a);
/** 横の位置から、音の向き */
const side = (x: number) => (x * 2 - 1) * 0.6;

/** 居場所。広い画面では石畳の左、縦長の画面では、台の縁 */
export function homeOf(now: Moment): Place | null {
  if (now.aspect < 0.7) return crowded(now) ? null : [-0.95, -0.95, 1.4];
  return onGround(stillOf(now), [0.155, dawnOf(now) ? 0.165 : 0.135]);
}

function hop(kid: Kid, time: number, to: Place, long: number, leap: number) {
  Object.assign(kid, { from: kid.to, to, start: time, long, leap, next: time + long + (kid.leaves < time ? 0 : between(0.05, 0.7)) });
}

function burst(time: number, home: Place, x: number) {
  soundFX.playEgg('burst', { pan: side(x) });
  [burstAt, fullAt, fed, treats, target, big, speed] = [time, 0, 0, [], 1, 0.42, 0];
  kids = Array.from({ length: KIDS }, (_, i) => {
    const kid: Kid = { from: home, to: home, start: time, long: 0, leap: 0, size: between(0.34, 0.52), leaves: time + between(5, 10), next: 0 };
    // 台の上からでも、手前の石畳へ飛び散る
    const a = (i + Math.random() * 0.8) / KIDS * Math.PI * 2, far = between(0.9, 2.6);
    const [tx, ty] = [home[0] + Math.cos(a) * far * 1.3, Math.min(-3.4, Math.max(-5.4, home[1] + Math.sin(a) * far))];
    hop(kid, time, [tx, ty, heightAt(tx, ty)], between(0.5, 0.85), between(0.9, 1.7));
    return kid;
  });
}

function eat(time: number, x: number) {
  for (const treat of treats) {
    if (time >= treat.lands && !treat.eaten) {
      treat.eaten = true;
      chewsUntil = time + CHEWS;
      heartAt = time + 0.3;
      soundFX.playEgg('munch', { pan: side(x), rate: 1 - fed * 0.03 });
      soundFX.playEgg('grow', { pan: side(x), rate: 1 + fed * 0.07, wait: 0.26, level: 0.8 });
      fed++;
      target = 1 + FATTER * fed;
      if (fed >= MEALS) fullAt = time + CHEWS;
    }
  }
  treats = treats.filter(({ eaten }) => !eaten);
}

/** 小さい雪うさぎを押したか。押したら、鳴いて、高くはねる。at は画面の割合（左下が 0） */
export function pokeKid(at: readonly [number, number], aspect: number) {
  const hit = spots.find(({ at: [x, y], size }) => Math.abs(at[0] - x) * aspect < size * 0.55 && at[1] > y - size * 0.15 && at[1] < y + size * 1.05);
  if (!hit) return false;
  const time = performance.now() / 1000, { kid } = hit;
  soundFX.playEgg('squeak', { pan: side(at[0]), rate: between(1.0, 1.25) });
  if (!calm) {
    const x = kid.to[0] + between(-1.4, 1.4), y = Math.min(-3.4, Math.max(-5.4, kid.to[1] + between(-0.8, 0.8)));
    hop(kid, time, [x, y, heightAt(x, y)], 0.62, 1.15);
  }
  return true;
}

/** 小さい雪うさぎの 1 コマ。画面の外へ出たら null */
function kidLook(kid: Kid, framing: Framing, now: Moment, time: number): (Sprite & { far: number })[] | null {
  if (!calm && time >= kid.next) {
    const leaving = time > kid.leaves, [x, y] = kid.to;
    const way = leaving ? Math.sign(x || 1) : between(-1, 1);
    const [tx, ty] = [x + way * (leaving ? between(1.0, 1.5) : 1.1), leaving ? y : Math.min(-3.4, Math.max(-5.4, y + between(-0.7, 0.7)))];
    hop(kid, time, [tx, ty, heightAt(tx, ty)], between(0.34, 0.46), between(0.28, 0.5));
  }
  const u = kid.long ? Math.min(1, (time - kid.start) / kid.long) : 1;
  const at = kid.from.map((v, k) => v + (kid.to[k] - v) * u) as Place, up = 4 * u * (1 - u) * kid.leap;
  const { at: spot, size: metre, far } = onScreen(framing, [at[0], at[1], at[2] + up]), size = metre * LARGER;
  if (spot[0] < -0.08 || spot[0] > 1.08) return null;
  const since = time - kid.start - kid.long, flat = u < 1 ? -0.10 : 0.26 * Math.exp(-since * 11) * Math.cos(since * 26);
  const tint = lightOf(now), foot = onScreen(framing, at).at, tall = size * kid.size;
  spots.push({ kid, at: spot, size: tall });
  return [
    { cell: 'shade', at: foot, size: tall * 0.85, alpha: 0.5 / (1 + up * 2), far: far + 0.01 },
    { cell: u < 1 ? 'hop' : 'sit', at: spot, size: tall, squash: [1 + flat, 1 - flat], turn: u < 1 ? (kid.from[0] - kid.to[0]) * 0.14 * (1 - 2 * u) : 0, tint, far },
  ];
}

/** 1 コマ進めて、重ねる絵を、奥から順に返す */
export function snow(framing: Framing, now: Moment): Sprite[] {
  const time = performance.now() / 1000, step = Math.min(0.05, time - last), home = homeOf(now);
  last = time;
  spots = [];
  const pressed = press();
  if (!home) return [];
  const { at: seat, size: metre, far } = onScreen(framing, home), size = metre * LARGER, over = isPointed('snow');
  if (calm) {
    // 動きを減らす設定では、押すたびに 1 つ分太り、はちきれたら、群れが座っている
    for (let i = 0; i < pressed; i++) {
      if (kids.length) { [kids, fed] = [[], 0]; continue; }
      soundFX.playEgg('munch', { pan: side(seat[0]) });
      if (++fed > MEALS) { burst(time, home, seat[0]); for (const kid of kids) kid.start = -1e6; }
    }
    [big, target] = [1 + FATTER * fed, 1 + FATTER * fed];
  } else {
    for (let i = 0; i < pressed; i++) {
      if (fullAt) { if (time > fullAt) fullAt = Math.min(fullAt, time - HOLDS); continue; }
      if (fed + treats.length >= MEALS) continue;
      const at = Math.max(time, (treats.at(-1)?.at ?? 0) + 0.2);
      treats.push({ at, lands: at + FALLS, eaten: false, side: between(-0.14, 0.14) });
    }
    eat(time, seat[0]);
    speed += ((target - big) * (burstAt > time - 3 ? 26 : 190) - speed * (burstAt > time - 3 ? 7 : 11)) * step;
    big += speed * step;
    if (fullAt && time - fullAt > HOLDS) burst(time, home, seat[0]);
  }
  const holding = fullAt ? Math.min(1, Math.max(0, (time - fullAt) / HOLDS)) : 0;
  const chewing = time < chewsUntil, falling = treats.length > 0 && !chewing;
  const pose = (calm ? fed >= MEALS : fullAt && !chewing) ? 'full' : chewing ? 'chew' : falling || over ? 'open' : 'sit';
  // 指していないときも、たまに 1 度だけはねて、生きていると分かる。指すと、小刻みにはねる
  if (!calm && time > hopAt + (over && !fullAt ? 0.42 : 6.5) && !chewing && !falling && !fullAt) hopAt = time + (over ? 0 : between(0, 3));
  const u = (time - hopAt) / 0.36, up = u > 0 && u < 1 ? 4 * u * (1 - u) * (over ? 0.16 : 0.24) * big : 0;
  const flat = chewing ? 0.055 * Math.sin((time - chewsUntil) * 30) : u >= 1 && u < 2 ? 0.14 * Math.exp(-(u - 1) * 4) * Math.cos((u - 1) * 9) : 0.014 * Math.sin(now.clock * 2.1);
  const swell = 1 + 0.12 * holding * holding, tint = lightOf(now), look = size * big * swell / (pose === 'full' ? DRAWN_FAT : 1);
  const sprites: (Sprite & { far: number })[] = [
    { cell: 'shade', at: [seat[0], seat[1] + size * 0.02], size: size * big * 0.95, alpha: 0.55 / (1 + up), far: far + 0.01 },
    { cell: pose, at: [seat[0], seat[1] + up * size], size: look, squash: [1 + flat, 1 - flat], turn: holding * 0.045 * Math.sin(time * 46), tint, far },
  ];
  for (const { at, lands, side: aside } of treats) {
    const fall = (time - at) / (lands - at);
    if (fall > 0) sprites.push({ cell: 'treat', at: [seat[0] + aside * size * (1 - fall) / now.aspect, seat[1] + size * big * (0.36 + 1.5 * (1 - fall * fall))], size: size * 0.5 * Math.min(1, fall * 5), turn: aside * 9 * (1 - fall), tint, far: far - 0.01 });
  }
  const love = (time - heartAt) / 0.9;
  if (!calm && love > 0 && love < 1) sprites.push({ cell: 'heart', at: [seat[0] + 0.03 * size * Math.sin(love * 7), seat[1] + size * (big * 0.98 + 0.5 * love)], size: size * 0.30 * Math.min(1, love * 6), alpha: 1 - love ** 3, far: far - 0.02 });
  const fluff = (time - burstAt) / 1.1;
  if (!calm && fluff < 1) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.5, away = (1 - (1 - fluff) ** 3) * (0.35 + 0.09 * i);
      sprites.push({ cell: 'fluff', at: [seat[0] + Math.cos(a) * away * size * 1.5 / now.aspect, seat[1] + size * (0.62 + Math.sin(a) * away * 0.9 + 0.2 * fluff)], size: size * (0.75 + 0.9 * fluff) * (0.75 + 0.06 * i), turn: a + fluff * 0.5, alpha: 0.95 * (1 - fluff) ** 1.4, tint, far: far - 0.03 });
    }
  }
  kids = kids.filter(kid => {
    const seen = kidLook(kid, framing, now, time);
    if (seen) sprites.push(...seen);
    return seen;
  });
  if (pressed || kids.length || treats.length || chewing || fullAt || over || up || fluff < 1 || Math.abs(speed) > 0.01) keepDrawing();
  return sprites.sort((a, b) => b.far - a.far);
}

/** 押す所：体の真ん中 */
export function snowPin(framing: Framing, now: Moment): readonly [number, number] | null {
  const home = homeOf(now);
  if (!home) return null;
  const { at, size } = onScreen(framing, home);
  return [at[0], 1 - at[1] - size * LARGER * big * 0.42];
}
