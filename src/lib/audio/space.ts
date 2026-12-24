/**
 * 音を、聞いている人のまわりの決まった向きに置く。左右の音量だけでなく、耳への届き方の違い（HRTF）まで再現するので、
 * イヤホンなら前と後ろ、上と下も聞き分けられる。元の音は 1 か所から出るもの（モノラル）にしておく。
 */

/** 向きが大きく変わるとき、この角度ごとに区切って動かす。端と端を直線で結ぶと、頭の中を通り抜けてしまう */
const STEP = 15;

/** 低い音は HRTF だけだと左右の差がほとんど付かず、スピーカーでは向きが分からない。左右の音量差も、この強さで足す */
const LEAN = 0.65;
const leanAt = (angle: number) => Math.sin((angle * Math.PI) / 180) * LEAN;

/** angle は正面が 0、右が 90、真後ろが 180、左が -90（度）。height は 1 が頭の上、-1 が足もと */
const pointAt = (angle: number, height: number) => {
  const turn = (angle * Math.PI) / 180;
  const flat = Math.sqrt(Math.max(0.05, 1 - height * height));
  return [Math.sin(turn) * flat, height, -Math.cos(turn) * flat] as const;
};

export function placeAround(ctx: BaseAudioContext, out: AudioNode, angle = 0, height = 0) {
  const place = ctx.createPanner();
  place.panningModel = 'HRTF';
  // 遠近は音量とこもり方で別に付けるので、ここでは向きだけを扱う。
  place.rolloffFactor = 0;
  const lean = ctx.createStereoPanner();
  const axes = [place.positionX, place.positionY, place.positionZ];
  let last = { angle, at: ctx.currentTime };
  const set = (to: number) => {
    pointAt(to, height).forEach((value, i) => { axes[i].value = value; });
    lean.pan.value = leanAt(to);
    last = { angle: to, at: ctx.currentTime };
  };
  set(angle);
  place.connect(lean).connect(out);
  return {
    input: place,
    set,
    /** いまの向きから、seconds を目安に、ゆっくり向きを変える。スクロールのように、行き先が何度も変わるとき */
    drift(to: number, seconds: number) {
      pointAt(to, height).forEach((value, axis) => axes[axis].setTargetAtTime(value, ctx.currentTime, seconds));
      lean.pan.setTargetAtTime(leanAt(to), ctx.currentTime, seconds);
    },
    /** at（音の時計の秒）に、その向きへ着くように動かす。続けて呼ぶと、順にたどる */
    moveTo(to: number, at: number) {
      const steps = Math.max(1, Math.ceil(Math.abs(to - last.angle) / STEP));
      for (let i = 1; i <= steps; i += 1) {
        const p = i / steps;
        const angleNow = last.angle + (to - last.angle) * p;
        const when = last.at + (at - last.at) * p;
        pointAt(angleNow, height).forEach((value, axis) => axes[axis].linearRampToValueAtTime(value, when));
        lean.pan.linearRampToValueAtTime(leanAt(angleNow), when);
      }
      last = { angle: to, at };
    },
  };
}
export type Place = ReturnType<typeof placeAround>;

/** 画面の左右の位置（-1〜1）を、向きに直す */
export const angleOf = (pan: number) => pan * 80;
/** 左右のどちらかの、正面から from〜to 度の間 */
export const somewhere = (from: number, to: number) => (from + Math.random() * (to - from)) * (Math.random() < 0.5 ? -1 : 1);
