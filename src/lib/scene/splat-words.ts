import { art } from './splat-draw';

/** 壁にふくらむ題名 1 行。場所は、壁の上の px。up は、ふくらみ具合（0〜1） */
export interface Word { texture: WebGLTexture; x: number; y: number; w: number; h: number; up: number; from: Element }

/** 字ごとの、大きさ・上下・傾き。そろえすぎず、でも、同じ字がいつも同じ形になるように、並び順で決める */
const SIZE = [1.07, 0.90, 1.10, 0.84, 0.97, 1.03, 0.88], LIFT = [0.03, -0.055, 0.015, 0.06, -0.035, 0.03, -0.02], TURN = [-0.075, 0.06, -0.035, 0.085, -0.06, 0.03, 0.05];
const small = /[ァィゥェォッャュョぁぃぅぇぉっゃゅょ]/;

/** 題名の字を、1 字ずつ傾けて、絵にする。赤に字、緑に、黒いふちまでの形を入れる。高さは、シェーダーが、ぼかして作る */
export function cast(gl: WebGL2RenderingContext, from: Element, text: string, box: { x: number; y: number; w: number; h: number }, sharp: number, serial: number): Word {
  // 画面の 2 倍の細かさで作る（同じ細かさだと、画数の多い漢字の、すき間がつぶれる）。ぼかす段（シェーダーの word）も、2 倍を前提にしている
  const scale = sharp * 2;
  const style = getComputedStyle(from), px = parseFloat(style.fontSize) * scale, family = style.fontFamily, weight = style.fontWeight, latin = /^[\x20-\x7e]+$/.test(text), pad = px * 0.42, rim = px * 0.085, all = [...(latin ? text.toUpperCase() : text)];
  const board = document.createElement('canvas'), pen = board.getContext('2d')!, font = (k: number) => `${weight} ${px * k}px ${family}`; let run = 0;
  const seats = all.map((one, i) => { const n = i + serial * 3, k = SIZE[n % 7] * (small.test(one) ? 1.12 : 1); pen.font = font(k); const wide = one === ' ' ? px * 0.34 : pen.measureText(one).width * (latin ? 0.99 : 0.965), seat = { one, n, k, x: run + wide / 2 }; run += wide; return seat; }), fit = Math.min(1.14, (box.w * scale) / run);
  board.width = Math.ceil(run * fit + pad * 2); board.height = Math.ceil(px * 1.5 + pad); pen.fillStyle = '#000'; pen.fillRect(0, 0, board.width, board.height); pen.globalCompositeOperation = 'lighten'; pen.lineJoin = 'round'; pen.textAlign = 'center'; const mid = board.height / 2;
  for (const [ink, fat] of [['#f00', 0], ['#0f0', rim * 2]] as const) for (const { one, n, k, x } of seats) { pen.save(); pen.fillStyle = pen.strokeStyle = ink; pen.lineWidth = fat; pen.translate(pad + x * fit, mid + LIFT[n % 7] * px); pen.rotate(TURN[n % 7]); pen.transform(fit, 0, -0.15, 1, 0, 0); pen.font = font(k); const m = pen.measureText(one), drop = latin ? px * k * 0.36 : (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; if (fat) pen.strokeText(one, 0, small.test(one) ? px * 0.40 : drop); pen.fillText(one, 0, small.test(one) ? px * 0.40 : drop); pen.restore(); }
  const [w, h] = [board.width / scale, board.height / scale]; return { texture: art(gl, board, false), x: box.x + box.w / 2 - w / 2, y: box.y + box.h / 2 - h / 2, w, h, up: 0, from };
}
