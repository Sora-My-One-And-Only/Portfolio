import { PIECES, type Piece } from './kratos-pieces';
import { ramp, type Moment } from './runner';

/** 文字のうしろを焦がす所の数 */
export const SOOT = 18;

/** 毎コマ、章と彫り物の場所をページから測る。彫る絵・光を当てる絵・彩蛋が使う。長さは px で、画面の左上から（下向きが正） */
export const seen = {
  wide: 1, high: 1, unit: 16, girth: 100, edge: 83,
  torch: [0, 0, 0, 0], sun: [0, 0, 0, 0], lamp: [0, 0, 0, 0], beam: [0, 0, 0, 0], hue: [0, 0, 0, 0], call: [0, 0, 99, 0],
  soot: new Float32Array(SOOT * 4), burn: new Float32Array(SOOT), burnt: 0,
  /** たいまつの火の強さに掛ける。大蛇の鼻息で、しぼむ */
  gust: 1,
};
let led = 0;

export const number = (element: HTMLElement, name: string) => parseFloat(element.style.getPropertyValue(name)) || 0;
export const rects = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].map(element => ({ element, at: element.getBoundingClientRect() }));

/** 彫り物の中の点（u。余白は含めない）を、画面の px に直す。3 つめは、彫り物の 1u の長さ */
export function spot(piece: Piece, x: number, y: number): [number, number, number] | null {
  const found = document.querySelector(`[data-relief="${piece}"]`)?.getBoundingClientRect();
  if (!found?.width) return null;
  const f = found.width / (PIECES[piece][4] - 2);
  return [found.left + x * f, found.top + y * f, f];
}

/** 大きさの目もりと、明かりの場所を測る */
export function measure(now: Moment) {
  const canvas = document.querySelector('.world-scene')!, gauge = document.querySelector('.kr-gauge')?.getBoundingClientRect();
  Object.assign(seen, { wide: canvas.clientWidth, high: canvas.clientHeight, unit: gauge?.height || 16, girth: gauge?.width || 100, edge: gauge?.left || 60 });
  const { wide, unit } = seen, [px, py] = now.pointer;
  // マウスがあれば、たいまつはその場所に。なければ、壁の前をゆっくり行き来する
  led += ((px || py ? 1 : 0) - led) * 0.06;
  const drift = [wide * (0.5 + 0.30 * Math.sin(now.clock * 0.33)), innerHeight * (0.44 + 0.20 * Math.sin(now.clock * 0.47 + 1))];
  const hand = [(px + 1) / 2 * innerWidth, (1 - py) / 2 * innerHeight];
  const flame = 1 + 0.045 * Math.sin(now.clock * 9.1) + 0.035 * Math.sin(now.clock * 14.7 + 2) + 0.03 * Math.sin(now.clock * 23.3);
  seen.torch = [...drift.map((v, i) => v + (hand[i] - v) * led), 6.4, flame * seen.gust];
  const sun = spot('summit', 38, 17), lamp = spot('sea', 59.1, 12.8);
  seen.sun = sun ? [sun[0], sun[1], 3.4, ramp(now.chapter, 4.35, 4.95)] : [0, 0, 1, 0];
  seen.lamp = lamp ? [lamp[0], lamp[1], 2.2 * lamp[2] / unit, 1] : [0, 0, 1, 0];
  const beam = document.querySelector<HTMLElement>('[data-beam]'), at = beam?.getBoundingClientRect();
  // 橋は、左下（輪の印）から右上（絵）へのぼる
  seen.beam = at ? [at.left, at.bottom, at.right, at.top] : [0, -9999, 1, -9999];
  seen.hue = beam ? [number(beam, '--r'), number(beam, '--g'), number(beam, '--b'), number(beam, '--on')] : [0, 0, 0, 0];
  const horn = document.querySelector<HTMLElement>('[data-relief="horn"]'), mouth = horn && spot('horn', 47.4, 6.8);
  seen.call = mouth ? [mouth[0], mouth[1], horn.dataset.call ? (performance.now() - Number(horn.dataset.call)) / 1000 : 99, mouth[2] / unit] : [0, 0, 99, 1];
}

/** 文字のうしろの、すす。画面に見えているものだけを数える */
export function smoke() {
  const { high, unit, soot, burn } = seen, all = rects('[data-soot]').filter(({ at }) => at.width > 0 && at.bottom > -unit * 5 && at.top < high + unit * 5).slice(0, SOOT);
  all.forEach(({ element, at }, i) => { soot.set([at.left + at.width / 2, at.top + at.height / 2, at.width / 2, at.height / 2], i * 4); burn[i] = Number(element.dataset.soot) || 0.6; });
  seen.burnt = all.length;
}
