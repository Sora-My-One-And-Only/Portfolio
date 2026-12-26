import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, mail, poked, tell } from '../stage/egg';
import { between, type Flurry } from './kratos-flurry';
import { rects, seen, spot } from './kratos-sight';
import type { Thing } from './kratos-things';

/**
 * 小舟の父が背負っている斧。壁の古い傷か、何もない板を押すと、彫り物から本物の鉄になって抜け出し、回りながら飛んで、板に刺さり、まわりに霜が広がる。
 * もう一度押すと、父の背中へ帰る。表紙がずっと上にある章では、画面の上から飛んできて、上へ帰る
 */
type Point = readonly [number, number];
/** いまの画面の中の場所。その章が画面にない間は null */
export type Place = () => Point | null;

interface Leg { from: Place; to: Place; since: number; takes: number; turns: [number, number]; sizes: [number, number]; bow: Point; then: (at: Point) => void }

/** 古い傷のある所。部品は components/worlds/kratos/KratosEggs.tsx */
const SCARS = ['top', 'end'] as const;
/** 父の背中にあるときの傾きと、板に刺さったときの傾き */
const [CARVED, STUCK] = [-0.54, -0.40];
const TAU = Math.PI * 2;
/** 刃の入った所から見た、斧の回る軸の場所（斧の u） */
const AXLE: Point = [3.4, 0.8];
/** 抜け出すまでの溜めと、飛んでいる時間（秒）。からすを射ぬいたあとは、散る音と、つかむ音が重ならないよう、弧を描いて、少し長く飛ぶ */
const [WIND, FLIGHT, HOMING, ROUND] = [0.14, 0.50, 0.55, 0.70];

/** 画面の部品（押す所）の真ん中 */
export const pinned = (name: string): Place => () => {
  const at = document.querySelector(`[data-pin="${name}"]`)?.getBoundingClientRect();
  return at ? [at.left + at.width / 2, at.top + at.height / 2] : null;
};
/** いま画面の (x, y) にある、壁の点。スクロールしても、窓の大きさが変わっても、同じ板の上にある */
export function planted(x: number, y: number): Place {
  const home = rects('.kr-section').find(({ at }) => y >= at.top && y <= at.bottom);
  if (!home) return () => null;
  const { id } = home.element, u = (x - home.at.left) / seen.unit, v = (y - home.at.top) / seen.unit;
  return () => {
    const at = document.getElementById(id)?.getBoundingClientRect();
    return at ? [at.left + u * seen.unit, at.top + v * seen.unit] : null;
  };
}

