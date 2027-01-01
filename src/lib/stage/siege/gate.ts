import { CanvasTexture, LinearMipmapLinearFilter, NoColorSpace } from 'three';

const SIZE = typeof document === 'undefined' ? 192 : 512;
export type Point = [number, number];
/** 多角形の広さ */
export const spread = (poly: Point[]) => Math.abs(poly.reduce((sum, [x, y], i) => { const [u, v] = poly[(i + 1) % poly.length]; return sum + x * v - u * y; }, 0)) / 2;
/** 光の入る面の絵。白い所から日が入る。cx・cy は真ん中（m）、wide・high は、絵 1 枚分の大きさ（m） */
export function gate(sharp: number, [cx, cy]: Point, [wide, high]: Point) {
  const canvas = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), pen = (canvas.width = canvas.height = SIZE, canvas.getContext('2d')!), map = new CanvasTexture(canvas); map.colorSpace = NoColorSpace; map.anisotropy = sharp; map.minFilter = LinearMipmapLinearFilter;
  const x = (v: number) => ((v - cx) / wide + 0.5) * SIZE, y = (v: number) => (0.5 - (v - cy) / high) * SIZE; pen.fillRect(0, 0, SIZE, SIZE);
  return {
    map, centre: [cx, cy] as Point, size: [wide, high] as Point, /** 開いている割合 */ open: 0,
    begin() { pen.globalAlpha = 1; pen.fillStyle = '#000'; pen.fillRect(0, 0, SIZE, SIZE); },
    /** 多角形を塗る。lit は、明るさ（0〜1） */
    fill(poly: Point[], lit: number, alpha = 1) { if (alpha <= 0) return; pen.globalAlpha = alpha; const v = Math.round(lit * 255); pen.fillStyle = `rgb(${v} ${v} ${v})`; pen.beginPath(); poly.forEach(([a, b], i) => (i ? pen.lineTo(x(a), y(b)) : pen.moveTo(x(a), y(b)))); pen.closePath(); pen.fill(); // となりどうしの間に、細い線が残らないように、ふちも塗る
      pen.strokeStyle = pen.fillStyle; pen.lineWidth = 1.6; pen.stroke(); },
    /** 細い線（焼き切った跡など） */
    line(way: Point[], width: number, lit: number) { pen.globalAlpha = 1; const v = Math.round(lit * 255); pen.strokeStyle = `rgb(${v} ${v} ${v})`; pen.lineWidth = width / wide * SIZE; pen.beginPath(); way.forEach(([a, b], i) => (i ? pen.lineTo(x(a), y(b)) : pen.moveTo(x(a), y(b)))); pen.stroke(); },
    /** やわらかい影（外を通りすぎる人など） */
    blur(at: Point, r: Point, alpha: number) { pen.save(); pen.globalAlpha = alpha; pen.translate(x(at[0]), y(at[1])); pen.scale(r[0] / wide * SIZE, r[1] / high * SIZE); const tone = pen.createRadialGradient(0, 0, 0.55, 0, 0, 1); tone.addColorStop(0, '#000'); tone.addColorStop(1, 'rgb(0 0 0 / 0)'); pen.fillStyle = tone; pen.fillRect(-1, -1, 2, 2); pen.restore(); },
    end(open: number) { this.open = Math.max(0, open) / (wide * high); map.needsUpdate = true; },
  };
}
export type Gate = ReturnType<typeof gate>;
