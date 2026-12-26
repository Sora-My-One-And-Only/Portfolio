import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import { ARM, BODY as TORSO, BODY_LEAP, BOW, BRUSH, BRUSH_DOWN, EAR, EAR_BENT, EYES, HEAD, INKS, MOTIFS, PAW, type Look } from './well-art';
import { BODY, clearing, filled, meets, PAINT, rock, ROWS, TILE, type Box, type Dots } from './well-dots';

/**
 * 井戸に住む、見えないうさぎ。壁の絵を描いた張本人。青い明かりが当たっている間だけ見え、見つかると、びっくりして固まる。
 * 押すと、その場で壁に 1 枚描いて見せ、足あとを残して、文章のない別の所へ逃げる
 */

/** 大きさ（ドット）と、絵を描く場所を合わせた広さ */
const WIDE = 16, HIGH = 23, STAGE: readonly [number, number] = [40, 25], ALONE: readonly [number, number] = [18, 25];
/** 1 跳びの幅・高さ・時間。びっくりしている時間・描く時間・得意になっている時間（秒） */
const STRIDE = 24, LIFT = 7, BEAT = 0.24, GASP = 0.34, STROKE = 1.7, PROUD = 1.0;
/** 火が青くなった瞬間に見つかって、逃げ出すまでの間（秒） */
const CAUGHT = 0.75;
/** 足あとが残る時間（秒）と、明かりが当たったとみなす近さ */
const TRACKS = 16, NEAR = 42;
/** 逃げる先。部屋の横と縦に対する割合 */
const HAUNTS: readonly (readonly [number, number])[] = [[0.22, 0.24], [0.8, 0.26], [0.78, 0.72], [0.2, 0.74], [0.5, 0.2]];

interface Spot { x: number; y: number; /** 絵を描く側 */ easel: -1 | 0 | 1; /** 足もとに何もないので、足場を描いて立つ */ perch: boolean }
export interface Drawn { rows: readonly string[]; x: number; y: number; flip: boolean }
interface Flight { from: readonly [number, number]; to: Spot; began: number; hops: number; left: number }

/** うさぎの姿を描く。(x, y) は足もとの左端。lift は頭の浮き、brush は筆の上げ下げ */
export function drawHare({ stamp }: Dots, x: number, y: number, { look = 'cross', lift = 0, bent = 0, leap = false, brush = 0, tip = 'g', side = 1 }: { look?: Look; lift?: number; /** 折れている耳（1 は右、2 は左、3 は両方） */ bent?: number; leap?: boolean; /** 1 は上げた筆、-1 は下ろした筆 */ brush?: number; tip?: string; side?: number } = {}) {
  const how = { kind: BODY }, head = y + 7 + lift;
  if (leap) stamp(BODY_LEAP, x, y + 1, how); else stamp(TORSO, x + 2, y, how);
  stamp(HEAD, x, head, how);
  const [left, right] = [bent & 2 ? EAR_BENT : EAR, bent & 1 ? EAR_BENT : EAR];
  stamp(left, x + 6 - left[0].length, head + 8, { ...how, flip: true });
  stamp(right, x + 10, head + 8, how);
  stamp(EYES[look], x + 2, head + 2, how);
  stamp(EYES[look], x + 9, head + 2, how);
  stamp(BOW, x + 4, head - 2, how);
  if (!brush) return;
  const flip = side < 0, at = (from: number, wide: number) => (flip ? x + WIDE - from - wide : x + from);
  stamp(brush > 0 ? BRUSH : BRUSH_DOWN, at(15, 7), brush > 0 ? y + 8 : y, { ...how, flip, swap: { p: tip } });
  stamp(brush > 0 ? ARM : [...ARM].reverse(), at(11, 6), y + 4, { ...how, flip });
}

