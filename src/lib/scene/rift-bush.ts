import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import type { Framing } from './plates';
import { crowded, dawnOf, hiddenBelow, nearby } from './rift-ground';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 画面の右下の、手前の茂み。マウスが入ると、葉が分かれて中が透け、見えないきのこが現れて、すぐにはじける。
 * 毒の粉を浴びたマウスからは、しばらく数字が出続ける（worlds/rift/RiftBattle.tsx）。仕掛けた兔が、奥から顔を出して笑う。
 * しばらくすると、葉がひとりでに小さく揺れて、また仕掛けてある
 */

/** 入ってからの時刻（秒）：きのこが見える・はじける・兔が顔を出す・引っこむ・終わる */
const SHOWS = 0.10, POPS = 0.52, RISES = 0.95, DUCKS = 3.0, OVER = 3.5;

const press = poked('bush', 'rustle', 'puff', 'snicker');
let was = false;
let open = 0;
// 無限大にすると、揺れの計算が数にならず、茂みごと消える
let began = -1e6;
let stirred = -1e6;
let plantedAt = 0;
let armed = true;
/** 次に起こすこと。はじめは、仕掛けが済んだところから */
let step = 3;
let doses = 0;
let last = 0;

const back = (t: number) => { const x = Math.min(1, Math.max(0, t)) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };

export function bush(framing: Framing, now: Moment): Sprite[] {
  if (crowded(now)) return [];
  const time = performance.now() / 1000, delta = Math.min(0.1, time - last);
  last = time;
  const over = isPointed('bush'), entered = press() > 0 || (over && !was);
  was = over;
  if (entered) {
    [stirred, step] = [time, armed ? 0 : step];
    soundFX.playEgg('rustle', { pan: 0.55, level: armed ? 1 : 0.6 });
    if (armed) [armed, began] = [false, time];
  }
  const since = calm ? (time - began < OVER ? RISES + 0.6 : OVER) : time - began;
  const events: [number, () => void][] = [
    [POPS, () => { soundFX.playEgg('puff', { pan: 0.5 }); tell('venom', String(++doses)); }],
    [RISES + 0.15, () => soundFX.playEgg('snicker', { pan: 0.45 })],
    [OVER, () => { plantedAt = time + 7 + Math.random() * 6; }],
  ];
  for (; step < events.length && since >= events[step][0]; step++) events[step][1]();
  // 仕掛け直すと、葉がひとりでに揺れる
  if (!armed && step === events.length && time > plantedAt) [armed, stirred] = [true, time - 0.35];
  open += ((over || since < OVER ? 1 : 0) - open) * (calm ? 1 : 1 - Math.exp(-delta * 9));

  // 縦長の画面でも、右の端から、茂みの半分は見えるようにする
  const size = now.aspect < 0.8 ? 0.150 : 0.185, foot = nearby(framing, [1 - 0.66 * size / now.aspect, hiddenBelow() - 0.045]);
  const at = (x: number, y = 0): [number, number] => [foot[0] + x * size / now.aspect, foot[1] + y * size];
  const shaken = time - stirred, sway = calm ? 0 : 0.17 * Math.exp(-shaken * 2.6) * Math.sin(shaken * 17) + 0.035 * Math.sin(now.clock * 1.1);
  const dawn = dawnOf(now), tint = dawn ? [1.0, 0.92, 0.66] as const : [0.50, 0.74, 0.80] as const, lit = dawn ? [1, 0.95, 0.85] as const : [0.80, 0.90, 1.0] as const;
  const sprites: Sprite[] = [];
  if (since > RISES && since < OVER) {
    const laughs = since > RISES + 0.25 && since < DUCKS - 0.35, up = calm ? 1 : back((since - RISES) / 0.42) * (1 - ramp(since, DUCKS, DUCKS + 0.32));
    const shake = laughs && !calm ? Math.abs(Math.sin(since * 13)) : 0;
    sprites.push({ cell: laughs ? 'laugh' : 'peek', at: at(-0.42, -0.45 + 1.15 * up + 0.05 * shake), size: size * 1.12, turn: 0.05 + 0.035 * shake, squash: [1 + 0.02 * shake, 1 - 0.03 * shake], tint: lit });
  }
  // 中に入ると、茂みは透ける
  sprites.push({ cell: 'bush', at: foot, size, bend: sway, alpha: 1 - 0.42 * open, tint });
  if (since > SHOWS && since < POPS) {
    const swell = back((since - SHOWS) / 0.2), tremble = ramp(since, 0.3, POPS);
    sprites.push({ cell: 'shroom', at: at(-0.18, 0.18), size: size * 0.86 * (0.6 + 0.4 * swell), alpha: ramp(since, SHOWS, SHOWS + 0.12), squash: [1 + 0.22 * tremble, 1 + 0.10 * tremble], turn: 0.05 * tremble * Math.sin(since * 70), tint: lit });
  }
  sprites.push({ cell: 'blades', at: at(0, -0.02), size, bend: sway * 1.5, alpha: 1 - 0.30 * open, tint });
  const smoke = (since - POPS) / 1.5;
  if (!calm && smoke > 0 && smoke < 1) {
    const out = 1 - (1 - smoke) ** 3;
    for (let i = 0; i < 8; i++) {
      const a = i * 2.399 + 0.4, away = out * (0.45 + 0.07 * i);
      sprites.push({ cell: i % 2 ? 'puff' : 'cloud', at: at(-0.18 + Math.cos(a) * away * 1.2, 0.62 + Math.sin(a) * away * 0.8 + 0.35 * smoke), size: size * (0.55 + 0.8 * out) * (0.8 + 0.06 * i), turn: a + 0.6 * smoke, alpha: 0.92 * (1 - smoke) ** 1.5, tint: lit });
    }
  }
  if (since < OVER || shaken < 1.4 || Math.abs(open - (over ? 1 : 0)) > 0.02) keepDrawing();
  return sprites;
}
