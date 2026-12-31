import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { INKS } from './well-art';
import { dots, filled, GLOW, lampAt, meets, ROWS, wideOf, type Box, type Dots } from './well-dots';
import { hareAct } from './well-hare';
import { hillAct, hillOf } from './well-hill';
import { drawMurals } from './well-murals';
import type { Baker, Moment } from './runner';

/**
 * ANIMAL WELL の彩蛋：ろうそくを押すと、火が青くなる。青い明かりの中でだけ、壁の絵と、それを描いた見えないうさぎが見える
 * （絵は well-murals.ts、うさぎは well-hare.ts、井戸の外で花火を見ているのは well-hill.ts）。
 * ふだんの画面は変えない。うさぎと絵は、景色と同じ升目に 1 ドットずつ書いて（well-dots.ts）、シェーダーに渡す
 */

/** 火が消えている時間と、隣のろうそくへ移るまでの間（秒） */
const DARK = 0.3, SPREAD = 0.16;
/** ふだんの火が、ひとりでに一瞬だけ青くなるまでの間（秒）と、その長さ */
const HINT: readonly [number, number] = [13, 22], FLICKER = 1.3;
const ROOMS = 6;

interface Wick { /** 炎の高さ */ high: number; /** 青さ */ blue: number; /** 吹き消された時刻 */ out: number; to: number }

