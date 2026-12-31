import { calm, isPointed, tell } from '../stage/egg';
import { beat, LIFE, type Cave, type Pen, type Seat } from './well-beast-acts';
import type { Ink } from './well-art';
import { BODY, dots, filled, GLOW, lampAt, meets, rock, ROWS, TILE, wideOf, type Box, type Dots } from './well-dots';
import { hillSeat } from './well-hill';
import { PLACES } from './well-murals';
import { depthOf } from './well-secret';

/**
 * 井戸に住む動物たちの、居場所と、描き方。だれがどの部屋にいて、何をしているかは well-beast-acts.ts、絵は well-beasts-water.ts と well-beasts-land.ts。
 * 景色と同じ升目に 1 ドットずつ書いて、部屋の壁と同じ明かりで照らす（well-cave.ts）。文章に隠れない所を選び、場所がない窓では出てこない。
 * 部屋を降りる間は 2 部屋が一緒に見えるので、6 部屋ぶんを 1 枚に持ち、見えている部屋だけを書き直す
 */

/** まわりを縁取る、いちばん暗い色。れんがの目地と混ざらないように、1 ドットだけ囲む */
const EDGE: Ink = [7, 5, 12];
/** 居場所が文章に隠れていないかを見直す間（秒）と、電話がひとりでに鳴る間・長さ */
const LOOK = 1.2, CALLS = 16, RINGS = 1.7;

type Part = Parameters<Pen['put']>[0][number];
/** 1 コマに描くもの。前のコマと同じなら、書き直さない */
interface Stroke { key: string; draw: (layer: Dots) => void }

const names = new WeakMap<readonly string[], number>();
let named = 0;
const nameOf = (rows: readonly string[]) => { let name = names.get(rows); if (name === undefined) names.set(rows, name = named++); return name; };

/** 部品を重ねて 1 匹にし、まわりを暗く縁取って、ろうそくに向いた端を明るくする */
function stamp(layer: Dots, parts: readonly Part[], pelt: Readonly<Record<string, Ink>>, x: number, y: number, floor: number, lamps: readonly (readonly [number, number])[], flip: boolean, glow: string, level: number) {
  const [w, h] = parts.reduce(([a, b], [rows, dx, dy]) => [Math.max(a, dx + rows[0].length), Math.max(b, dy + rows.length)], [0, 0]);
  const cells = new Array<string>((w + 2) * (h + 2)).fill('.'), at = (i: number, j: number) => cells[(j + 1) * (w + 2) + i + 1];
  for (const [rows, dx, dy] of parts) rows.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { const c = dx + i; cells[(dy + r + 1) * (w + 2) + (flip ? w - 1 - c : c) + 1] = row[i]; } });
  const sides = lamps.map(([lx, ly]) => {
    const [dx, dy] = [lx - x - w / 2, ly - y - h / 2], far = Math.hypot(dx, dy);
    return { i: Math.abs(dx) > far * 0.38 ? Math.sign(dx) : 0, j: Math.abs(dy) > far * 0.38 ? -Math.sign(dy) : 0, k: 0.62 / (1 + far * far * 0.0005) };
  });
  const full = (i: number, j: number) => i >= -1 && j >= -1 && i <= w && j <= h && at(i, j) !== '.';
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    const up = y + h - 1 - j, letter = at(i, j);
    if (up < 0 || up >= ROWS) continue;
    if (letter === '.') { if (full(i + 1, j) || full(i - 1, j) || full(i, j + 1) || full(i, j - 1)) layer.dot(x + i, floor + up, EDGE, BODY); continue; }
    const ink = pelt[letter];
    if (!ink) continue;
    if (glow.includes(letter)) { layer.dot(x + i, floor + up, ink, GLOW, level); continue; }
    let hot = 0;
    for (const side of sides) if ((side.i && !full(i + side.i, j)) || (side.j && !full(i, j + side.j))) hot += side.k;
    layer.dot(x + i, floor + up, ink.map(v => v * level + (v * 0.5 + 96) * Math.min(1, hot)) as [number, number, number], BODY);
  }
}

/** 部屋の形：床と天井の高さ、張り出した足場 */
function survey(n: number, wide: number, hill: (x: number) => number): Omit<Cave, 'taken'> {
  const solid = (x: number, ty: number) => rock(Math.floor(x / TILE), ty, n, wide), rows = Math.ceil(ROWS / TILE);
  const ledges: { from: number; to: number; y: number }[] = [];
  if (n < 5) for (const ty of [2, 7, 12, 17]) for (let x = 0, from = -1; x <= wide; x += TILE) {
    const stand = x < wide && solid(x, ty) && ty * TILE > 24 && [1, 2, 3].every(up => !solid(x, ty + up));
    if (stand && from < 0) from = x;
    if (!stand && from >= 0) { ledges.push({ from, to: x, y: (ty + 1) * TILE }); from = -1; }
  }
  return {
    n, wide, ledges,
    solid: (x, y) => n < 5 && solid(x, Math.floor(y / TILE)),
    floor(x) { if (n > 4) return hill(x); let ty = 0; while (ty < rows && solid(x, ty)) ty++; return ty * TILE; },
    roof(x) { let ty = rows; while (ty > 0 && solid(x, ty - 1)) ty--; return Math.min(ROWS, ty * TILE); },
  };
}

