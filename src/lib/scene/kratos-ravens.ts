import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import type { axeAct, Place } from './kratos-axe';
import { between, type Flurry } from './kratos-flurry';
import { seen, spot } from './kratos-sight';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 緑に光る、幽霊のからす。彫り物の上に止まっていて、たいまつのほうを向く。押すと、父の斧が射ぬき、羽になって散る。
 * 放たれたからすは、ふつうの黒いからすに戻って、お礼の章の山で待っている
 */
const PERCHES = ['top', 'about', 'analysis'] as const;
/** お礼の章で止まる所（山の彫り物の u）と、大きさ。左の峰・右の峰・それから、父の頭の上 */
const PEAKS = [[14.0, 25.4, 0.62], [65.0, 24.6, 0.56], [35.2, 7.8, 0.50]] as const;

const feet = (name: string): Place => () => {
  const at = document.querySelector(`[data-pin="${name}"]`)?.getBoundingClientRect();
  return at ? [at.left + at.width / 2, at.bottom] : null;
};

export function ravenAct(axe: ReturnType<typeof axeAct>, bits: Flurry) {
  for (const id of PERCHES) tell(`raven-${id}`, '');
  const flock = PERCHES.map((id, i) => ({
    name: `raven-${id}`, hit: poked(`raven-${id}`, 'raven', 'burst', 'throw', 'catch'), at: feet(`raven-${id}`),
    /** 声の高さ。3 羽が、同じ 1 羽に聞こえないように */
    tone: [1.02, 0.90, 1.10][i],
    /** 羽になった時刻と、斧に気づいた時刻 */
    freed: 1e9, startled: 1e9, last: [0, 0] as [number, number],
    face: 1, pose: 'perch', until: i * 1.7, hop: -1e6, cawed: -1e6, seenAt: -1e6, puff: 0,
  }));
  type Raven = typeof flock[number];
  /** 放たれた順 */
  const free: { face: number; look: boolean; until: number }[] = [];
  const size = () => (innerWidth < 1024 ? 0.53 : 0.86);

  /** 羽になって散る。from は、斧の来たほう */
  function burst(raven: Raven, from: readonly [number, number], now: number) {
    const f = size() * seen.unit, [x, y] = [raven.last[0], raven.last[1] - 3.1 * f];
    const blow = Math.sign(x - from[0]) || 1;
    raven.freed = now;
    // ここから先は、ページの中の場所として覚える（スクロールしても、光が、同じ板の上に残る）
    raven.last = [raven.last[0], raven.last[1] + scrollY];
    tell(raven.name, 'free');
    free.push({ face: 1, look: false, until: 0 });
    soundFX.playEgg('burst', { pan: Math.max(-0.8, Math.min(0.8, x / seen.wide * 1.6 - 0.8)) });
    for (let i = 0; i < (calm ? 5 : 22); i++) {
      const a = between(0, Math.PI * 2), speed = calm ? 0 : between(3, 17);
      bits.add({
        cell: `feather-${'abc'[i % 3]}`, x: x + between(-1.6, 1.6) * f, y: y + between(-1.8, 1.8) * f, vx: Math.cos(a) * speed + blow * (calm ? 0 : 7), vy: Math.sin(a) * speed * 0.8 - (calm ? 0 : 3),
        spin: calm ? 0 : between(-0.7, 0.7), flip: calm ? 0 : between(0.7, 1.7), fall: calm ? 0 : between(4.2, 6.0), drag: 2.3, sway: calm ? 0 : between(1.4, 3.4), beat: between(1.9, 3.2), size: between(0.95, 1.85) * size(), life: calm ? 2.2 : between(2.8, 5.4),
      }, now);
    }
    if (!calm) for (let i = 0; i < 22; i++) {
      const a = between(0, Math.PI * 2), speed = between(4, 22);
      bits.add({ cell: 'mote', x, y: y + between(-1, 1) * f, vx: Math.cos(a) * speed + blow * 4, vy: Math.sin(a) * speed, drag: 3.2, fall: -2.4, sway: 1.2, beat: 4, size: between(0.25, 0.8), life: between(0.7, 1.9) }, now);
    }
  }

  return {
    /** 1 コマ進める。止まっているからすの絵と、壁を照らす緑の光 */
    step(now: number, delta: number, moment: Moment) {
      const sprites: Sprite[] = [], ghosts: number[][] = [], [tx, ty] = seen.torch, f = size() * seen.unit;
      for (const raven of flock) {
        const pressed = raven.hit() > 0, spare = now - raven.freed;
        if (spare > 0) {
          // 散ったあとも、光は、ゆっくり消える
          if (spare < 2.4 && !calm) ghosts.push([raven.last[0], raven.last[1] - 3 * f - scrollY, 1.9 * Math.exp(-spare * 2.4)]);
          continue;
        }
        const at = raven.at();
        if (!at || at[1] < -2 * seen.unit || at[1] > seen.high + 9 * seen.unit) continue;
        raven.last = [at[0], at[1]];
        if (raven.seenAt < 0) raven.seenAt = now;
        const heart = [at[0], at[1] - 3.1 * f], pointed = isPointed(raven.name), far = Math.hypot(tx - heart[0], ty - heart[1]) / seen.unit;

        if (pressed && raven.startled > now) {
          if (calm) burst(raven, heart as [number, number], now);
          else if (axe.fetch(() => { const p = raven.at(); return p && [p[0], p[1] - 3.1 * f]; }, from => { raven.last = [...(raven.at() ?? raven.last)] as [number, number]; burst(raven, from, performance.now() / 1000); }, now)) { raven.startled = now + 0.10; keepDrawing(); }
        }
        // ふだんは、ときどき首をかしげる。たいまつが近いと、そちらを向く
        const was = raven.pose;
        if (now > raven.startled) raven.pose = 'start';
        else if (now - raven.cawed < 0.55) raven.pose = 'caw';
        else if (pointed || far < 11) {
          raven.pose = 'look';
          if (Math.abs(tx - heart[0]) > 2.2 * seen.unit) raven.face = tx < heart[0] ? -1 : 1;
          if (pointed && now - raven.cawed > 5) { raven.cawed = now; soundFX.playEgg('raven', { level: 0.75, rate: raven.tone, pan: heart[0] / seen.wide * 1.6 - 0.8 }); }
        } else if (now > raven.until) {
          raven.pose = raven.pose === 'perch' ? 'look' : 'perch';
          raven.until = now + (raven.pose === 'perch' ? between(2.4, 5.5) : between(0.8, 1.9));
        }
        if (raven.pose !== was) raven.hop = now;
        const hop = calm ? 0 : Math.exp(-(now - raven.hop) * 11), breath = calm ? 0 : 0.012 * Math.sin(now * 2.3 + raven.until);
        const flicker = calm ? 0.94 : 0.92 + 0.05 * Math.sin(now * 3.1) + 0.03 * Math.sin(now * 7.7), alpha = flicker * Math.min(1, (now - raven.seenAt) / 0.8);
        sprites.push({
          cell: raven.pose, at: [at[0] / seen.wide, 1 - (at[1] - (raven.pose === 'start' ? 0.5 * f * Math.min(1, (now - raven.startled) / 0.2) : 0)) / seen.high],
          size: f / seen.high, squash: [raven.face * (1 + 0.07 * hop - breath), 1 - 0.07 * hop + breath], alpha,
        });
        ghosts.push([heart[0], heart[1], 0.62 * alpha * (pointed ? 1.5 : 1)]);
        // 体から、光の粒がたちのぼる
        raven.puff -= delta;
        if (!calm && raven.puff < 0) {
          raven.puff = between(0.18, 0.55);
          bits.add({ cell: 'mote', x: heart[0] + between(-2.2, 1.4) * f, y: heart[1] + between(-1.2, 1.6) * f, vy: between(-1.6, -0.6), sway: 0.7, beat: between(1.5, 3), size: between(0.12, 0.30), life: between(1.2, 2.4), alpha: 0.8 }, now);
        }
      }

      const dawn = ramp(moment.chapter, 4.25, 4.75);
      if (dawn > 0) free.forEach((one, i) => {
        const [px, py, grown] = PEAKS[i], at = spot('summit', px, py);
        if (!at) return;
        if (Math.hypot(tx - at[0], ty - at[1]) < 12 * seen.unit) { one.look = true; one.face = tx < at[0] ? -1 : 1; }
        else if (now > one.until) { one.look = !one.look; one.until = now + between(1.4, 4.6); if (Math.random() < 0.3) one.face *= -1; }
        sprites.push({ cell: one.look ? 'free-look' : 'free-perch', at: [at[0] / seen.wide, 1 - at[1] / seen.high], size: grown * at[2] / seen.high, squash: [one.face, 1 + (calm ? 0 : 0.010 * Math.sin(now * 2.2 + i))], alpha: dawn });
      });

      ghosts.sort((a, b) => b[2] - a[2]);
      return { sprites, ghosts: ghosts.slice(0, 2) };
    },
  };
}
