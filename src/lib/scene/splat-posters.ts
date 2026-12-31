import { bars, blot, head, scrawl, wordWide } from './splat-glyphs';

const board = (w: number, h: number) => { const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }); return { canvas, pen: canvas.getContext('2d')! }; };
const grey = (v: number) => { const n = Math.round(v * 255); return `rgb(${n} ${n} ${n})`; };

/** 壁に貼り重ねた、刷りの色が抜けた海報。壁の色に掛ける。読ませるものではないので、どれも、かすかにだけ見せる */
export function posters() {
  const size = 1536, { canvas, pen } = board(size, size); pen.fillStyle = '#fff'; pen.fillRect(0, 0, size, size);
  /** 1 枚。上下は、敷きつめたときにずれるので、またがせない。左右は、端で続くように 2 度貼る */
  const sheet = (x: number, y: number, w: number, h: number, tone: string, draw: () => void) => { for (const at of x + w > size ? [x, x - size] : [x]) { pen.save(); pen.translate(at, y); pen.shadowColor = 'rgb(40 34 60 / 0.16)'; pen.shadowBlur = 5; pen.shadowOffsetX = 1; pen.shadowOffsetY = 2; pen.fillStyle = tone; pen.fillRect(0, 0, w, h); pen.shadowColor = 'transparent'; pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); draw(); pen.restore(); } };
  const word = (seed: number, many: number, x: number, y: number, tall: number, v: number, fat?: number) => scrawl(pen, seed, many, x, y, tall, grey(v), fat);
  sheet(-10, 0, 560, 760, '#f7f5f1', () => { word(3, 4, 44, 60, 118, 0.86); word(9, 4, 44, 214, 118, 0.86); head(pen, 292, 500, 268, grey(0.88), '#f7f5f1'); word(5, 9, 46, 690, 26, 0.80); });
  sheet(524, 0, 470, 330, '#eff4f3', () => { blot(pen, 330, 150, 112, grey(0.875), 2.1); word(4, 5, 34, 236, 54, 0.80); });
  sheet(980, 0, 580, 430, '#f6f1ec', () => { word(7, 3, 40, 50, 190, 0.875, 1.4); bars(pen, 40, 312, 300, 62, 3, grey(0.82)); word(2, 8, 360, 330, 24, 0.80); });
  sheet(560, 316, 400, 470, '#f3f1f6', () => { pen.strokeStyle = grey(0.87); pen.lineWidth = 34; for (let i = 0; i < 3; i++) { pen.beginPath(); pen.moveTo(90, 150 + i * 92); pen.lineTo(200, 62 + i * 92); pen.lineTo(310, 150 + i * 92); pen.stroke(); } word(11, 6, 44, 400, 32, 0.79); });
  sheet(948, 416, 612, 380, '#f8f7f4', () => { word(12, 6, 38, 52, 78, 0.86); word(1, 6, 38, 160, 78, 0.86); word(6, 13, 40, 276, 22, 0.79); word(8, 13, 40, 314, 22, 0.79); });
  sheet(-14, 744, 430, 792, '#f2f4f0', () => { blot(pen, 214, 250, 150, grey(0.875), 0.7); head(pen, 214, 230, 170, '#f2f4f0', grey(0.875), true); word(10, 4, 48, 500, 92, 0.86); word(14, 7, 48, 640, 34, 0.80); bars(pen, 48, 700, 210, 46, 6, grey(0.83)); });
  sheet(400, 772, 640, 420, '#f7f3ee', () => { word(13, 3, 46, 60, 236, 0.87, 1.35); word(3, 10, 470, 60, 22, 0.79); word(15, 11, 48, 348, 26, 0.80); });
  sheet(1020, 782, 540, 754, '#f1f2f6', () => { word(16, 5, 40, 54, 84, 0.86); pen.strokeStyle = grey(0.87); pen.lineWidth = 26; pen.beginPath(); pen.arc(262, 380, 140, 0, Math.PI * 2); pen.stroke(); blot(pen, 262, 380, 74, grey(0.87), 1.3); word(2, 8, 48, 588, 40, 0.80); word(9, 12, 48, 660, 22, 0.79); });
  sheet(392, 1180, 646, 356, '#f8f6f2', () => { word(5, 7, 40, 48, 64, 0.86); word(17, 7, 40, 140, 64, 0.86); bars(pen, 40, 246, 360, 58, 9, grey(0.83)); head(pen, 540, 200, 190, grey(0.88), '#f8f6f2'); });
  return canvas;
}

