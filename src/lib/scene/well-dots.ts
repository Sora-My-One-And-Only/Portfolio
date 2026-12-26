import { INKS, type Ink } from './well-art';

/** 縦の升目の数と、岩の升の 1 辺（well-cave.ts のシェーダーとそろえる） */
export const ROWS = 180, TILE = 8;
/** 部屋の横の升目の数 */
export const wideOf = (aspect: number) => Math.floor(ROWS * aspect / TILE + 0.5) * TILE;

/** 1 ドットの見え方。濃さの欄に入れて、シェーダーに渡す：壁の塗料とうさぎの体は、青い明かりの中でだけ見え、GLOW は自分で光る */
export const PAINT = 64, BODY = 160, GLOW = 255;

export interface Stamp { flip?: boolean; kind?: number; level?: number; swap?: Record<string, string> }

/** 1 ドットずつ書ける、絵の層。y は、下から上へ数える */
export function dots(gl: WebGL2RenderingContext, wide: number, high: number) {
  const data = new Uint8Array(wide * high * 4), texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, high, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, name, value);

  const made = {
    wide, texture,
    dot(x: number, y: number, ink: Ink, kind = PAINT, level = 1) {
      const [i, j] = [Math.round(x), Math.round(y)];
      if (i < 0 || j < 0 || i >= wide || j >= high) return;
      const at = (j * wide + i) * 4;
      for (let k = 0; k < 3; k++) data[at + k] = Math.min(255, ink[k] * level);
      data[at + 3] = kind;
    },
    /** ドット絵を置く。(x, y) は、絵の左下 */
    stamp(rows: readonly string[], x: number, y: number, { flip, kind, level, swap }: Stamp = {}) {
      rows.forEach((row, r) => [...row].forEach((letter, i) => {
        const ink = INKS[swap?.[letter] ?? letter];
        if (ink) made.dot(x + (flip ? row.length - 1 - i : i), y + rows.length - 1 - r, ink, kind, level);
      }));
    },
    clear(from = 0, rows = high) { data.fill(0, from * wide * 4, (from + rows) * wide * 4); },
    send(from = 0, rows = high) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, from, wide, rows, gl.RGBA, gl.UNSIGNED_BYTE, data, from * wide * 4);
    },
    drop() { gl.deleteTexture(texture); },
  };
  return made;
}
export type Dots = ReturnType<typeof dots>;

/* ---- シェーダーと同じ、部屋の形 ---- */
const fract = (v: number) => v - Math.floor(v);
/** kit.ts の hash と同じ乱数 */
export function hash(x: number, y: number) {
  const a = fract(x * 0.1031), b = fract(y * 0.1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + b + 2 * d) * (a + d));
}

/** その升が岩か（well-cave.ts の rock と同じ） */
export function rock(tx: number, ty: number, n: number, wide: number) {
  const cols = Math.floor(wide / TILE), rows = ROWS / TILE, cut = (span: number, v: number, seed: number, of: number) => Math.floor(of * hash(Math.floor(v / span), n * 7 + seed));
  if (ty >= rows - 1 - cut(2, tx, 1, 3.2) || ty < 2 + cut(3, tx, 2, 2.6) || tx < 1 + cut(2, ty, 3, 2.6) || tx >= cols - 1 - cut(2, ty, 4, 2.6)) return true;
  const k = hash(Math.floor(ty / 5), n * 11 + 5);
  if (ty % 5 !== 2 || k <= 0.4) return false;
  const reach = 3 + Math.floor(4 * fract(k * 17));
  return fract(k * 5) > 0.5 ? tx < reach : tx >= cols - reach;
}

/** ろうそくの場所（ない所は null）。表紙の天井と、狭い画面の天井にはない */
export function lampAt(i: number, n: number, wide: number): [number, number] | null {
  if (n > 4 || (i > 1 && (n < 1 || wide < 180))) return null;
  const k = hash(i, n + 31);
  return [i < 1 ? 34 + 12 * k : i < 2 ? wide - 34 - 12 * k : wide * (0.42 + 0.2 * k), i < 2 ? 74 + 44 * k : 144];
}

/* ---- 文章のない所を探す ---- */
export interface Box { x: number; y: number; w: number; h: number }
const SOLID = '.wl-header > *, .wl-cover-mark, .wl-cover p canvas, .wl-box, .wl-bag li, .wl-mural, .wl-works > header > *, .wl-analysis > header > *, .wl-shelves li, .wl-phone, .wl-ending h2, .wl-eggs, .wl-ending .world-actions, .wl-ending .world-colophon, .wl-egg';
/** 標志の画布の、まわりの何も描いていない余白（横と縦） */
const MARGIN = [0.15, 0.09] as const;

/** 文章や部品のある所（ドット）。room を渡すと、その章が画面にちょうど収まったときの場所で測る */
export function filled(wide: number, room?: string): Box[] {
  const [across, down] = [innerWidth, innerHeight], section = room ? document.getElementById(room) : null, up = section?.getBoundingClientRect().top ?? 0;
  const boxes: Box[] = [];
  for (const one of document.querySelectorAll<HTMLElement>(SOLID)) {
    const home = one.closest('section');
    if (section && home && home !== section) continue;
    const at = one.getBoundingClientRect(), lift = home ? up : 0, [sx, sy] = one.matches('.wl-cover-mark') ? MARGIN : [0, 0];
    if (!at.width || at.bottom - lift < 0 || at.top - lift > down) continue;
    boxes.push({ x: (at.left + sx * at.width) / across * wide, y: (1 - (at.bottom - lift - sy * at.height) / down) * ROWS, w: at.width * (1 - 2 * sx) / across * wide, h: at.height * (1 - 2 * sy) / down * ROWS });
  }
  return boxes;
}

export const meets = (a: Box, b: Box, gap = 0) => a.x < b.x + b.w + gap && a.x + a.w > b.x - gap && a.y < b.y + b.h + gap && a.y + a.h > b.y - gap;

/** 空いている所のうち、いちばん want（真ん中の場所）に近い、w × h の場所。cost は、場所ごとの好み（null なら、そこは使わない） */
export function clearing(taken: readonly Box[], wide: number, [w, h]: readonly [number, number], want: readonly [number, number], cost: (x: number, y: number) => number | null = () => 0): Box | null {
  let best: Box | null = null, least = Infinity;
  for (let y = 4; y + h < ROWS - 2; y += 4) for (let x = 8; x + w < wide - 7; x += 4) {
    const box = { x, y, w, h };
    if (taken.some(one => meets(box, one, 2))) continue;
    const more = cost(x, y);
    if (more === null) continue;
    const far = Math.hypot(x + w / 2 - want[0], y + h / 2 - want[1]) + more;
    if (far < least) [best, least] = [box, far];
  }
  return best;
}