export function wellBeasts(gl: WebGL2RenderingContext, hill: (x: number) => number) {
  let layer: Dots | null = null, wide = 0, view = '', looked = -LOOK;
  const homes = new Map<number, (Seat | null)[]>(), caves = new Map<number, Omit<Cave, 'taken'>>(), shown = new Map<number, string>();
  const life = LIFE.map(make => make());
  tell('ring', '');

  /** 部屋の、文章とろうそくのある所 */
  function taken(n: number) {
    const all = filled(wide, PLACES[n]), hare = n > 4 ? hillSeat(wide, all, hill) : null;
    // 山の上の、花火を上げるうさぎの席は、空けておく
    if (hare) all.push({ x: hare.x - 3, y: hare.y, w: 22, h: 24 });
    for (let i = 0; i < 3; i++) { const lamp = lampAt(i, n, wide); if (lamp) all.push({ x: lamp[0] - 4, y: lamp[1] - 10, w: 8, h: 18 }); }
    return all;
  }
  /** 居場所を決める。前からいる所が空いていれば、動かない */
  function settle(n: number) {
    const cave = caves.get(n) ?? survey(n, wide, hill), solid = taken(n), before = homes.get(n), made: (Seat | null)[] = [];
    caves.set(n, cave);
    life[n].forEach((act, i) => {
      const old = before?.[i], others = made.flatMap(seat => (seat ? [seat.box] : []));
      made.push(old && !solid.some(one => meets(old.box, one, -3)) ? old : act.find({ ...cave, taken: [...solid, ...others] }));
    });
    homes.set(n, made);
  }

  return {
    /** 動物のいる所。見えないうさぎが、重ならないように使う */
    boxes: (n: number): Box[] => (homes.get(n) ?? []).flatMap(seat => (seat ? [seat.box] : [])),
    draw({ aspect, chapter, clock, pointer }: { aspect: number; chapter: number; clock: number; pointer: readonly [number, number] }) {
      const size = wideOf(aspect), seen = `${size} ${innerWidth} ${innerHeight} ${document.documentElement.lang}`;
      if (size !== wide || !layer) { layer?.drop(); [wide, layer] = [size, dots(gl, size, ROWS * PLACES.length)]; shown.clear(); }
      if (seen !== view) { view = seen; homes.clear(); caves.clear(); }
      // 動きを減らす設定では、時計が止まっているので、描き直すたびに確かめる
      const depth = depthOf(chapter), sheet = layer, near = Math.round(depth), again = calm || clock - looked > LOOK;
      if (again) looked = clock;
      const call = calm || near !== 4 ? -1 : beat(clock, CALLS, RINGS, 44), ring = call >= 0 || isPointed('phone');
      tell('ring', call >= 0 ? 'on' : '');
      for (const n of new Set([Math.floor(depth), Math.ceil(depth)])) {
        // 作品や記事の専用ページでは、章がないので、居場所を決め直さない
        if (document.getElementById(PLACES[n]) && (!homes.has(n) || (again && n === near))) settle(n);
        const strokes: Stroke[] = [], lamps = n > 4 ? [[wide / 2, ROWS * 3] as const] : [0, 1, 2].flatMap(i => { const lamp = lampAt(i, n, wide); return lamp ? [lamp] : []; }), floor = n * ROWS;
        const pen: Pen = {
          put(parts, pelt, x, y, { flip = false, glow = 'e', level = 1 } = {}) {
            const [i, j] = [Math.round(x), Math.round(y)];
            strokes.push({ key: `${i},${j},${flip ? 1 : 0}${glow}${level.toFixed(2)}:${parts.map(([rows, dx, dy]) => `${nameOf(rows)}@${dx},${dy}`).join()}`, draw: to => stamp(to, parts, pelt, i, j, floor, lamps, flip, glow, level) });
          },
          spark(x, y, ink, level = 1) { const [i, j] = [Math.round(x), Math.round(y)]; if (j >= 0 && j < ROWS && level > 0.03) strokes.push({ key: `${i},${j},${level.toFixed(2)}`, draw: to => to.dot(i, floor + j, ink, GLOW, level) }); },
          wood(x, y, ink) { const [i, j] = [Math.round(x), Math.round(y)]; strokes.push({ key: `${i},${j}`, draw: to => to.dot(i, floor + j, ink, BODY) }); },
        };
        const torch = n === near && (pointer[0] || pointer[1]) ? [(pointer[0] + 1) / 2 * wide, (pointer[1] + 1) / 2 * ROWS] as const : null, cave = caves.get(n);
        if (cave) homes.get(n)?.forEach((seat, i) => { if (seat) life[n][i].draw(pen, seat, { t: clock, torch, ring, cave }); });
        const key = strokes.map(one => one.key).join(';');
        if (shown.get(n) === key) continue;
        shown.set(n, key);
        sheet.clear(floor, ROWS);
        for (const one of strokes) one.draw(sheet);
        sheet.send(floor, ROWS);
      }
      return { beasts: sheet.texture };
    },
  };
}