/** 貼り紙の番号（絵の中の、左上から数えた枡） */
export const ART = { sign: 0, plain: 1, ears: 2, tail: 3, mark: 4, spray: 5, flagA: 6, flagB: 7 } as const;
// 赤に明るさ、緑と青に、明るい墨・濃い墨の濃さ（splat-shader の stick）
const [WHITE, BLACK, LIGHT, DEEP] = ['rgb(255 0 0)', 'rgb(0 0 0)', 'rgb(255 255 0)', 'rgb(0 0 255)'];
export interface Said { /** 看板の、読めるほうの 2 行 */ sign: [string, string]; ears: string; tail: string; font: string; weight: number }

/** 彩蛋に使う、壁の貼り紙。どれも、白い縁のシール */
export function stickers({ sign, ears, tail, font, weight }: Said) {
  const { canvas, pen } = board(2048, 1024), cell = (i: number, draw: () => void) => { pen.save(); pen.translate((i % 4) * 512, Math.floor(i / 4) * 512); draw(); pen.restore(); }, card = (x: number, y: number, w: number, h: number, r: number, ink: string) => { pen.fillStyle = ink; pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill(); };
  const say = (text: string, x: number, y: number, size: number, wide: number, ink: string, lean = 0) => { pen.save(); pen.translate(x, y); pen.rotate(lean); pen.font = `${weight} ${size}px ${font}`; const k = Math.min(1, wide / pen.measureText(text).width); pen.scale(k, k); pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = ink; pen.fillText(text, 0, 0); pen.restore(); };
  /** 禁止の丸：はじけた墨に、斜めの線 */
  const banned = (x: number, y: number, r: number) => { blot(pen, x, y, r * 0.62, LIGHT, 1.1); pen.strokeStyle = BLACK; pen.lineWidth = r * 0.22; pen.beginPath(); pen.arc(x, y, r, 0, Math.PI * 2); pen.moveTo(x - r * 0.7, y - r * 0.7); pen.lineTo(x + r * 0.7, y + r * 0.7); pen.stroke(); };
  for (const [i, plain] of [[ART.sign, false], [ART.plain, true]] as const) cell(i, () => { card(14, 40, 484, 432, 30, WHITE); card(30, 56, 452, 400, 20, BLACK); card(42, 68, 428, 376, 12, WHITE); banned(256, 172, 74); if (plain) { say(sign[0], 256, 312, 62, 384, BLACK); say(sign[1], 256, 388, 44, 384, DEEP); } else { const [a, b] = [wordWide(5, 56), wordWide(9, 30)]; scrawl(pen, 3, 5, 256 - a / 2, 284, 56, BLACK); scrawl(pen, 11, 9, 256 - b / 2, 376, 30, DEEP); } });
  /** チョコの兔：箱の中の、型どおりの兔。矢印が、食べ始める所を指す */
  const bunny = (i: number, text: string, from: 'ears' | 'tail') => cell(i, () => {
    card(66, 8, 380, 496, 24, WHITE); card(82, 24, 348, 464, 14, from === 'ears' ? LIGHT : DEEP); const ink = from === 'ears' ? DEEP : LIGHT; pen.save(); pen.beginPath(); pen.roundRect(82, 24, 348, 464, 14); pen.clip(); blot(pen, 256, 214, 176, WHITE, from === 'ears' ? 0.4 : 2.2); pen.restore();
    pen.fillStyle = ink; pen.beginPath(); pen.ellipse(262, 300, 78, 70, 0, 0, Math.PI * 2); pen.ellipse(346, 318, 26, 25, 0, 0, Math.PI * 2); pen.fill(); head(pen, 232, 170, 236, ink, WHITE); pen.fillStyle = WHITE; pen.beginPath(); if (from === 'ears') { for (let k = 0; k < 4; k++) pen.ellipse(182 + k * 13, 52 + (k % 2) * 6, 13, 13, 0, 0, Math.PI * 2); } else { for (let k = 0; k < 4; k++) pen.ellipse(378, 296 + k * 15, 14, 14, 0, 0, Math.PI * 2); } pen.fill();
    pen.strokeStyle = BLACK; pen.lineWidth = 15; pen.lineJoin = 'miter'; pen.beginPath(); const [ax, ay, way] = from === 'ears' ? [128, 96, 1] : [404, 372, -1]; pen.moveTo(ax - 26 * way, ay + 54 * way); pen.lineTo(ax + 12 * way, ay - 4 * way); pen.moveTo(ax - 18 * way, ay + 2 * way); pen.lineTo(ax + 14 * way, ay - 7 * way); pen.lineTo(ax + 22 * way, ay + 26 * way); pen.stroke();
    card(100, 398, 312, 72, 10, BLACK); say(text, 256, 435, 44, 280, WHITE);
  });
  bunny(ART.ears, ears, 'ears'); bunny(ART.tail, tail, 'tail');
  // 着地の印：二重の輪と、真ん中を指す 4 つの矢じり
  cell(ART.mark, () => { const ring = (r: number, w: number, ink: string) => { pen.strokeStyle = ink; pen.lineWidth = w; pen.beginPath(); pen.arc(256, 256, r, 0, Math.PI * 2); pen.stroke(); }; ring(196, 74, WHITE); ring(196, 46, BLACK); ring(196, 28, LIGHT); ring(112, 40, WHITE); ring(112, 22, BLACK); for (let i = 0; i < 4; i++) { pen.save(); pen.translate(256, 256); pen.rotate(i * Math.PI / 2 + Math.PI / 4); for (const [w, ink] of [[34, WHITE], [18, BLACK]] as const) { pen.strokeStyle = ink; pen.lineWidth = w; pen.lineCap = 'round'; pen.lineJoin = 'round'; pen.beginPath(); pen.moveTo(-30, -96); pen.lineTo(0, -62); pen.lineTo(30, -96); pen.stroke(); } pen.restore(); } blot(pen, 256, 256, 30, DEEP, 0.4); });
  // 水まき：3 本の腕が回る
  cell(ART.spray, () => { const disc = (r: number, ink: string) => { pen.fillStyle = ink; pen.beginPath(); pen.arc(256, 256, r, 0, Math.PI * 2); pen.fill(); }, arm = (w: number, far: number, ink: string) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.3; pen.strokeStyle = ink; pen.lineWidth = w; pen.lineCap = 'round'; pen.beginPath(); pen.moveTo(256, 256); pen.quadraticCurveTo(256 + Math.cos(a) * far * 0.6, 256 + Math.sin(a) * far * 0.6, 256 + Math.cos(a + 0.42) * far, 256 + Math.sin(a + 0.42) * far); pen.stroke(); } }; arm(98, 188, WHITE); disc(134, WHITE); arm(66, 188, BLACK); arm(38, 184, LIGHT); disc(112, BLACK); disc(86, DEEP); disc(38, WHITE); disc(22, BLACK); });
  // 審判の旗：明るい墨と、濃い墨
  for (const [i, ink, dot] of [[ART.flagA, LIGHT, DEEP], [ART.flagB, DEEP, LIGHT]] as const) cell(i, () => { const cloth = () => { pen.beginPath(); pen.moveTo(96, 74); pen.bezierCurveTo(190, 18, 268, 128, 444, 62); pen.lineTo(436, 288); pen.bezierCurveTo(300, 350, 196, 240, 96, 300); pen.closePath(); }; pen.lineJoin = 'round'; pen.lineCap = 'round'; for (const [w, c] of [[52, WHITE], [24, BLACK]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.beginPath(); pen.moveTo(88, 60); pen.lineTo(88, 470); pen.stroke(); cloth(); pen.stroke(); } pen.fillStyle = ink; cloth(); pen.fill(); blot(pen, 268, 184, 74, dot, 0.9); });
  return canvas;
}
