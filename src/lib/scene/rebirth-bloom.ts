import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { between, type Bits, type Screen } from './bits';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * お礼の章の隕石に触ると、足もとから花が咲いてのび、一斉に隕石を見上げる。すると、地の底から昇る緑の光が太くなって、隕石を下から受けとめる。
 * 触った人が途中で会った、サボテンと雛も、花の間から見上げている
 */

/** 首の角度の段（scripts/scenes/rebirth_lilies.py の LOOKS）の、いちばん上 */
const TOP = 4;
/** 花が伸びはじめてから、顔を上げるまで。受けとめている時間と、ほどける時間 */
const GAZE = 1.7, GRIP = 1.5, HOLDS = 6.5, EBBS = 4.5;

interface Lily {
  tone: 'gold' | 'pale';
  /** 画面の横の位置（0〜1）と、根もとの高さ（画面の高さに対する割合） */
  x: number; y: number;
  size: number;
  /** 奥から 0・1・2 の列 */
  row: number;
  side: number;
  wait: number; phase: number;
  look: number; aim: number;
  /** マウスに押された傾き（m）と、その速さ */
  push: number; speed: number;
}

/** 地面の高さ。真ん中は低く、両わきほど高い。題名とボタンのうしろには、花を伸ばさない。狭い画面では、下の端の章の一覧に隠れないように、上げておく */
const bank = (x: number, wide: boolean) => (wide ? -0.175 : -0.045) + ramp(Math.abs(x - 0.5) * 2, 0.34, 1.05) * (wide ? 0.175 : 0.09);
/** 列ごとの、花の数・大きさ・地面からの高さ・明るさ */
const ROWS = [
  { count: 15, slim: 8, size: 0.36, up: 0.075, light: 0.62 },
  { count: 15, slim: 8, size: 0.46, up: 0.035, light: 0.82 },
  { count: 13, slim: 7, size: 0.58, up: -0.015, light: 1 },
];
const SLIM = 0.62;

function garden(aspect: number): Lily[] {
  const wide = aspect > 1;
  return ROWS.flatMap(({ count, slim, size, up }, row) => {
    const total = wide ? count : slim;
    return Array.from({ length: total }, (_, i) => {
      const x = -0.03 + 1.06 * (i + 0.5 + between(-0.36, 0.36)) / total, rim = Math.abs(x - 0.5) * 2, tall = between(0.84, 1.2);
      return {
        tone: Math.random() < 0.58 ? 'gold' as const : 'pale' as const, x, row, side: x > 0.5 ? -1 : 1, size: size * tall * (wide ? 1 : SLIM), y: bank(x, wide) + (up + between(-0.02, 0.02)) * (wide ? 1 : SLIM),
        wait: rim * 0.8 + between(0, 0.3), phase: between(0, 6.28), look: 0, aim: rim < 0.35 ? TOP - between(0.1, 0.5) : between(2.7, 3.5), push: 0, speed: 0,
      };
    });
  });
}

/** 根もとをうめる草。花より、少しだけ低い */
interface Tuft { x: number; y: number; row: number; size: number; side: number; cell: string }
const meadow = (aspect: number): Tuft[] => ROWS.flatMap(({ size, up }, row) => {
  const wide = aspect > 1, total = wide ? 22 : 11;
  return Array.from({ length: total }, (_, i) => {
    const x = (i + between(-0.3, 0.3)) / (total - 1);
    return { x, row, y: bank(x, wide) + (up - 0.03) * (wide ? 1 : SLIM), size: size * between(1.0, 1.35) * (wide ? 1 : SLIM), side: Math.random() < 0.5 ? 1 : -1, cell: Math.random() < 0.5 ? 'leaf-a' : 'leaf-b' };
  });
});

