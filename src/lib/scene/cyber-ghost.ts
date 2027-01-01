import { decodedImage } from '../decoded-image';
import { calm } from '../stage/egg';

/**
 * 2077 の彩蛋：看板に座っている、ほかの人には見えないうさぎ。乱れた映像の信号として、画布に描く。
 * 現れる・消える・こちらを向くときだけ、横の帯ごとに切れてずれ、赤と水色がはみ出す。あとは止めた絵のまま（描き続けない）
 */
export interface Ghost {
  /** 見せる絵を替える。空なら消える */
  show: (name: string) => void;
  stop: () => void;
}

/** 帯の数・乱れている長さ（秒）・1 秒に組み替える回数 */
const BANDS = 26, LENGTH = 0.42, BEAT = 22;
/** 絵の左右に残す、はみ出す分（絵の幅に対する割合。CSS の画布の広さとそろえる） */
export const SPILL = 0.4;

const roll = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** 絵の形のまま、1 色で塗ったもの。はみ出す赤と水色に使う */
function dye(image: HTMLImageElement, colour: string) {
  const made = document.createElement('canvas'), pen = made.getContext('2d')!;
  [made.width, made.height] = [image.naturalWidth, image.naturalHeight];
  pen.drawImage(image, 0, 0);
  pen.globalCompositeOperation = 'source-atop';
  pen.globalAlpha = 0.72;
  pen.fillStyle = colour;
  pen.fillRect(0, 0, made.width, made.height);
  return made;
}

export function haunt(canvas: HTMLCanvasElement, urls: Record<string, string>): Ghost {
  const pen = canvas.getContext('2d')!;
  const looks = new Map<string, readonly [HTMLCanvasElement, HTMLCanvasElement, HTMLImageElement]>();
  let [from, to, began, seed, raf, idle, over] = ['', '', -1, 0, 0, 0, false];

  const loaded = Promise.all(Object.entries(urls).map(async ([name, url]) => {
    const image = await decodedImage(url);
    looks.set(name, [dye(image, '#ff2d4a'), dye(image, '#28e6f5'), image]);
  }));

  /** mess は乱れの強さ、done は、次の絵に替わった帯の割合 */
  function paint(mess: number, done: number, beat: number) {
    const [w, h] = [canvas.width, canvas.height], wide = w / (1 + SPILL * 2);
    pen.clearRect(0, 0, w, h);
    for (let i = 0; i < BANDS; i++) {
      const look = looks.get(roll(i, seed) < done ? to : from);
      if (!look) continue;
      const far = mess * (roll(i + beat * 7, seed) < 0.55 ? roll(i, beat + seed) - 0.5 : 0) * wide * 0.62;
      const [y, tall] = [i / BANDS, 1 / BANDS];
      // 現れきるまでは、帯がところどころ抜ける
      if (mess > 0.5 && roll(i * 3, beat) < 0.16) continue;
      look.forEach((image, layer) => {
        if (layer < 2 && mess < 0.05) return;
        const [iw, ih] = image instanceof HTMLImageElement ? [image.naturalWidth, image.naturalHeight] : [image.width, image.height];
        const shift = far + (layer === 0 ? -1 : layer === 1 ? 1 : 0) * mess * wide * 0.055;
        pen.drawImage(image, 0, y * ih, iw, tall * ih, wide * SPILL + shift, y * h, wide, tall * h + 0.6);
      });
    }
  }

  function frame(time: number) {
    raf = 0;
    if (over) return;
    const p = began < 0 ? 1 : Math.min(1, (time - began) / 1000 / LENGTH);
    if (p >= 1) { from = to; paint(0, 1, 0); rest(); return; }
    paint(1 - Math.abs(p * 2 - 1) ** 3, p * 1.1 - 0.05, Math.floor(p * LENGTH * BEAT));
    raf = requestAnimationFrame(frame);
  }
  function go() {
    clearTimeout(idle);
    [began, seed] = [calm ? -1 : performance.now(), Math.random() * 90];
    if (!raf) raf = requestAnimationFrame(frame);
  }
  /** いる間は、ときどき、信号がひとりでに乱れる */
  function rest() {
    if (to && !calm) idle = window.setTimeout(go, 5000 + Math.random() * 6000);
  }

  const fit = new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    [canvas.width, canvas.height] = [Math.max(1, Math.round(canvas.clientWidth * ratio)), Math.max(1, Math.round(canvas.clientHeight * ratio))];
    if (!raf) paint(0, 1, 0);
  });
  fit.observe(canvas);

  return {
    show(name) {
      if (name === to) return;
      [from, to] = [to, name];
      loaded.then(() => { if (!over) go(); }, () => {});
    },
    stop() {
      over = true;
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      fit.disconnect();
    },
  };
}