export function axeAct(chips: Flurry) {
  tell('axe', '');
  const scars = SCARS.map(id => ({ name: `scar-${id}`, hit: poked(`scar-${id}`, 'throw', 'stick', 'recall'), at: pinned(`scar-${id}`), warm: 0 }));
  const frosts = [0, 1].map(() => ({ at: (() => null) as Place, born: -1e6, melts: -1e6, reach: 0 }));
  let leg: Leg | null = null;
  let stuck: { at: Place; name: string; since: number } | null = null;
  let shown = 0;
  let caught = -1e6;

  /** 章を縦に積む画面では、斧も小さく */
  const scale = () => (innerWidth < 1024 ? 0.44 : 0.66);
  /** 父の背中。画面の外にあるときは、その方角の、画面のすぐ外 */
  const back: Place = () => {
    const at = spot('axe', 5.5, 4.95);
    return at && [at[0], Math.max(-9 * seen.unit, Math.min(seen.high + 9 * seen.unit, at[1]))];
  };
  const backSize = () => scale() === 0.66 ? 0.66 : 0.66 * (spot('axe', 0, 0)?.[2] ?? seen.unit) / seen.unit;
  const axle = (at: Place): Place => () => { const p = at(), f = scale() * seen.unit; return p && [p[0] + AXLE[0] * f, p[1] + AXLE[1] * f]; };
  const pan = (at: Point | null) => at ? Math.max(-0.8, Math.min(0.8, at[0] / seen.wide * 1.6 - 0.8)) : 0;

  function splinters(at: Point, many: number, now: number) {
    for (let i = 0; i < many; i++) chips.add({
      cell: i % 2 ? 'chip-a' : 'chip-b', x: at[0] + between(-0.6, 0.6) * seen.unit, y: at[1] + between(-2, 1.4) * seen.unit,
      vx: between(-9, 13), vy: between(-15, 1), spin: between(-14, 14), flip: between(4, 12), fall: 46, drag: 1.2, size: between(0.45, 1.0) * scale() / 0.66, life: between(0.55, 0.95),
    }, now);
  }
  function chill(at: Place, now: number) {
    const slot = frosts[0].melts > now ? frosts[1] : frosts[0];
    Object.assign(slot, { at, born: now, melts: 1e9, reach: 6.4 * scale() / 0.66 });
  }
  const melt = (now: number) => { for (const one of frosts) if (one.melts > now) one.melts = now; };

  /** いまある所（刺さった板か、父の背中）から抜け出す */
  function leave(now: number, quiet = false) {
    const from = stuck ? axle(stuck.at) : back, sizes = stuck ? scale() * 1.08 : backSize(), lean = stuck ? STUCK : CARVED;
    if (stuck) {
      const at = stuck.at();
      if (at && !calm) splinters(at, 5, now);
      melt(now);
      tell('axe', '');
    }
    stuck = null;
    if (!quiet) soundFX.playEgg('throw', { pan: pan(from()) });
    return { from, size: sizes, lean };
  }
  function land(at: Place, name: string, now: number) {
    stuck = { at, name, since: now };
    chill(at, now);
    const p = at();
    if (p && !calm) splinters(p, 13, now);
    tell('axe', name);
  }
  function home(from: Place, size: number, lean: number, now: number, wait = 0) {
    leg = { from, to: back, since: now + wait, takes: HOMING, turns: [lean, CARVED - TAU * 3], sizes: [size, backSize()], bow: [0, -7], then: () => { caught = performance.now() / 1000; } };
  }

  /** 板へ投げる */
  function cast(at: Place, name: string, now: number) {
    // 動きを減らす設定では、飛ばずに、刺さった所から始める。音は、同じように返す
    if (calm) { stuck = null; melt(now); land(at, name, now); soundFX.playEgg('stick', { pan: pan(at()) }); return; }
    const { from, size, lean } = leave(now), to = axle(at);
    leg = { from, to, since: now + WIND, takes: FLIGHT, turns: [lean, STUCK + TAU * 3], sizes: [size, scale() * 1.12], bow: [0, -5], then: () => land(at, name, performance.now() / 1000) };
    soundFX.playEgg('stick', { pan: pan(at()), wait: WIND + FLIGHT - 0.02 });
  }
  /** 父のもとへ帰す */
  function recall(now: number) {
    if (!stuck) return;
    if (calm) { stuck = null; melt(now); tell('axe', ''); soundFX.playEgg('catch', { pan: pan(back()) }); return; }
    soundFX.playEgg('recall', { pan: pan(stuck.at()) });
    const { from, size, lean } = leave(now, true);
    home(from, size, lean, now, 0.10);
  }

  /** 刺さった斧が、文字・絵・ほかの彩蛋・大蛇の胴に重ならないか */
  function clear(x: number, y: number) {
    const f = scale() * seen.unit, box = [x - 4 * f, y - 6.5 * f, x + 9 * f, y + 13.5 * f], fat = seen.girth / 2;
    const hits = (l: number, t: number, r: number, b: number) => l < box[2] && r > box[0] && t < box[3] && b > box[1];
    for (let i = 0; i < seen.burnt; i++) { const [cx, cy, w, h] = seen.soot.subarray(i * 4, i * 4 + 4); if (hits(cx - w, cy - h, cx + w, cy + h)) return false; }
    // 大蛇の胴は、章ごとに左右の端を入れ替わりに下り、章の境目を渡る（描き方は kratos-carving.ts の coil）
    const chapters = rects('.kr-section'), right = chapters.findIndex(({ at }) => y >= at.top && y <= at.bottom) % 2 > 0;
    if (box[0] < (right ? 0 : seen.edge + fat) || box[2] > seen.wide - (right ? seen.edge + fat : 0)) return false;
    // 柄は、少し掛かってもいい
    if (chapters.slice(1).some(({ at }) => Math.abs(y - at.top) < fat + 5 * f)) return false;
    return !rects('.kr-section :is(img, a, button, h2, h3, dl, .kr-cover-mark, .kr-boss, footer), .kr-header').some(({ at }) => at.width > 0 && hits(at.left, at.top, at.right, at.bottom));
  }
  /** 押された所に、いちばん近い、何もない板。まわりに、斧の入る所がなければ null */
  function bare(x: number, y: number): Point | null {
    for (let ring = 0; ring < 7; ring++) for (let i = 0; i < (ring ? 10 : 1); i++) {
      const a = i / 10 * TAU + ring, at: Point = [x + Math.cos(a) * ring * 1.7 * seen.unit, y + Math.sin(a) * ring * 1.7 * seen.unit];
      if (at[1] > 0 && at[1] < innerHeight && clear(...at)) return at;
    }
    return null;
  }

  return {
    /** からすを射ぬいて、そのまま帰ってくる */
    fetch(at: Place, hit: (from: Point) => void, now: number) {
      if (leg) return false;
      const { from, size, lean } = leave(now), start = from();
      leg = {
        from, to: at, since: now + WIND, takes: 0.40, turns: [lean, lean + TAU * 2.4], sizes: [size, scale() * 0.95], bow: [0, -4],
        then: p => {
          hit(start ?? p);
          home(() => at() ?? p, scale() * 0.95, lean + TAU * 2.4, performance.now() / 1000);
          if (leg) { leg.takes = ROUND; leg.bow = [(p[0] - (start?.[0] ?? 0)) / seen.unit * 0.8, -12]; }
          // 回って戻る風の音が 0.2 秒あって、そのあとに、つかむ
          soundFX.playEgg('catch', { pan: pan(back()), wait: ROUND - 0.22 });
        },
      };
      return true;
    },
    away: () => stuck !== null || leg !== null,
    /** 1 コマ進める。置く物・霜・彫り物の抜けた跡 */
    step(now: number, delta: number) {
      const things: Thing[] = [];
      const words = mail('plank'), fresh = scars.filter(scar => scar.hit() > 0);
      if (!leg) {
        if (fresh.length) {
          const [scar] = fresh;
          if (stuck?.name === scar.name) recall(now); else cast(scar.at, scar.name, now);
        } else if (words.length) {
          const [x, y] = words[words.length - 1].split(' ').map(Number), spare = stuck ? null : bare(x, y);
          if (stuck) recall(now); else if (spare) cast(planted(...spare), 'plank', now);
        }
      }

      // 古い傷：割れ目のまわりに、まだ、かすかに霜が残っている。指すと、少し広がる
      let old = [0, 0, 0, 0];
      for (const scar of scars) {
        const goal = isPointed(scar.name) ? 1 : 0;
        scar.warm += (goal - scar.warm) * (calm ? 1 : 1 - Math.exp(-delta / 0.16));
        const at = scar.at();
        if (!at || stuck?.name === scar.name || at[1] < -9 * seen.unit || at[1] > seen.high + 9 * seen.unit) continue;
        things.push({ cell: 'scar', at, size: scale() * 0.95, set: true });
        old = [at[0], at[1], (2.1 + 1.7 * scar.warm) * scale() / 0.66, 0.42 + (calm ? 0 : 0.10 * Math.sin(now * 1.3)) + 0.5 * scar.warm];
      }

      // 父の斧：指されると、背中でかたかた鳴る
      const carved = document.querySelector<HTMLElement>('[data-relief="axe"]');
      const eager = !calm && !leg && !stuck && scars.some(scar => isPointed(scar.name));
      if (carved) {
        const away = leg !== null || stuck !== null, tilt = eager ? `${(1.3 * Math.sin(now * 43)).toFixed(2)}` : '0';
        carved.toggleAttribute('data-gone', away);
        if (carved.style.getPropertyValue('--turn') !== tilt) carved.style.setProperty('--turn', tilt);
        carved.toggleAttribute('data-lit', eager || now - caught < 0.7);
      }

      if (leg) {
        const { from, to, since, takes, turns, sizes, bow } = leg, p = from(), q = to();
        const t = Math.max(0, Math.min(1, (now - since) / takes)), wind = Math.max(0, Math.min(1, (since - now) / WIND));
        if (p && q) {
          const u = 1 - t, f = seen.unit, mid = [(p[0] + q[0]) / 2 + bow[0] * f, (p[1] + q[1]) / 2 + bow[1] * f];
          const at = [0, 1].map(k => u * u * p[k] + 2 * u * t * mid[k] + t * t * q[k]) as [number, number];
          const size = (sizes[0] + (sizes[1] - sizes[0]) * t) * (1 + 0.42 * Math.sin(t * Math.PI)) * (1 + 0.08 * (1 - wind) * (t === 0 ? 1 : 0));
          const speed = (turns[1] - turns[0]) / takes;
          things.push({ cell: 'fly', at, size, turn: turns[0] + (turns[1] - turns[0]) * t + (t === 0 ? 0.05 * Math.sin(now * 60) : 0), blur: t === 0 ? 0 : speed * 0.014, glow: 1.6, lift: Math.max(0.001, Math.sin(t * Math.PI)) });
        }
        if (t >= 1) {
          const { then } = leg, at = q ?? p ?? [0, 0];
          leg = null;
          then(at);
        }
      }
      if (stuck) {
        const at = stuck.at(), age = now - stuck.since;
        // 刺さった勢いで、柄がふるえる
        const shake = calm ? 0 : 0.14 * Math.exp(-age * 5.2), held = isPointed(stuck.name) && !calm ? 0.010 * Math.sin(now * 38) : 0;
        shown += ((isPointed(stuck.name) ? 1 : 0) - shown) * (1 - Math.exp(-delta / 0.16));
        if (at) things.push({ cell: 'stuck', at, size: scale(), set: true, sway: [(shake * Math.sin(age * 64) + held) * 8, (shake * Math.cos(age * 57) * 0.6) * 8], glow: 1 + 0.12 * Math.sin(now * 2.1) + 1.4 * Math.exp(-age * 2.5) + 0.6 * shown });
      }

      const frost = frosts.map(({ at, born, melts, reach }) => {
        const p = at(), grown = calm ? 1 : 1 - Math.exp(-(now - born) / 0.42), left = calm ? (now < melts ? 1 : 0) : 1 - Math.max(0, Math.min(1, (now - melts) / 2.6));
        return p && left > 0 && now - born < 1e5 ? [p[0], p[1], reach * grown, left * left * (3 - 2 * left)] : [0, 0, 0, 0];
      });
      if (leg || (stuck && now - stuck.since < 2.5) || eager || frosts.some(one => now - one.melts < 2.7 && now > one.melts)) keepDrawing();
      return { things, frost: [...frost, old] };
    },
  };
}
