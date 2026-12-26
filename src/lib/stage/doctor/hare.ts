import { plate, type Mat, type Plate } from './plate';

export type Pose = 'stand' | 'sit' | 'bed' | 'wave' | 'point' | 'drink' | 'sleep' | 'jump' | 'pad';
export type Wear = 'none' | 'witch' | 'knight' | 'band' | 'builder' | 'goggles' | 'doctor' | 'barista' | 'samurai' | 'plaster' | 'nurse' | 'scarf' | 'intern';
export type Eyes = 'x' | 'shut' | 'wide' | 'dizzy' | 'happy';
export interface Hare { pose: Pose; wear?: Wear; /** 拍に合わせて沈む量（0〜2 ドット） */ bob?: number; /** 左右の耳の傾き（ラジアン） */ ears?: [number, number]; eyes?: Eyes; gown?: Mat; flip?: boolean; /** くわえた体温計など */ thermo?: boolean }

/** 1 羽ぶんの板の大きさと、足もとの場所 */
export const BOX = { w: 72, h: 76, x: 36, y: 73 };
const kept = new Map<string, HTMLCanvasElement>();

function ear(p: Plate, x: number, y: number, a: number, bend: number, dark: boolean) {
  const [mx, my] = [x + Math.sin(a) * 11, y - Math.cos(a) * 11], b = a + bend, [tx, ty] = [mx + Math.sin(b) * 9, my - Math.cos(b) * 9], t = dark ? 4.6 : 5.6;
  p.seg(x, y, mx, my, 3.1, 'fur', t, 0.8); p.seg(mx, my, tx, ty, 2.7, 'fur', t, 0.8); p.seg(x, y, mx, my, 1.1, 'rose', dark ? 5 : 5.8); p.seg(mx, my, (mx + tx) / 2 + 0.2, (my + ty) / 2, 0.9, 'rose', dark ? 5 : 5.8);
}
function cross(p: Plate, x: number, y: number, m: Mat, t: number) { for (let i = -1; i <= 1; i++) { p.dot(x + i, y + i, m, t); p.dot(x + i, y - i, m, t); } }
function face(p: Plate, y: number, eyes: Eyes, m: Mat = 'ink', t = 1) {
  for (const x of [31, 40]) {
    if (eyes === 'x') cross(p, x, y, m, t);
    else if (eyes === 'dizzy') { p.oval(x + 0.5, y + 0.5, 2.6, 2.6, m, t); p.oval(x + 0.5, y + 0.5, 1.4, 1.4, 'fur', 7); p.dot(x, y, m, t); }
    else if (eyes === 'wide') { p.oval(x + 0.5, y + 0.5, 2.6, 3, m, t); p.box(x, y - 1, 1, 1, 'fur', 7); }
    else if (eyes === 'happy') { p.dot(x - 1, y, m, t); p.dot(x, y - 1, m, t); p.dot(x + 1, y, m, t); }
    else p.box(x - 1, y, 3, 1, m, t);
  }
  // 口は、小さな心電線
  p.dot(34, y + 4, m, t); p.dot(35, y + 3, m, t); p.dot(36, y + 5, m, t); p.dot(37, y + 4, m, t); p.box(28, y + 3, 2, 1, 'rose', 6); p.box(41, y + 3, 2, 1, 'rose', 6);
}
/** 頭の上のもの。y は、頭の真ん中の高さ */
function hat(p: Plate, wear: Wear, y: number) {
  if (wear === 'witch') { p.oval(36, y - 7, 15, 3.2, 'rose', 2.4, 0.8); p.poly([[27, y - 7], [45, y - 7], [40, y - 17], [45, y - 25], [35, y - 21]], 'rose', 2.8, 0.8); p.box(27, y - 10, 18, 2, 'gold', 5); p.box(34, y - 11, 4, 4, 'gold', 6); p.box(35, y - 10, 2, 2, 'rose', 2); }
  if (wear === 'knight') { p.oval(36, y - 2, 12.4, 10, 'steel', 5, 1.6); p.box(23, y + 5, 27, 6, 'steel', 4); p.box(26, y - 1, 20, 5, 'ink', 1); p.box(35, y - 11, 2, 10, 'steel', 6.6); p.box(35, y + 4, 2, 6, 'steel', 6); for (const x of [31, 40]) cross(p, x, y + 1, 'gold', 6); p.seg(36, y - 12, 44, y - 17, 2.4, 'red', 5, 1); p.seg(44, y - 17, 50, y - 13, 1.8, 'red', 4, 1); }
  if (wear === 'band') { p.box(25, y - 5, 22, 3, 'red', 4.6); p.box(25, y - 5, 22, 1, 'red', 5.6); p.seg(47, y - 3, 55, y - 6, 1.3, 'red', 4.4); p.seg(47, y - 3, 54, y + 1, 1.2, 'red', 3.6); p.box(33, y - 6, 6, 5, 'steel', 6); }
  if (wear === 'builder') { p.oval(36, y - 5, 11.4, 7.5, 'gold', 5.4, 1.4); p.box(22, y - 5, 28, 3, 'gold', 4.4); p.box(22, y - 5, 28, 1, 'gold', 6.4); p.box(34, y - 13, 4, 8, 'gold', 6.4); }
  if (wear === 'goggles') { p.box(25, y - 7, 22, 3, 'steel', 2); for (const x of [31, 41]) { p.oval(x, y - 5.5, 4.6, 3.9, 'steel', 4.6); p.oval(x, y - 5.5, 3.3, 2.6, 'mint', 5.4, 1.6); } }
  if (wear === 'doctor') { for (const x of [31.5, 40.5]) { p.oval(x, y + 0.5, 4.4, 4.2, 'case', 2); p.oval(x, y + 0.5, 3.3, 3.1, 'fur', 7); cross(p, x - 0.5, y, 'ink', 1); } p.box(35, y, 2, 1, 'case', 2); p.box(25, y - 7, 22, 2, 'ink', 2); p.oval(36, y - 7.5, 4, 3.6, 'steel', 6, 1.4); p.oval(36, y - 7.5, 1.3, 1.3, 'ink', 2); }
  if (wear === 'nurse') { p.box(28, y - 11, 16, 5, 'cloth', 6.4); p.box(28, y - 7, 16, 1, 'cloth', 4.6); p.box(35, y - 10, 2, 3, 'red', 5); p.box(34, y - 10, 1, 2, 'red', 5); p.box(37, y - 10, 1, 2, 'red', 5); }
  if (wear === 'barista') { p.box(26, y - 9, 20, 4, 'wood', 3.4); p.oval(36, y - 10, 10, 5, 'wood', 4, 1.2); p.box(22, y - 6, 12, 2, 'wood', 2.4); }
  if (wear === 'samurai') { y -= 4; p.oval(36, y - 4, 12.4, 8.6, 'red', 3.4, 1.4); p.box(22, y - 3, 28, 3, 'red', 2.4); p.box(22, y - 3, 28, 1, 'gold', 5); for (let i = 0; i < 3; i++) { p.box(20 - i, y + i * 3, 5, 2, 'red', 3 - i * 0.4); p.box(47 + i, y + i * 3, 5, 2, 'red', 2.6 - i * 0.4); } p.seg(36, y - 9, 27, y - 17, 1.5, 'gold', 6); p.seg(36, y - 9, 45, y - 17, 1.5, 'gold', 6); p.oval(36, y - 8.5, 2.4, 2.4, 'gold', 5, 1); }
  if (wear === 'plaster') { p.seg(26, y - 6, 45, y - 8, 1.7, 'cloth', 6.2); p.seg(26, y - 3, 47, y - 5, 1.3, 'cloth', 5.2); p.box(39, y - 8, 3, 3, 'red', 5.4); }
  if (wear === 'intern') { p.box(27, y - 3, 18, 6, 'ink', 1); p.box(28, y - 2, 7, 4, 'steel', 3); p.box(37, y - 2, 7, 4, 'steel', 3); p.box(29, y - 2, 2, 1, 'steel', 7); p.box(38, y - 2, 2, 1, 'steel', 7); }
}