/** beasts は、その部屋の、ほんものの動物のいる所 */
export function wellSecret(gl: WebGL2RenderingContext, noise: (x: number, y: number) => number, beasts: (n: number) => readonly Box[]): Baker & { uniforms: () => Shown; pins: () => Record<string, readonly [number, number]> } {
  const lamps = [0, 1, 2].map(i => poked(`wick-${i}`, 'snuff', 'glow', 'kindle')), hill = hillAct(hillOf(noise)), murals = new Map<number, Box[]>(), hare = hareAct(n => [...(murals.get(n) ?? []), ...beasts(n)]);
  const wicks: Wick[] = lamps.map(() => ({ high: 1, blue: 0, out: -1e6, to: 0 }));
  let paint: Dots | null = null, actors: Dots | null = null, wide = 0, view = '';
  let on = false, black = 0, room = 0, chapter = 0, busy = true, last = 0, hint = 0, hinting = -1;
  let torch: [number, number] = [0, 0], touch: [number, number] | null = null, flare: readonly number[] = [0, 0, 0];
  let smoke: { x: number; y: number; born: number }[] = [];
  tell('blacklight', '');

  // 指で触る端末では、最後に触った所を照らす。動きを減らす設定では、明かりを動かしたときだけ描き直す
  const aim = (event: PointerEvent) => {
    // 世界を出ると、景色は描けなくなる。そこで、見張りもやめる
    if (gl.isContextLost()) { removeEventListener('pointerdown', aim); removeEventListener('pointermove', aim); return; }
    touch = event.pointerType === 'mouse' ? null : [event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2];
    if (on) keepDrawing();
  };
  addEventListener('pointerdown', aim, { passive: true });
  addEventListener('pointermove', aim, { passive: true });

  function wall(n: number) {
    if (!paint) return;
    paint.clear(n * ROWS, ROWS);
    murals.set(n, drawMurals(paint, n));
    for (const { rows, x, y } of hare.finished(n)) paint.stamp(rows, x, y + n * ROWS);
    paint.send(n * ROWS, ROWS);
  }

  function press(i: number, now: number) {
    on = !on;
    tell('blacklight', on ? 'on' : '');
    const from = lampAt(i, room, wide) ?? [wide / 2, 90];
    wicks.forEach((wick, k) => { wick.out = now + (calm ? -9 : Math.abs(k - i) * SPREAD); wick.to = on ? 1 : 0; });
    const pan = from[0] / wide * 1.2 - 0.6;
    soundFX.playEgg('snuff', { pan });
    soundFX.playEgg(on ? 'glow' : 'kindle', { pan, wait: DARK });
    if (!calm) for (let k = 0; k < 5; k++) smoke.push({ x: from[0] + (Math.random() - 0.5) * 2, y: from[1] + 3, born: now + k * 0.07 });
    if (on) hare.flee(from, room, wide, now + (calm ? 0 : DARK));
    keepDrawing();
  }

  /** 火の高さと青さ。吹き消されて、少し暗くなってから、新しい色でともる */
  function burn(wick: Wick, i: number, now: number) {
    const age = now - wick.out, over = isPointed(`wick-${i}`) ? 1.45 : 1;
    if (age > DARK) wick.blue = wick.to;
    const lit = age < 0 ? 1 : age < DARK ? Math.max(0, 1 - age / 0.09) : Math.min(1, (age - DARK) / 0.2) * (1 + 0.6 * Math.max(0, 1 - (age - DARK) / 0.5));
    wick.high += (lit * over - wick.high) * (calm || age < 0.6 ? 1 : 0.25);
  }

  return {
    ready: () => true,
    draw(_, moment: Moment) {
      const now = performance.now() / 1000, delta = Math.min(0.1, last ? now - last : 0.016), size = wideOf(moment.aspect), seen = `${size} ${innerWidth} ${innerHeight}`;
      last = now;
      if (size !== wide || !paint || !actors) {
        paint?.drop(); actors?.drop();
        [wide, paint, actors] = [size, dots(gl, size, ROWS * ROOMS), dots(gl, size, ROWS)];
      }
      if (seen !== view) { view = seen; murals.clear(); }
      chapter = moment.chapter;
      const here = Math.min(5, Math.max(0, Math.floor(chapter + 0.02))), home = moment.aside < 0.5 && document.getElementById('top') !== null;
      if (here !== room) { room = here; if (room < 5) lead(); }
      lamps.forEach((fresh, i) => { if (fresh() % 2 && lampAt(i, room, wide)) press(i, now); });
      wicks.forEach((wick, i) => burn(wick, i, now));

      // ふだんの火も、ときどき、どれか 1 つが一瞬だけ青くなる
      if (!on && !calm && room < 5 && home) {
        if (hinting < 0 || hint < now - FLICKER) { hint = now + HINT[0] + Math.random() * (HINT[1] - HINT[0]); hinting = Math.floor(Math.random() * 3); }
        const t = (now - hint) / FLICKER;
        if (t > 0 && t < 1 && wicks[hinting].to === 0) wicks[hinting].blue = Math.min(1, Math.sin(Math.PI * t) * 1.5);
      }

      const goal = on ? 1 : 0, wait = wicks.some(({ out }) => now - out < DARK);
      if (!wait || goal < black) black = calm ? goal : black + (goal - black) * (1 - Math.exp(-delta / (wait ? 0.06 : 0.24)));
      if (Math.abs(goal - black) < 0.004) black = goal;
      const glow = black > 0 || wicks.some(({ blue }) => blue > 0);
      if (glow && home && !murals.has(room)) wall(room);

      // 明かりは、マウスか、最後に触った所。キーボードでうさぎを選んだときは、うさぎを照らす
      const found = room > 4 ? hill.middle() : hare.middle(), mouse = touch ?? moment.pointer;
      const goto = found && isPointed(room > 4 ? 'hill' : 'hare') ? [found[0] / wide * 2 - 1, found[1] / ROWS * 2 - 1] : mouse, chase = calm || !touch ? 1 : 1 - Math.exp(-delta / 0.12);
      torch = [torch[0] + (goto[0] - torch[0]) * chase, torch[1] + (goto[1] - torch[1]) * chase];

      flare = [0, 0, 0];
      smoke = smoke.filter(({ born }) => now - born < 0.9);
      const act = home && (room > 4 || on || black > 0.05);
      if (act || smoke.length || busy) {
        actors.clear();
        const spot = [(torch[0] + 1) / 2 * wide, (torch[1] + 1) / 2 * ROWS] as const;
        if (act && room > 4) flare = hill.step(actors, wide, now);
        else if (act && hare.step(actors, room, wide, now, delta, spot)) wall(room);
        for (const { x, y, born } of smoke) { const t = now - born; if (t > 0) actors.dot(x + Math.sin(t * 7 + x) * 2 * t, y + 16 * t, INKS.s, GLOW, 0.42 * (1 - t / 0.9)); }
        actors.send();
        busy = act || smoke.length > 0;
      }
      if (Math.abs(goal - black) > 0 || wait || smoke.length) keepDrawing();
      return { paint: paint.texture, actors: actors.texture };
    },
    uniforms: () => ({ black, stage: room, torch, wick: wicks.map(({ high }) => high), blue: wicks.map(({ blue }) => blue), flare }),
    pins() {
      if (!wide) return {};
      const drop = depthOf(chapter), spots: Record<string, readonly [number, number]> = {};
      const seat = (at: readonly [number, number] | null, n: number) => (at ? [at[0] / wide, 1 - at[1] / ROWS - drop + n] as const : [-1, -1] as const);
      for (let i = 0; i < 3; i++) { const lamp = lampAt(i, room, wide); spots[`wick-${i}`] = seat(lamp && [lamp[0], lamp[1] - 1], room); }
      if (room > 4) spots.hill = seat(hill.middle(), 5); else spots.hare = seat(on ? hare.middle() : null, room);
      return spots;
    },
  };

  /** Tab で着けるのは、部屋ごとに 1 本だけ。文章に隠れていないものを選ぶ */
  function lead() {
    const boxes = filled(wide), all = [2, 0, 1].filter(i => lampAt(i, room, wide));
    const free = all.find(i => { const [x, y] = lampAt(i, room, wide)!; return !boxes.some(one => meets({ x: x - 3, y: y - 7, w: 6, h: 14 }, one)); });
    tell('wick', String(free ?? all[0]));
  }
}

/** 部屋の中では止まり、章の変わり目で、次の部屋へ一気に降りる。降りた部屋の数 */
export function depthOf(chapter: number) {
  const trip = Math.max(0, chapter - 0.45), step = Math.min(1, Math.max(0, (trip % 1 - 0.2) / 0.6));
  if (chapter <= 4.4) return Math.floor(trip) + step * step * (3 - 2 * step);
  // お礼の章は、いちばん下でも途中までしか進まないので、そこで降りきるようにする
  const end = Math.min(1, Math.max(0, (chapter - 4.68) / 0.29));
  return 4 + end * end * (3 - 2 * end);
}

export interface Shown { black: number; stage: number; torch: readonly number[]; wick: readonly number[]; blue: readonly number[]; flare: readonly number[] }
