import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { dice } from '../maths';

/**
 * 部屋の裏側の絵：紫の板に、桃色の線（配線）と、丸い端子、差しこみ口、下から上へ小さくなる網点。
 * 縦に 1 枚、横にも縦にもくり返せる
 */
export function backside() {
  const [w, h] = [512, 1024], board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d')!, cell = 32;
  pen.fillStyle = '#55244f'; pen.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += cell / 2) for (let x = (y / 16 % 2) * 8; x < w; x += cell / 2) { const k = 0.5 - 0.5 * Math.cos(y / h * Math.PI * 2), r = 5.4 * k ** 0.8; if (r < 0.7) continue; pen.fillStyle = 'rgb(62 24 62 / 0.75)'; for (const [a, b] of [[x, y], [x + w, y], [x, y + h]]) { pen.beginPath(); pen.arc(a, b, r, 0, 7); pen.fill(); } }
  // 配線：縦に進み、ときどき 45 度に折れて、隣の列へ移る
  const line = (points: [number, number][], wide: number, ink: string) => { pen.lineWidth = wide; pen.strokeStyle = ink; pen.lineJoin = pen.lineCap = 'round'; for (const dx of [-w, 0, w]) { pen.beginPath(); points.forEach(([x, y], i) => (i ? pen.lineTo(x + dx, y) : pen.moveTo(x + dx, y))); pen.stroke(); } }, pad = (x: number, y: number, r: number) => { for (const dx of [-w, 0, w]) { pen.fillStyle = '#c24a7a'; pen.beginPath(); pen.arc(x + dx, y, r, 0, 7); pen.fill(); pen.fillStyle = '#3e183e'; pen.beginPath(); pen.arc(x + dx, y, r * 0.42, 0, 7); pen.fill(); } };
  for (let i = 0; i < 9; i++) {
    let x = 28 + i * 56, y = -10; const points: [number, number][] = [[x, y]], ends = dice(i, 3) > 0.62;
    while (y < h + 10) { const run = 90 + dice(i, y, 1) * 190; y += run; points.push([x, y]); if (ends && y > 420 + 300 * dice(i, 9)) { pad(x, y, 11); break; } if (dice(i, y, 2) > 0.45) { const way = dice(i, y, 5) > 0.5 ? 28 : -28; x += way; y += 28; points.push([x, y]); } }
    if (!ends) points[points.length - 1] = [28 + i * 56, h + 10]; line(points, 7, '#3e183e'); line(points, 3.4, i % 3 ? '#8d3a68' : '#d95a86'); if (i % 2) pad(points[1][0], points[1][1], 9);
  }
  // 差しこみ口と、部品
  for (const [x, y, n] of [[150, 250, 4], [372, 640, 6], [250, 880, 3]] as const) { const wide = n * 24 + 22; pen.fillStyle = '#371537'; pen.beginPath(); pen.roundRect(x - wide / 2, y - 26, wide, 52, 9); pen.fill(); pen.strokeStyle = '#8d3a68'; pen.lineWidth = 3; pen.stroke(); for (let i = 0; i < n; i++) { pen.fillStyle = '#e9b063'; pen.beginPath(); pen.roundRect(x - wide / 2 + 16 + i * 24, y - 13, 12, 26, 4); pen.fill(); } }
  const one = new CanvasTexture(board); one.wrapS = one.wrapT = RepeatWrapping; one.colorSpace = SRGBColorSpace; one.minFilter = LinearMipmapLinearFilter; one.anisotropy = 8; return one;
}
