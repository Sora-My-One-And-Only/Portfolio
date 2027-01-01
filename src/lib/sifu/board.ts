import { frontArticles } from '../../content/front-page';

/** 線索の板に貼る写真の大きさ（m）。もとの絵と同じ比 */
export const PRINT = { wide: 2.5, high: 2.5 * 620 / 1920 };
const dice = (n: number) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v) - 0.5; };
/** 1 段に並べる枚数 */
export const ACROSS = 3;
const MANY = frontArticles('sifu').length, LAST = Math.ceil(MANY / ACROSS) - 1;
/** 写真の、板の上の場所（m）と傾き（ラジアン）。記事の数だけ。折り返しながら続くので、次の写真は、いつも隣にある */
export const PRINTS = Array.from({ length: MANY }, (_, i) => { const row = Math.floor(i / ACROSS), k = i % ACROSS, col = row % 2 ? ACROSS - 1 - k : k; return { x: (col - (ACROSS - 1) / 2) * 2.92 + dice(i) * 0.26 + (row - LAST / 2) * 0.22, y: (LAST / 2 - row) * 1.36 + dice(i + 20) * 0.16, tilt: dice(i + 40) * 0.10 }; });
/** いま見ている所から、板をずらしたとき、真ん中にいちばん近い写真。unit は、1 m が何 px に見えているか */
export function nearest(now: number, [dx, dy]: [number, number], unit: number) {
  const x = PRINTS[now].x - dx / unit, y = PRINTS[now].y + dy / unit; let best = now, far = Infinity;
  PRINTS.forEach((one, i) => { const d = Math.hypot((one.x - x) * 0.7, one.y - y) + (i === now ? 0.18 : 0); if (d < far) { far = d; best = i; } }); return best;
}
/** 場面が書く、いまの見え方：1 m が何 px か */
export const board = { unit: 250 };