/** walls は、部屋の壁に、はじめから描いてある絵の場所 */
export function hareAct(walls: (n: number) => readonly Box[]) {
  const pressed = poked('hare', 'brush', 'patter');
  let room = -1, spot: Spot | null = null, flight: Flight | null = null, haunt = 0, art = Math.floor(Math.random() * MOTIFS.length);
  let act: 'sit' | 'gasp' | 'paint' | 'glad' = 'sit', since = 0, seenAt = -1e6, lit = false, blink = 3, fold = 6, looked = 0, scrolled = -1;
  let at: [number, number] = [0, 0], runs = 0;
  let tracks: { x: number; y: number; born: number }[] = [];
  let sparks: { x: number; y: number; vx: number; vy: number; ink: string; born: number }[] = [];
  /** 部屋ごとに、押されて描いた絵 */
  const gallery = new Map<number, Drawn[]>();

  /** 次にいる所。壁の絵と重ならない所を先に探し、なければ、重なってもよいことにする */
  function find(n: number, wide: number, want: readonly [number, number]): Spot | null {
    const solid = filled(wide), drawn = drawings(n).map(boxOf);
    return seek([...solid, ...drawn, ...walls(n)], n, wide, want) ?? seek([...solid, ...drawn], n, wide, want) ?? seek(solid, n, wide, want);
  }
  function seek(taken: readonly Box[], n: number, wide: number, want: readonly [number, number]): Spot | null {
    const goal = [want[0] * wide, want[1] * ROWS] as const;
    // 足もとが岩なら、そこを選びやすく。岩や水の中には、立たせない
    const footing = (x: number, y: number) => {
      if (y < 30) return null;
      const under = [2, 8, 14].every(dx => rock(Math.floor((x + dx) / TILE), y / TILE - 1, n, wide)), inside = [2, 14].some(dx => [4, 18].some(dy => rock(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE), n, wide)));
      return y % TILE === 0 && under && !inside ? -30 : inside ? 40 : 0;
    };
    const standing = (x: number, y: number) => footing(x, y) === -30;
    const right = goal[0] < wide / 2, shift = right ? 1 : STAGE[0] - WIDE - 1;
    const wideSpot = clearing(taken, wide, STAGE, goal, (x, y) => footing(x + shift, y));
    if (wideSpot) return { x: wideSpot.x + shift, y: wideSpot.y, easel: right ? 1 : -1, perch: !standing(wideSpot.x + shift, wideSpot.y) };
    const small = clearing(taken, wide, ALONE, goal, (x, y) => footing(x + 1, y));
    return small && { x: small.x + 1, y: small.y, easel: 0, perch: !standing(small.x + 1, small.y) };
  }
  const drawings = (n: number) => gallery.get(n) ?? [];
  const canvasOf = ({ x, y, easel }: Spot, rows: readonly string[]): Drawn => ({ rows, x: easel > 0 ? x + WIDE + 6 : x - 6 - rows[0].length, y: y + 4, flip: false });
  const boxOf = ({ x, y, rows }: Drawn): Box => ({ x, y, w: rows[0].length, h: rows.length });

  function go(to: Spot, now: number) {
    const far = Math.hypot(to.x - at[0], to.y - at[1]);
    if (calm || far < 3) { at = [to.x, to.y]; flight = null; }
    else flight = { from: [...at], to, began: now, hops: Math.max(1, Math.round(far / STRIDE)), left: 0 };
    spot = to;
    act = 'sit';
  }

  return {
    drawings,
    /** 明かりが替わった所から、逃げていく。from は、火を付けたろうそくの場所 */
    flee(from: readonly [number, number], n: number, wide: number, now: number) {
      room = n;
      const right = from[0] < wide / 2;
      tracks = [];
      flight = null;
      act = 'sit';
      at = [from[0] + (right ? 9 : -9 - WIDE), Math.max(32, from[1] - 16)];
      spot = { x: at[0], y: at[1], easel: 0, perch: true };
      runs = calm ? now : now + CAUGHT;
    },
    /** いまの場所（真ん中）。見えていないときは null */
    middle: (): [number, number] | null => (spot ? [at[0] + WIDE / 2, at[1] + 11] : null),
    /** torch は、明かりの真ん中（ドット）。描いた絵が変わったら true を返す */
    step(layer: Dots, n: number, wide: number, now: number, delta: number, torch: readonly [number, number]): boolean {
      const fresh = pressed();
      let changed = false;
      if (runs && n === room && now >= runs) {
        runs = 0;
        const next = find(n, wide, [at[0] < wide / 2 ? 0.74 : 0.26, 0.26]);
        if (next) { go(next, now); if (!calm) soundFX.playEgg('patter', { level: 0.8, pan: at[0] / wide * 1.2 - 0.6 }); } else spot = null;
      }
      if (n !== room) {
        runs = 0;
        // 部屋を降りると、先まわりして、上から跳ねて降りてくる
        room = n;
        tracks = [];
        flight = null;
        act = 'sit';
        spot = find(n, wide, HAUNTS[n % HAUNTS.length]);
        if (spot) { const to = spot; at = [to.x, ROWS + 4]; go(to, now); }
      } else if (now - looked > 0.3 && act === 'sit' && !flight && !runs) {
        // 文章が流れてきて、いまの所が隠れたら、空いている所へ移る
        looked = now;
        if (scrollY !== scrolled || !spot) {
          scrolled = scrollY;
          const here = spot && { x: spot.x, y: spot.y, w: WIDE, h: HIGH };
          if (!here || filled(wide).some(one => meets(here, one, -3))) {
            const next = find(n, wide, spot ? [spot.x / wide, spot.y / ROWS] : HAUNTS[n % HAUNTS.length]);
            if (next && !spot) at = [next.x, next.y];
            if (next) go(next, now); else spot = null;
          }
        }
      }
      tracks = tracks.filter(one => now - one.born < TRACKS);
      for (const one of tracks) layer.stamp(PAW, one.x, one.y, { kind: PAINT, level: 0.75 * Math.min(1, (TRACKS - now + one.born) / 5) });
      if (!spot) return changed;

      let leap = false, lift = 0;
      if (flight) {
        const t = (now - flight.began) / (BEAT * flight.hops), whole = Math.min(flight.hops, Math.floor(t * flight.hops)), { from, to } = flight;
        const along = (k: number): [number, number] => [from[0] + (to.x - from[0]) * k, from[1] + (to.y - from[1]) * k];
        for (; flight.left < whole; flight.left++) { const [x, y] = along((flight.left + 1) / flight.hops); tracks.push({ x: x + 5, y: y - 1, born: now }); }
        if (t >= 1) { at = [to.x, to.y]; flight = null; if (act === 'sit') since = now; } else {
          const [x, y] = along(t), hop = Math.sin(Math.PI * (t * flight.hops % 1));
          at = [Math.round(x), Math.round(y + LIFT * hop)];
          leap = true;
        }
      }

      const near = Math.hypot(torch[0] - at[0] - WIDE / 2, torch[1] - at[1] - 11) < NEAR, over = isPointed('hare');
      if ((near || over) && !lit) seenAt = now;
      lit = near || over;
      if (fresh && !flight && !runs && act === 'sit') {
        [act, since] = ['gasp', now];
        soundFX.playEgg('brush', { pan: at[0] / wide * 1.2 - 0.6, wait: calm ? 0 : GASP });
        if (!calm) for (let i = 0; i < 9; i++) sparks.push({ x: at[0] + WIDE / 2, y: at[1] + 12, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 34, ink: 'gcmya'[i % 5], born: now });
        if (spot.easel) {
          const piece = canvasOf(spot, MOTIFS[art++ % MOTIFS.length]), all = drawings(n).filter(one => !meets(boxOf(one), boxOf(piece)));
          gallery.set(n, [...all, piece]);
          changed = true;
        }
      }

      const age = now - since;
      let look: Look = 'cross', brush = 0, bent = 0, tip = 'g';
      const mine = spot.easel ? drawings(n).at(-1) : undefined;
      if (act === 'gasp') {
        look = 'wide';
        lift = age < GASP * 0.5 ? 2 : 1;
        if (age > GASP || calm) [act, since] = ['paint', now];
      } else if (act === 'paint') {
        const t = calm ? 1 : age / STROKE;
        brush = Math.floor(now * 7) % 2 ? 1 : -1;
        if (mine) tip = pour(layer, mine, t);
        lift = Math.floor(now * 3.5) % 2;
        if (t >= 1) { [act, since] = ['glad', now]; changed = true; }
      } else if (act === 'glad') {
        look = 'glad';
        at[1] = spot.y + (calm ? 0 : Math.round(4 * Math.abs(Math.sin(age * 9)) * Math.max(0, 1 - age / PROUD)));
        if (age > PROUD) {
          at[1] = spot.y;
          haunt++;
          const next = find(n, wide, HAUNTS[(n + haunt) % HAUNTS.length]);
          if (next && !calm) { go(next, now); soundFX.playEgg('patter', { level: 0.8, pan: at[0] / wide * 1.2 - 0.6 }); }
          act = 'sit';
        }
      } else if (runs) { look = 'wide'; lift = 1; } else if (!flight) {
        // 見られていない間は、こっそり描き続けている。明かりが当たると、固まる
        if (!lit && spot.easel) { brush = Math.floor(now * 2.4) % 2 ? 1 : -1; tip = 'gcmya'[Math.floor(now / 2.4) % 5]; } else if (now - seenAt < 0.55) { look = 'wide'; lift = 1; } else {
          if (now > blink + 0.14) blink = now + 1.8 + Math.random() * 3;
          if (now > fold + 1.4) fold = now + 3 + Math.random() * 4;
          if (now > blink) look = 'shut';
          if (over) lift = 1; else if (now > fold) bent = 1;
        }
      }
      if (act !== 'sit' || flight || runs || lit) keepDrawing();

      if (spot.perch && !flight) for (let i = -2; i < WIDE + 2; i++) { layer.dot(spot.x + i, spot.y - 1, INKS.c); if (i % 3 === 0) layer.dot(spot.x + i, spot.y - 2, INKS.c); }
      drawHare(layer, at[0], at[1], { look, lift, bent: leap ? 3 : bent, leap, brush: leap ? 0 : brush, tip, side: spot.easel || 1 });
      sparks = sparks.filter(one => now - one.born < 0.8);
      for (const one of sparks) {
        one.vy -= 120 * delta;
        one.x += one.vx * delta; one.y += one.vy * delta;
        layer.dot(one.x, one.y, INKS[one.ink]);
      }
      return changed;
    },
    /** 描きかけの絵は、まだ壁に写さない */
    finished: (n: number) => (act === 'gasp' || act === 'paint' ? drawings(n).slice(0, -1) : drawings(n)),
  };
}

/** 絵を、左から右へ、t の分だけ描く。いま塗っている色を返す */
function pour(layer: Dots, { rows, x, y }: Drawn, t: number) {
  const all = rows.flatMap((row, r) => [...row].map((ink, i) => ({ ink, i, up: rows.length - 1 - r })).filter(({ ink }) => INKS[ink])).sort((a, b) => a.i + a.up * 0.25 - b.i - b.up * 0.25);
  const done = Math.min(all.length, Math.ceil(all.length * t));
  for (const { ink, i, up } of all.slice(0, done)) layer.dot(x + i, y + up, INKS[ink]);
  return all[Math.max(0, done - 1)].ink;
}
