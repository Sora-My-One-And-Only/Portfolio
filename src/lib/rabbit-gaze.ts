import { EYES, MARK } from './mark-shape';

/**
 * 表紙のうさぎの目が、マウスを追うときの計算（きっかけと動かし方は hooks/useRabbitGaze.ts）。
 * 目は、うさぎの大きさを 120 とした長さでずれ、× の縫い目は、腕の 1 本がマウスを指すように、ボタンごと回る。
 */
export interface Eye { x: number; y: number; /** 縫い目の向き（度） */ turn: number; /** 縫い目の大きさ。近くを見るほど、小さく絞る */ focus: number }
export type Gaze = [Eye, Eye];
export const STRAIGHT: Readonly<Eye> = { x: 0, y: 0, turn: 0, focus: 1 };

/** 目がずれる、いちばん遠い所。頭からはみ出さず、輪どうしも重ならない */
const REACH = { x: 3.4, y: 3 } as const;
/** うさぎの幅の、この割合だけ離れると、目がいちばん端まで寄る */
const FAR = 1.1;

/** いまの向き（度）から、いちばん近い回り方で、縫い目の腕が angle（ラジアン）を指す向き。続けて回せば、目もそのまま回り続ける */
export function nearestTurn(now: number, angle: number) {
  const aim = (angle * 180) / Math.PI - 45;
  return aim + Math.round((now - aim) / 90) * 90;
}

/** まっすぐ前を向く。× の形が元どおりになる、いちばん近い向きで止まる */
export const straighten = (now: Eye): Eye => ({ ...STRAIGHT, turn: Math.round(now.turn / 90) * 90 });

/** 画面の (x, y) を見るときの、目の向き */
export function lookAt(box: { left: number; top: number; width: number }, x: number, y: number, now: Gaze): Gaze {
  const unit = box.width / MARK;
  return EYES.map((eye, i) => {
    const [dx, dy] = [x - (box.left + eye.x * unit), y - (box.top + eye.y * unit)];
    const far = Math.hypot(dx, dy) / box.width;
    const angle = Math.atan2(dy, dx);
    const pull = Math.min(1, far / FAR) ** 0.6;
    // 目のすぐ上では、向きが定まらず、小さな動きでくるくる回ってしまう。
    const turn = far < 0.03 ? now[i].turn : nearestTurn(now[i].turn, angle);
    return { x: Math.cos(angle) * REACH.x * pull, y: Math.sin(angle) * REACH.y * pull, turn, focus: 0.66 + 0.24 * Math.min(1, far) };
  }) as Gaze;
}