function draw(one: Required<Omit<Hare, 'flip'>>) {
  const p = plate(BOX.w, BOX.h), { pose, wear, bob, ears, eyes, gown } = one, low = pose === 'sit' || pose === 'pad' || pose === 'drink' ? 6 : pose === 'bed' ? 9 : pose === 'jump' ? -2 : 0, y = 42 + bob + low + (pose === 'sleep' ? 11 : 0), coat: Mat = wear === 'doctor' || wear === 'nurse' ? 'cloth' : wear === 'intern' ? 'case' : gown, bodyY = y + 18, foot = 72;
  ear(p, 31, y - 6, ears[0], -0.1 + ears[0] * 0.5, false); ear(p, 41, y - 6, ears[1], 0.35 + ears[1] * 0.6, true);
  // 足
  if (pose === 'stand' || pose === 'wave' || pose === 'point') { p.seg(33, bodyY + 4, 32.5, foot - 2, 2.2, 'fur', 5); p.seg(39.5, bodyY + 4, 40, foot - 2, 2.2, 'fur', 4.4); p.oval(31.5, foot - 0.5, 4, 2, 'fur', 5.6); p.oval(41, foot - 0.5, 4, 2, 'fur', 5); }
  if (pose === 'jump') { p.seg(33, bodyY + 4, 28, foot - 6, 2.2, 'fur', 5); p.seg(39.5, bodyY + 4, 45, foot - 7, 2.2, 'fur', 4.4); }
  if (pose === 'sit' || pose === 'pad' || pose === 'drink') { p.seg(33, bodyY + 4, 30, bodyY + 6, 2.4, 'fur', 5); p.seg(39.5, bodyY + 4, 42, bodyY + 6, 2.4, 'fur', 4.4); p.oval(28.5, bodyY + 7, 3.8, 2.4, 'fur', 5.6); p.oval(43.5, bodyY + 7, 3.8, 2.4, 'fur', 5); }
  // 胴と、着ているもの
  if (pose !== 'sleep') {
    p.poly([[30, bodyY - 8], [42, bodyY - 8], [45, bodyY + 6], [27, bodyY + 6]], coat, 5.2, 1.4); p.box(27, bodyY + 5, 18, 1, coat, 3); if (coat === 'cloth') { p.box(35, bodyY - 8, 2, 13, 'mint', 4); p.dot(38, bodyY - 1, 'case', 3); p.dot(38, bodyY + 2, 'case', 3); } else if (wear !== 'intern') for (let i = 0; i < 4; i++) p.box(30 + i * 4, bodyY - 5 + (i % 2) * 5, 1, 2, coat, 3.4);
    if (wear === 'barista') { p.box(31, bodyY - 4, 10, 10, 'red', 3); p.box(31, bodyY - 4, 10, 1, 'red', 5); } if (wear === 'scarf') { p.box(28, bodyY - 9, 16, 4, 'red', 4.6); p.seg(41, bodyY - 6, 45, bodyY + 2, 1.8, 'red', 4); }
    const arm = (x0: number, y0: number, x1: number, y1: number, dark = 0) => { p.seg(x0, y0, x1, y1, 2, coat, 4.8 - dark); p.oval(x1, y1, 2.4, 2.4, 'fur', 5.8 - dark); };
    if (pose === 'wave') { arm(29, bodyY - 5, 21, bodyY - 16 + bob); arm(43, bodyY - 5, 47, bodyY + 3, 0.6); }
    else if (pose === 'jump') { arm(29, bodyY - 5, 20, bodyY - 13); arm(43, bodyY - 5, 52, bodyY - 13, 0.6); }
    else if (pose === 'point') { arm(29, bodyY - 5, 25, bodyY + 3); p.seg(50, bodyY - 10, 66, bodyY - 30, 0.8, 'wood', 6); arm(43, bodyY - 5, 51, bodyY - 11, 0.4); }
    else if (pose === 'drink') { arm(43, bodyY - 5, 43, bodyY - 11, 0.4); p.box(38, y + 2, 8, 7, 'cloth', 6.4); p.box(38, y + 2, 8, 1, 'wood', 2); p.box(46, y + 4, 2, 3, 'cloth', 5); arm(29, bodyY - 5, 35, bodyY - 9); }
    else if (pose === 'pad') { p.card(29, bodyY - 2, 14, 7, 3, 'ink', 6); p.box(31, bodyY, 3, 1, 'steel', 6); p.dot(39, bodyY, 'red', 5); p.dot(41, bodyY + 1, 'mint', 6); p.oval(29, bodyY + 1, 2.4, 2.4, 'fur', 5.8); p.oval(43, bodyY + 1, 2.4, 2.4, 'fur', 5.2); }
    else { arm(29, bodyY - 5, 26, bodyY + 3); arm(43, bodyY - 5, 46, bodyY + 3, 0.6); }
  }
  p.oval(36, y, 11.6, 9.6, 'fur', 5.7, 1.5); if (wear !== 'knight' && wear !== 'doctor' && wear !== 'intern') face(p, y, eyes); else if (wear === 'doctor') { p.dot(34, y + 5, 'ink', 1); p.dot(35, y + 5, 'ink', 1); p.dot(36, y + 6, 'ink', 1); p.dot(37, y + 5, 'ink', 1); }
  hat(p, wear, y); if (one.thermo) { p.seg(38, y + 5, 45, y + 8, 0.9, 'steel', 7); p.dot(45, y + 8, 'red', 5); }
  if (pose !== 'sleep' && wear !== 'scarf') { const by = y + 9; p.poly([[31, by - 2], [36, by], [31, by + 3]], 'red', 5); p.poly([[41, by - 2], [36, by], [41, by + 3]], 'red', 4.4); p.box(35, by - 1, 2, 3, 'red', 6); }
  return p.paint({ edge: '#0b0923' });
}