export function bloomAct(bits: Bits) {
  const touch = poked('meteor', 'meteor', 'bloom', 'rise');
  let lilies: Lily[] = [], tufts: Tuft[] = [], shape = 0;
  let bloomed = -1e6, held = -1e6, grip = 0, stir = 0, shed = 0;
  let mouse = [0, 0];
  tell('meteor', '');

  return {
    /** 隕石を受けとめる強さと、指されたときの震え。景色のシェーダーへ渡す */
    force: () => [grip, stir] as const,
    /** 花が、隕石を見上げているか */
    gazing: (now: number) => now - bloomed > GAZE && now - bloomed < 1e5,
    step(now: number, delta: number, { chapter, aspect, clock, pointer }: Moment, screen: Screen, met: boolean): Sprite[] {
      const fresh = touch(), seen = ramp(chapter, 4.5, 4.98);
      stir += ((isPointed('meteor') && !calm ? 1 : 0) - stir) * 0.12;
      if (!lilies.length || Math.abs(shape - aspect) > 0.05) { lilies = garden(aspect); tufts = meadow(aspect); shape = aspect; if (now - bloomed < 1e5) lilies.forEach(one => { one.look = one.aim; }); }
      if (fresh && now - held > GRIP + 1) {
        const first = now - bloomed > 1e5;
        soundFX.playEgg('meteor', { level: first ? 1 : 0.7 });
        if (first) { bloomed = now; soundFX.playEgg('bloom', { wait: 0.2 }); tell('meteor', 'bloomed'); }
        // 2 度目からも、石の音のあとに、光が昇る（同時に鳴ると、光が聞こえない）
        held = now + (first ? GAZE + 0.5 : 0.35);
        soundFX.playEgg('rise', { wait: held - now });
      }
      const age = now - bloomed, clutch = now - held;
      grip = clutch < 0 ? 0 : ramp(clutch, 0, GRIP) * (1 - ramp(clutch, GRIP + HOLDS, GRIP + HOLDS + EBBS));
      if (age < 1e5 && (age < 4 || clutch < GRIP + HOLDS + EBBS)) keepDrawing();
      if (seen <= 0 || age > 1e5) return [];

      const [px, py] = [(pointer[0] + 1) / 2, (pointer[1] + 1) / 2], drag = Math.max(-3, Math.min(3, (px - mouse[0]) / Math.max(delta, 0.004)));
      mouse = [px, py];
      const all: Sprite[] = [], add = (one: Sprite) => all.push(one);
      const drop = (1 - seen) * 0.45;
      const wide = aspect > 1, breeze = (at: number) => calm ? 0 : 0.012 * Math.sin(clock * 1.15 + at * 9) + 0.007 * Math.sin(clock * 2.3 + at * 21);
      const grass = ({ x, y, row, size, side, cell }: Tuft) => {
        const rim = Math.abs(x - 0.5) * 1.6, k = calm ? 1 : ramp(age, rim, rim + 0.9), shade = 0.58 * ROWS[row].light;
        add({ cell, at: [x, y - (1 - k) * 0.38 * size - drop], size, squash: [side * 1.25, 1], bend: side * breeze(x + row), alpha: calm ? ramp(age, 0, 0.6) : 1, tint: [shade, shade, shade] });
      };
      const flower = (one: Lily) => {
        const t = Math.max(0, age - one.wait), k = calm ? 1 : 1 - Math.exp(-t * 4.4) * Math.cos(t * 5.2);
        const goal = age > GAZE + one.wait * 0.55 || calm ? one.aim : Math.min(1.1, t * 1.4);
        one.look += (goal - one.look) * (calm ? 1 : 1 - Math.exp(-delta * 4.2));
        // マウスが通ると、押されてゆれる
        const near = Math.exp(-(((one.x - px) * aspect) ** 2 + (one.y + 0.38 * one.size - py) ** 2) / 0.012);
        one.speed += (-one.push * 60 - one.speed * 4.2 + near * drag * 9) * Math.min(delta, 0.04);
        one.push = Math.max(-0.16, Math.min(0.16, one.push + one.speed * Math.min(delta, 0.04)));
        const step = Math.min(TOP - 1, Math.floor(one.look)), mix = one.look - step, light = ROWS[one.row].light * (1 + 0.22 * grip);
        const pose = {
          at: [one.x, one.y - (1 - k) * 0.42 * one.size - drop] as const, size: one.size, squash: [one.side, 1] as const, bend: one.side * (breeze(one.x + one.phase) + (calm ? 0 : one.push)),
          turn: (one.x - 0.5) * 0.36 * Math.min(1, one.look / 3), alpha: calm ? ramp(age, 0, 0.6) : 1, tint: [light, light, light] as [number, number, number],
        };
        // 2 つの角度の間は、片方を濃いまま残して重ね、向こうが透けないようにする
        if (mix < 0.985) add({ ...pose, cell: `${one.tone}-${step}`, alpha: pose.alpha * Math.min(1, (1 - mix) * 2) });
        if (mix > 0.015) add({ ...pose, cell: `${one.tone}-${step + 1}`, alpha: pose.alpha * Math.min(1, mix * 2) });
      };
      for (const row of ROWS.keys()) {
        tufts.filter(one => one.row === row).forEach(grass);
        if (row === 1 && met) {
          // 途中で会ったサボテンも、うしろ姿で見上げている
          const k = calm ? 1 : ramp(age, 0.7, 1.5), x = wide ? 0.215 : 0.10;
          add({ cell: 'cactus-awe', at: [x, bank(x, wide) + 0.048 - (1 - k) * 0.4 - drop], size: wide ? 0.40 : 0.23, turn: calm ? 0 : 0.012 * Math.sin(now * 1.4), alpha: calm ? ramp(age, 0, 0.6) : 1 });
        }
        lilies.filter(one => one.row === row).forEach(flower);
      }

      // 受けとめている間、花びらが、光と一緒に昇っていく
      if (grip > 0.2 && !calm) {
        shed += delta * 11 * grip;
        for (; shed > 1; shed--) {
          const one = lilies[Math.floor(Math.random() * lilies.length)], size = one.size * screen.high;
          bits.add({ cell: `petal-${one.tone}`, x: one.x * screen.wide, y: (1 - one.y - 0.4 * one.size) * screen.high, size: size * between(0.55, 1), vx: (0.5 - one.x) * between(0.2, 0.7), vy: between(0.35, 0.9), fall: -0.16, sway: 0.24, beat: between(1.2, 2.4), flip: between(0.8, 2.2), spin: between(-0.5, 0.5), life: between(2.6, 4.4), alpha: 0.92, tint: [0.92, 1.12, 0.96] }, now);
        }
      }
      return all;
    },
  };
}
export type Bloom = ReturnType<typeof bloomAct>;
