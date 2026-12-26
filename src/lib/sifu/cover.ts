import bone from '../../assets/scenes/sifu/bone.webp?url';
import red from '../../assets/scenes/sifu/red.webp?url';

/** 筆が、画面を塗りつぶすまで（ミリ秒）と、次のページから、ぬぐい取るまで */
export const SHUT_MS = 540;
const CLEAR_MS = 640, MANY = 4, LEAN = -0.14;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.max(0, Math.min(1, x)), load = (url: string) => { const one = new Image(); one.src = url; return one; };
/** 進むときは赤、戻るときは白い絵の具 */
const art = { red: load(red), bone: load(bone) };
let cover: HTMLCanvasElement | null = null, frame = 0, shut = false, born = 0, opens = 0, back = false;

/** 幅の広い筆を、上から順に 4 回、右へ左へと走らせる。t は 0〜1。筆の先は、いつも毛の束の形に割れている */
function sweep(pen: CanvasRenderingContext2D, w: number, h: number, t: number, image: HTMLImageElement, flip: boolean) {
  const long = w * Math.cos(LEAN) + h * Math.abs(Math.sin(LEAN)), high = h * Math.cos(LEAN) + w * Math.abs(Math.sin(LEAN)), tall = high / MANY;
  for (let i = 0; i < MANY; i++) {
    const k = clamp((t * 1.42 - i * 0.14) / 1.0); if (k <= 0) continue; const run = 1 - (1 - k) ** 1.7, size = long * 1.52, right = (i % 2 === 0) !== flip;
    pen.save(); pen.translate(w / 2, h / 2); pen.rotate(LEAN); pen.scale(right ? 1 : -1, 1); pen.drawImage(image, -long / 2 - size + run * (size + long * 0.05), -high / 2 + (i - 0.17) * tall, size, tall * 1.34); pen.restore();
  }
}
function paint() {
  frame = requestAnimationFrame(paint); if (!cover) return; const pen = cover.getContext('2d')!, now = performance.now(), t = clamp((now - born) / SHUT_MS), out = opens ? (now - opens) / CLEAR_MS : 0; if (out >= 1) return drop();
  const [w, h] = [cover.width, cover.height], image = back ? art.bone : art.red; pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, w, h);
  if (image.complete && image.naturalWidth) sweep(pen, w, h, t, image, back);
  // 毛のすきまに残った所は、最後に、下地の色で埋める
  if (t > 0.86) { pen.globalCompositeOperation = 'destination-over'; pen.globalAlpha = clamp((t - 0.86) / 0.14); pen.fillStyle = back ? '#d8cbb3' : '#a01416'; pen.fillRect(0, 0, w, h); pen.globalAlpha = 1; }
  if (out > 0 && image.naturalWidth) { pen.globalCompositeOperation = 'destination-out'; sweep(pen, w, h, out, image, !back); }
}
function drop() { cancelAnimationFrame(frame); cover?.remove(); cover = null; shut = false; opens = 0; }
/** ページの切り替え：太い筆が 4 回走って、画面を塗りつぶす。その絵の具を、もう一度、筆でぬぐうと、次のページが見える */
export const paintCover = {
  falling: () => shut,
  shut(home: boolean) { drop(); if (calm) return; shut = true; back = home; born = performance.now(); cover = document.createElement('canvas'); cover.className = 'sf-cover'; cover.setAttribute('aria-hidden', 'true'); const scale = Math.min(1, 1500 / innerWidth); cover.width = Math.round(innerWidth * scale); cover.height = Math.round(innerHeight * scale); document.body.append(cover); paint(); },
  open() { shut = false; if (cover) opens = performance.now(); },
  drop,
};
