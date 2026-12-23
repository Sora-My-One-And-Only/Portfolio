import { useContext, useState, type CSSProperties, type FC } from 'react';
import { useGaze } from '../../../hooks/useGaze';
import { EMERGE_AFTER, LampContext } from '../../../lib/lamp';

interface Drifter {
  /** 漂う範囲の中心（画面に対する %）と、直径（rem） */
  x: number; y: number; size: number;
  /** 横と縦に動く幅（vw と vh）と、片道にかかる秒数。横と縦の周期をずらして、同じ道を二度通らないようにする */
  dx: number; dy: number; tx: number; ty: number;
  /** まばたきの間隔（秒）。そろって閉じないよう、ばらばらにする */
  blink: number;
  /** 奥にあるものほど、暗く、ぼかす */
  glow: number; blur: number;
}

// 手前・中ほど・奥を混ぜて、文章の後ろにも余白にも来るように散らす。真ん中の穴が後ろを隠すので、奥のものから並べる。
const DRIFTERS: Drifter[] = [
  { x: 64, y: 54, size: 20, dx: -14, dy: 14, tx: 71, ty: 59, blink: 17, glow: 0.2, blur: 8 },
  { x: 30, y: 60, size: 15, dx: 18, dy: -18, tx: 61, ty: 47, blink: 13, glow: 0.28, blur: 4 },
  { x: 6, y: 86, size: 8, dx: 24, dy: -30, tx: 53, ty: 41, blink: 11, glow: 0.4, blur: 2 },
  { x: 84, y: 34, size: 9.5, dx: -20, dy: 26, tx: 43, ty: 29, blink: 9.4, glow: 0.52, blur: 0.8 },
  { x: 92, y: 82, size: 5, dx: -34, dy: -20, tx: 39, ty: 25, blink: 7.3, glow: 0.58, blur: 0.4 },
  { x: 12, y: 22, size: 6, dx: 16, dy: 22, tx: 31, ty: 23, blink: 8.1, glow: 0.64, blur: 0 },
  { x: 52, y: 78, size: 4, dx: 30, dy: -24, tx: 27, ty: 37, blink: 6.2, glow: 0.72, blur: 0 },
  { x: 70, y: 12, size: 2.8, dx: -26, dy: 30, tx: 21, ty: 33, blink: 5.7, glow: 0.76, blur: 0 },
  { x: 44, y: 32, size: 2.2, dx: -30, dy: 26, tx: 24, ty: 19, blink: 6.8, glow: 0.72, blur: 0 },
];

/** 1 つずつ浮かび上がるまで（秒）。割れた直後は目が慣れるのを待って奥のものからゆっくり、暗くなってから開いたときは早めに出す */
const EMERGING = {
  slow: { wait: EMERGE_AFTER, step: 0.9, length: 6 },
  quick: { wait: 0.4, step: 0.3, length: 2.4 },
};

/**
 * 自己紹介の 2 階層目に隠れた O。明かりが割れて暗くなると、赤い輪が目のように漂い、こちらを見ている。
 * 輪の真ん中の穴を訪問者のほうへ寄せて、瞳が動いたように見せる（hooks/useGaze.ts）。瞳は描かず、文字の O として読めるようにしておく。
 * 明かりがある間は消えていて、動きも止まる（見た目と動きは styles/omote-drift.css）。
 */
export const DriftingLetters: FC = () => {
  const room = useGaze<HTMLDivElement>();
  const dark = useContext(LampContext) === 'out';
  // 開いたときに明かりがあったかどうか。途中で割れても変えない。
  const [{ wait, step, length }] = useState(dark ? EMERGING.quick : EMERGING.slow);
  return (
    <div className="omote-drift" aria-hidden="true">
      <div ref={room} className="omote-drift-room">
        {DRIFTERS.map(({ x, y, size, dx, dy, tx, ty, blink, glow, blur }, i) => (
          <span key={i} className="omote-drift-x" style={{
            left: `${x}%`, top: `${y}%`, '--dx': `${dx}vw`, '--dy': `${dy}vh`, '--tx': `${tx}s`, '--ty': `${ty}s`, '--blink': `${blink}s`,
            // 途中から始めて、開いた瞬間からばらばらに動いているようにする。
            '--start': `${-7 * (i + 1)}s`,
            '--emerge': `${length}s`, '--wait': `${(wait + i * step).toFixed(1)}s`,
            '--glow': glow, '--rem': size, '--blur': `${blur}px`,
          } as CSSProperties}>
            <span className="omote-drift-y">
              <span className="omote-drift-ring" data-gaze><i /></span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};
