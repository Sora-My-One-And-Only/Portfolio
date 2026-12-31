import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, UnsignedByteType } from 'three';
import type { Rect } from './tiles';

/** 部品の、版面の上での場所（px。root の左上から）。動いている最中や、縮めて隠している間でも、落ち着く所を返す */
export function boxOf(one: HTMLElement, root: HTMLElement) { let [left, top] = [0, 0]; for (let at: HTMLElement | null = one; at && at !== root; at = at.offsetParent as HTMLElement | null) { left += at.offsetLeft; top += at.offsetTop; } return { left, top, right: left + one.offsetWidth, bottom: top + one.offsetHeight, width: one.offsetWidth, height: one.offsetHeight }; }

/** 題名の部品（[data-line] が 1 行）を、同じ字・同じ場所のまま、壁に塗る絵にする。字の濃さだけの、1 色の絵。wide・high は、画面の大きさ（px） */
export function sign(title: HTMLElement, root: HTMLElement, wide: number, high: number, metre: number): { map: DataTexture; at: Rect } | null {
  const lines = [...title.querySelectorAll<HTMLElement>('[data-line]')].map(one => ({ text: one.textContent ?? '', box: boxOf(one, root), css: getComputedStyle(one) })).filter(one => one.box.width > 4); if (!lines.length) return null;
  const pad = 14, [x0, y0, x1, y1] = [Math.min(...lines.map(l => l.box.left)) - pad, Math.min(...lines.map(l => l.box.top)) - pad, Math.max(...lines.map(l => l.box.right)) + pad, Math.max(...lines.map(l => l.box.bottom)) + pad], k = Math.min(2, 4096 / (x1 - x0)), [w, h] = [Math.ceil((x1 - x0) * k / 4) * 4, Math.ceil((y1 - y0) * k)];
  const board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d', { willReadFrequently: true })!; pen.fillStyle = '#fff'; pen.textBaseline = 'alphabetic';
  for (const { text, box, css } of lines) {
    const size = parseFloat(css.fontSize) * k; pen.font = `${css.fontWeight} ${size}px ${css.fontFamily}`; pen.letterSpacing = css.letterSpacing === 'normal' ? '0px' : `${parseFloat(css.letterSpacing) * k}px`;
    const shown = css.textTransform === 'uppercase' ? text.toUpperCase() : text, m = pen.measureText(shown), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; pen.fillText(shown, (box.left - x0) * k, (box.top - y0) * k + (box.height * k - up - down) / 2 + up);
  }
  const from = pen.getImageData(0, 0, w, h).data, to = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) to[(h - 1 - y) * w + x] = from[(y * w + x) * 4 + 3]; board.width = 1;
  const map = new DataTexture(to, w, h, RedFormat, UnsignedByteType); map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true;
  const X = (x: number) => (x - wide / 2) / metre, Y = (y: number) => (high / 2 - y) / metre; return { map, at: { x0: X(x0), y0: Y(y1), x1: X(x1), y1: Y(y0) } };
}