/** うさぎ 1 羽の絵。同じ姿は、使い回す */
export function hare({ pose, wear = 'none', bob = 0, ears = [-0.12, 0.2], eyes = 'x', gown = 'mint', thermo = false }: Hare) {
  const e: [number, number] = [Math.round(ears[0] * 10) / 10, Math.round(ears[1] * 10) / 10], key = [pose, wear, bob, ...e, eyes, gown, thermo].join(); let made = kept.get(key);
  if (!made) { if (kept.size > 500) kept.clear(); kept.set(key, made = draw({ pose, wear, bob, ears: e, eyes, gown, thermo })); } return made;
}
/** 足もとを (x, y) に合わせて、置く */
const shady = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/** 呼ばれていない間の、影の中の姿 */
function shade(from: HTMLCanvasElement) { let made = shady.get(from); if (!made) { made = document.createElement('canvas'); made.width = from.width; made.height = from.height; const pen = made.getContext('2d')!; pen.drawImage(from, 0, 0); pen.globalCompositeOperation = 'source-atop'; pen.fillStyle = 'rgba(17,14,62,.52)'; pen.fillRect(0, 0, made.width, made.height); shady.set(from, made); } return made; }
export function stand(pen: CanvasRenderingContext2D, one: Hare, x: number, y: number, dim = false) { const picture = dim ? shade(hare(one)) : hare(one), [a, b] = [Math.round(x) - BOX.x, Math.round(y) - BOX.y]; if (!one.flip) return pen.drawImage(picture, a, b); pen.save(); pen.translate(a + BOX.w, b); pen.scale(-1, 1); pen.drawImage(picture, 0, 0); pen.restore(); }
