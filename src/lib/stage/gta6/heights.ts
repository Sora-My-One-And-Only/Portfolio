import { clamp, mix, ramp } from '../maths';
import type { airship } from './rides';
import { water } from './paint';
import { type Cue, lake, palm, type Panel, type Rest, skyline, studio } from './studio';

/** 飛行船：雲のあいだを、ゆっくり流れる。turn は、横腹の字が替わる出来事の秒（-1 は、ふだん） */
export function aloft(ship: Awaited<ReturnType<typeof airship>>, words: { usual: string; odd: () => readonly [string, string] }): Panel & { turn: number; near: number; at: typeof ship.all.position } {
  const set = studio({ clouds: 1, key: [0.30, 0.55, 0.78], back: [-0.60, 0.45, -0.60] }), { scene } = set; scene.add(ship.all); let odd = false;
  const panel = { studio: set, turn: -1, near: 0, at: ship.all.position, tick(cue: Cue) {
    const { time, hot } = cue, t = panel.turn, flip = t >= 0 && t > 0.7 && t < 8.4; if (flip !== odd) { odd = flip; if (odd) ship.board.write(...words.odd()); else ship.board.write(words.usual); } if (typeof document !== 'undefined' && t >= 0 && t < 0.2) { const [text, face] = words.odd(); void document.fonts.load(`128px ${face}`, text); }
    // 字を替える間は、鼻先を振って、横腹をこちらへ見せ直す
    const spin = t < 0 ? 0 : Math.sin(ramp(0, 1.4, t) * Math.PI) * 0.9 + Math.sin(ramp(7.7, 9.1, t) * Math.PI) * 0.9; ship.slide.value.x = (time * 0.035) % 1; ship.all.position.set(Math.sin(time * 0.17) * 0.22, Math.sin(time * 0.6) * 0.07, 0); ship.all.rotation.set(0.03 * Math.sin(time * 0.8), -0.16 + 0.05 * Math.sin(time * 0.3) + spin, 0.035 * Math.sin(time * 0.5) + (hot + panel.near) * 0.05);
    set.aim({ eye: [0, -1.5, 10], at: [0, -0.06, 0], wide: 2.75, high: 1.36 }, cue); set.sky.own.horizon.value = -0.25; set.sky.own.span.value = 1.35;
  } };
  return panel;
}

/** 夕焼けと、両わきの椰子。標志・電話・ボタンのうしろの、静かな景色 */
export async function dusk(rest: Rest): Promise<Panel> {
  const set = studio({ sun: [0.5, 0.10, 0.13], key: [-0.30, 0.60, 0.74], back: [0.20, 0.30, -0.93] }), { scene } = set, sea = water(); scene.add(lake(sea, -0.4)); await rest();
  const trees = [[-1, 0, 1, 6.6, 0.8], [1, 0.4, 4, 7.4, -0.9], [-1.5, -3, 2, 6.0, 0.5], [1.45, -3.4, 5, 6.2, -0.4], [-0.62, -9, 3, 5.4, 0.5], [0.70, -10, 6, 5.8, -0.5]].map(([x, z, seed, tall, lean]) => { const one = palm(seed, { tall, lean, dark: 0.55 }); scene.add(one.all); return { one, x, z }; }), city = skyline(31, 24, 58, [3, 10], 1.4); city.position.set(0, -0.6, -80); scene.add(city);
  return { studio: set, tick(cue) {
    const { aspect, time } = cue, far = 13, high = clamp(aspect < 1.4 ? 3.9 : 2.6, 2.2, 4.2), half = high * aspect; set.aim({ eye: [0, 1.7, far], at: [0, aspect < 1.4 ? 3.0 : 2.2, 0], wide: 1, high }, cue, 0.6);
    trees.forEach(({ one, x, z }) => { one.all.position.set(x * half * ((far - z) / far) * mix(0.90, 0.80, clamp(aspect - 0.6)), -0.5, z); one.sway(time, 1); });
  } };
}
