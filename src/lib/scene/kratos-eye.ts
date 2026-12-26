import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import { between } from './kratos-flurry';
import { seen } from './kratos-sight';

/**
 * 連絡先の章の、板の節。うしろに、世界を取り巻く大蛇の目がある。角笛を吹くと、木目が左右へよけて、目が開く。
 * 1 度目は、すき間からのぞくだけ。2 度目か、節を押すと、大きく開いて、たいまつを追う。何度もつつくと、鼻息でたいまつの火をしぼませて、閉じてしまう
 */
/** 目の絵の u で、穴の幅の半分がこの長さになるように、目の大きさを決める */
const FIT = 7.6;
/** 押す所の大きさに対する、開ききった穴の、幅の半分と高さの半分 */
const [WIDE, HIGH] = [0.78, 0.62];

export function eyeAct() {
  const hit = poked('eye', 'eye', 'blink', 'snuff');
  /** 開き具合（0〜1）と、起きている間・のぞいている間の終わり */
  let open = 0;
  let awake = -1e6;
  let woke = -1e6;
  let peek = -1e6;
  let shut = -1e6;
  let blown = -1e6;
  let blinks = 0;
  let calls = 0;
  let called = 99;
  let look = [0, 0];
  let aim = [0, 0];
  let turnsAt = 0;
  let pupil = 2.2;

  const pan = (x: number) => Math.max(-0.7, Math.min(0.7, x / seen.wide * 1.4 - 0.7));

  return {
    step(now: number, delta: number) {
      const at = document.querySelector('[data-pin="eye"]')?.getBoundingClientRect(), pressed = hit() > 0;
      const gone = now - blown;
      // 鼻息：火が 1 度だけ、すっとしぼんで、ゆっくり戻る
      seen.gust = gone < 3 ? 1 - 0.80 * Math.min(1, gone / 0.22) * (1 - Math.min(1, Math.max(0, gone - 0.5) / 2.2) ** 0.8) : 1;
      if (gone < 3) keepDrawing();
      if (!at?.width || at.bottom < -at.height * 0.4 || at.top > seen.high + at.height * 0.4) {
        open = 0;
        awake = -1e6;
        return null;
      }
      const x = at.left + at.width / 2, y = at.top + at.height / 2, wide = at.width * WIDE, high = at.height * HIGH, glare = wide / FIT;

      const wake = () => {
        if (now > awake) { woke = now; pupil = 3.0; blinks = 0; soundFX.playEgg('eye', { pan: pan(x) }); }
        awake = now + 15;
      };
      // 角笛
      if (seen.call[2] < called - 0.5) {
        calls++;
        if (calls > 1) wake(); else { peek = now + 4.2; soundFX.playEgg('eye', { level: 0.45, pan: pan(x) }); }
      }
      called = seen.call[2];
      if (pressed) {
        if (now > awake) wake();
        else if (now - woke > 0.7) {
          blinks++;
          // 音は、火が吹かれる瞬間に合わせて、少し遅らせる
          if (blinks > 2) { blown = now + 0.12; awake = now; soundFX.playEgg('snuff', { pan: pan(x), wait: 0.12 }); }
          else { shut = now; awake = now + 15; soundFX.playEgg('blink', { pan: pan(x), vary: 0.06 }); }
        }
      }

      const up = now < awake, blink = now - shut < 0.13, goal = blink ? 0.02 : up ? 1 : now < peek ? 0.21 : isPointed('eye') ? 0.10 : 0;
      const before = open, rush = blink ? 0.030 : goal < open ? 0.13 : now - shut < 1 ? 0.09 : up ? 0.34 : 0.22;
      open += (goal - open) * (calm ? 1 : 1 - Math.exp(-delta / rush));
      if (Math.abs(open - before) > 1e-4 || up) keepDrawing();
      // 開きはじめは、板がきしんで、ふるえる
      const creak = calm ? 0 : Math.exp(-(now - woke) * 3.4) * Math.sin(now * 61) * 0.16 * seen.unit;

      // 目は、なめらかにではなく、ぱっ、ぱっと動く
      const to = [seen.torch[0] - x, seen.torch[1] - y].map(v => v / glare), long = Math.hypot(to[0], to[1]), reach = Math.min(1, 2.7 / Math.max(long, 0.01));
      const want = calm ? [0, 0] : [to[0] * reach, to[1] * reach * 0.8];
      if (now > turnsAt && Math.hypot(want[0] - aim[0], want[1] - aim[1]) > 0.25) { aim = want; turnsAt = now + between(0.10, 0.34); }
      look = look.map((v, i) => v + (aim[i] - v) * (calm ? 1 : 1 - Math.exp(-delta / 0.035)));
      // ひとみは、火が近いほど細い
      const dark = Math.min(1, Math.max(0, (long - 3) / 30)), slit = 0.34 + 1.9 * dark * dark * (3 - 2 * dark);
      pupil += (slit * (seen.gust < 0.7 ? 1.7 : 1) - pupil) * (calm ? 1 : 1 - Math.exp(-delta / 0.28));

      const rest = 0.26 * seen.unit;
      return {
        rift: [x, y, rest + (wide - rest) * open + creak * open, high * (0.46 + 0.54 * Math.min(1, open * 1.6))],
        // 閉じている間は、すき間の奥で、ごくたまに、琥珀の光がよぎるだけ
        gaze: [look[0], look[1], pupil, 0.08 + (calm ? 0 : 0.42 * Math.max(0, Math.sin(now * 0.62)) ** 24) + 0.92 * Math.min(1, open / 0.3)], glare,
      };
    },
  };
}
