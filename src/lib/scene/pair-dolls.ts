import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { screenNow } from './bits';
import { DRAWS, type Crayon } from './pair-crayon';
import { EASE, hemAt, looseAt, SHUT, tween, type Hanging } from './pair-curtain';
import type { Room } from './pair-drawing';
import { carried, crestAt, onScreen, seamAt, SIDES, type Side } from './pair-ground';
import type { Point } from './ribbon';
import { ramp, type Moment } from './runner';
import { whenIdle, type Sprite } from './sprites';

/**
 * 表紙の丘のうしろに、左右 1 匹ずつ隠れた、ぬいぐるみのうさぎ。押すと、縫い目の糸を 1 本引き抜いて、布の裾をめくったまま、相方を待つ。
 * もう 1 匹も引くと、景色の布が幕のように開いて（pair-curtain.ts）、うしろで、子どもの絵（pair-crayon.ts）が描かれていく。
 * 片方だけでは開かない。急がせず、いくらでも待つ
 */

/** 立つ所：窓の端からの割合。1 m の長さ（画面の点）は、狭い窓ほど小さい */
const EDGE = 0.117;
export const metreOf = (aspect: number) => 2 * Math.min(0.27, 0.12 + aspect * 0.12);
/** 飛び出してから、糸をつかむまで・3 回引いて、抜くまで・ひと跳びの秒数 */
const GRAB = 0.5, HEAVE = 0.95, HOP = 0.42;
/** 幕を閉じはじめてから、人形が丘へ跳んで戻るまで（秒） */
const BACK = 0.3;
/** 丘のうしろに沈む深さ（m）：耳だけ・目まで・指されたとき・相方に呼ばれたとき */
const DEEP = { ears: 0.60, eyes: 0.42, over: 0.26, called: 0.22 };

type Floor = 'nest' | 'crest' | 'paper';
export interface Figure { sprite: Sprite; /** 隠れている丘の番号と、左右 */ den?: readonly [number, Side] }

/** 狭い画面では、題名の札が丘の手前まで来るので、1 つ奥の丘に立つ */
const hillOf = (aspect: number) => (aspect < 0.62 ? 2 : 1);
/** 絵を描ける所を、いまの画面から測る */
function roomNow(aspect: number, drape: number): Room | null {
  const [mark, plate, head] = ['.pr-cover-mark', '.pr-cover .pr-title', '.pr-header'].map(part => document.querySelector(part)?.getBoundingClientRect());
  if (!mark?.width || !plate || !head) return null;
  const { high } = screenNow(), up = (y: number) => 1 - 2 * (y + scrollY) / high, [top, foot] = [up(plate.top), up(plate.bottom)];
  return {
    aspect, drape, brim: 1 - 2 * (head.bottom + 10) / high, middle: (up(mark.top) + up(mark.bottom)) / 2, mark: 2 * mark.height / high,
    plate: { half: plate.width / high, top, foot }, doll: aspect * (1 - 2 * EDGE) - 0.31 * metreOf(aspect), ground: aspect < 0.62 ? top + 0.035 : (top + foot) / 2 - 0.02,
  };
}

export function dollsAct(crayon: Crayon) {
  const dolls = SIDES.map(side => ({
    side, key: side < 0 ? 'a' : 'b', hits: poked(side < 0 ? 'doll-a' : 'doll-b', 'hop', 'tug', 'unfold', 'scribble'),
    pulled: false, floor: 'nest' as Floor, was: 'nest' as Floor, hopped: -1e6, again: -1e6, deep: DEEP.ears,
    pin: null as readonly [number, number] | null,
  }));
  const tugs = [tween(), tween()], laces = [tween(), tween()], wide = tween();
  /** 幕が開く時刻。開いているか。描き始めてからの秒数。最後まで描いたか */
  let opens = Infinity, opened = false, time = -1, seen = false, met = false, scratch = 0, cheer = -1e6;
  let hanging: Hanging = SHUT, planned = false;
  tell('dolls', '');

  type Doll = typeof dolls[number];
  function hop(doll: Doll, floor: Floor, now: number, wait = 0) { doll.was = doll.floor; doll.floor = floor; doll.hopped = now + wait; }
  function shut(now: number) {
    opened = false; opens = Infinity;
    wide.aim(0, now, 0.95);
    for (const k of [0, 1]) { tugs[k].aim(0, now, 0.95); laces[k].aim(0, now, 0.8, EASE.smooth, 0.7); }
    for (const doll of dolls) { doll.pulled = false; if (doll.floor !== 'crest') hop(doll, 'crest', now, BACK); }
    soundFX.playEgg('unfold', { level: 0.6, rate: 0.92 });
    soundFX.playEgg('tug', { level: 0.5, rate: 1.15, wait: 0.85 });
  }
  function press(k: number, now: number, room: Room | null) {
    const doll = dolls[k], pan = doll.side * 0.5;
    met = true;
    // 幕を閉じるときは、布が動きだしてから、人形が丘へ跳んで戻る。音も、その順に鳴らす（いっぺんに鳴ると、どちらも聞き取れない）
    const closing = opened || opens < Infinity;
    soundFX.playEgg('hop', { pan, wait: closing ? BACK : 0 });
    if (closing) { shut(now); return; }
    if (doll.pulled) { doll.again = now; soundFX.playEgg('tug', { pan, level: 0.6, rate: 1.12 }); return; }
    if (room && !crayon.laidFor()) crayon.lay(room);
    doll.pulled = true;
    hop(doll, 'crest', now);
    laces[k].aim(1, now, HEAVE, EASE.heave, GRAB);
    tugs[k].aim(1, now, 1.2, EASE.bounce, GRAB + HEAVE * 0.8);
    soundFX.playEgg('tug', { pan, wait: GRAB - 0.04 });
    if (dolls[1 - k].pulled) opens = now + (calm ? 0 : GRAB + HEAVE + 0.2);
  }

  return {
    met: () => met,
    /** 子どもの絵を、最後まで見たか */
    seen: () => seen,
    hanging: () => hanging,
    /** 描いた秒数。めくれた裾から見える分だけなら -1、幕が閉じていれば null */
    drawn: () => (hanging.tug[0] + hanging.tug[1] + hanging.wide > 0.001 ? time : null),
    pins: () => dolls.map(({ pin }) => pin),
    step(now: number, delta: number, moment: Moment): { figures: Figure[]; yarns: Point[][] } {
      const { aspect, chapter } = moment, m = metreOf(aspect), hill = hillOf(aspect), away = chapter > 0.9;
      const presses = dolls.map(doll => doll.hits());
      const grip = Math.max(0.014, aspect * 2 * EDGE - 0.262 * m), drape = aspect * (aspect > 1.15 ? 0.17 : 0.12);
      if (away) {
        // 章を離れたら、幕は縫い直してある。出てきたうさぎは、もう隠れない
        opened = false; opens = Infinity; hanging = SHUT;
        for (const one of [...tugs, ...laces, wide]) one.set(0);
        for (const doll of dolls) { doll.pulled = false; doll.floor = doll.was = met ? 'crest' : 'nest'; doll.pin = null; }
        tell('dolls', met ? 'out' : '');
        return { figures: [], yarns: [] };
      }
      const measure = () => roomNow(aspect, grip + drape), room = met || presses.some(Boolean) ? measure() : null;
      // 絵の割り付けは、まだ何も起きていない、暇なうちに済ませておく
      if (!planned) whenIdle(() => { const free = measure(); if (free && !met) crayon.lay(free); });
      planned = true;
      presses.forEach((count, k) => { if (count) press(k, now, room); });
      if (now >= opens && !opened) {
        opened = true; opens = Infinity;
        wide.aim(1, now, 1.5, EASE.bounce);
        for (const doll of dolls) hop(doll, 'paper', now, 0.22);
        soundFX.playEgg('unfold');
      }
      // 窓の形が変わったら、絵も割り付け直す
      const old = crayon.laidFor();
      if (old && room && Math.abs(old.aspect - aspect) + Math.abs(old.plate.half - room.plate.half) + Math.abs(old.middle - room.middle) > 0.004) crayon.lay(room);
      if (opened) {
        if (calm) time = 1e3;
        else if (wide.at(now) > 0.96 || time >= 0) time = Math.max(0, time) + delta;
        if (!seen && time >= crayon.ends()) { seen = true; cheer = now; }
        if (time < DRAWS + 0.3 && time > scratch) {
          soundFX.playEgg('scribble', { level: 0.5, pan: Math.sin(time * 2.1) * 0.5, rate: 0.95 + 0.12 * Math.random() });
          scratch = time + 0.85;
        }
      }
      tell('dolls', opened ? 'open' : met ? 'out' : '');

      // 下へ送ると、幕は、送った分だけ閉じていく
      const near = 1 - ramp(chapter, 0.08, 0.5), sewn = 1 - ramp(chapter, 0.28, 0.6), ground = (room?.ground ?? -0.86) + 0.012;
      const strain = dolls.map(({ again }) => (calm ? 0 : Math.exp(-(now - again) * 4) * Math.sin(Math.min(9, now - again) * 9)));
      hanging = {
        tug: [0, 1].map(k => Math.max(0, tugs[k].at(now) + 0.16 * strain[k]) * near) as [number, number], laced: laces.map(one => one.at(now) * sewn) as [number, number],
        wide: wide.at(now) * near, tie: [grip, ground + 0.42 * m, drape, drape * 0.45],
      };

      const figures: Figure[] = [], yarns: Point[][] = [];
      let moving = opened && time < crayon.ends() + 0.2;
      dolls.forEach((doll, k) => {
        const { side, key } = doll, x = side * aspect * (1 - 2 * EDGE) + carried(hill, side, moment), other = dolls[1 - k];
        const over = isPointed(`doll-${key}`), peeks = calm || (now + k * 3.1) % 7.4 < 2.6;
        const goal = over ? DEEP.over : other.pulled ? DEEP.called : peeks ? DEEP.eyes : DEEP.ears;
        doll.deep += (goal - doll.deep) * (calm ? 1 : 1 - Math.exp(-delta * 7));
        if (Math.abs(goal - doll.deep) > 0.004) moving = true;
        const crest = crestAt(x, hill, side, moment) - 0.012, level = { nest: crest - doll.deep * m, crest, paper: crest + (ground - crest) * near };
        const t = calm ? 1 : Math.min(1, Math.max(0, (now - doll.hopped) / HOP)), air = t > 0 && t < 1, landed = now - doll.hopped - HOP;
        const y = level[doll.was] + (level[doll.floor] - level[doll.was]) * EASE.smooth(t) + Math.sin(Math.PI * t) * (doll.was === 'nest' ? 0.42 : 0.2) * m;
        const pulling = doll.pulled && doll.floor === 'crest' && t === 1, glad = now - cheer < 2.2, laced = laces[k].at(now);
        const cell = air ? 'jump' : doll.floor === 'paper' && t === 1 ? 'hold' : pulling ? 'pull' : over || other.pulled || (doll.floor === 'nest' && doll.deep < 0.34) ? 'wave' : 'stand';
        // 引くたびに、体ごと外へ傾く。抜けきったあとは、裾の重さに、足をふんばる
        const beat = laced > 0 && laced < 1 ? Math.sin(Math.PI * ((now * 3 / HEAVE) % 1)) : 0;
        const lean = pulling ? 0.07 + 0.10 * beat + 0.12 * Math.max(0, strain[k]) + (calm ? 0 : 0.012 * Math.sin(now * 11)) : cell === 'wave' && !calm ? 0.05 * Math.sin(now * 7.5) : 0;
        const plop = calm || landed < 0 || landed > 2 ? 0 : Math.exp(-landed * 6) * Math.cos(landed * 17), breath = calm ? 0 : 0.008 * Math.sin(now * 2.1 + k);
        const bounce = glad && !calm && doll.floor === 'paper' ? Math.abs(Math.sin((now - cheer) * 7)) * 0.07 * m * (1 - (now - cheer) / 2.2) : 0;
        if (air || pulling || cell === 'wave' || plop || glad || now < doll.hopped) moving = true;
        // 丘の縁を越えるまでは、丘のうしろにいる
        const hidden = doll.floor === 'nest' || (doll.was === 'nest' && t < 0.42), turn = -side * lean, [px, py] = onScreen(x, y + bounce, aspect), size = m / 2;
        const pose = { size, turn, squash: [1 + 0.10 * plop - breath, 1 - 0.12 * plop + breath] as const, bend: calm ? 0 : 0.012 * Math.sin(now * 1.4 + k * 2) + 0.05 * plop * side };
        if (!hidden) {
          const lift = Math.max(0, y + bounce - level[doll.floor]) / m;
          figures.push({ sprite: { cell: 'shade', at: onScreen(x + 0.02 * m, level[doll.floor] + 0.004, aspect), size: size * 0.62, alpha: 0.5 * Math.max(0.2, 1 - lift * 1.8) } });
          figures.push({ sprite: { ...pose, cell: `${key}-${cell}`, at: [px + 0.008 / aspect, py - 0.008], alpha: 0.24, tint: [0.10, 0.04, 0.02] } });
        }
        figures.push({ sprite: { ...pose, cell: `${key}-${cell}`, at: [px, py] }, ...(hidden && { den: [hill, side] as const }) });
        const top = 1.0 - (hidden ? doll.deep : 0);
        doll.pin = onScreen(x, (hidden ? crest + top * m / 2 : y + 0.5 * m), aspect);

        // 引き抜いた糸：手もとから、まだ縫ってある所と、裾の縁へ。余った分は、足もとに、輪になってたまる
        if (laced <= 0 || !doll.pulled) return;
        const [mx, my] = [-side * 0.205 * m, 0.33 * m], mitt: Point = [x + mx * Math.cos(turn) - my * Math.sin(turn), y + mx * Math.sin(turn) + my * Math.cos(turn)];
        const strand = ([ex, ey]: Point, sag: number): Point[] => Array.from({ length: 25 }, (_, n) => { const u = n / 24; return [mitt[0] + (ex - mitt[0]) * u, mitt[1] + (ey - mitt[1]) * u - sag * 4 * u * (1 - u)]; });
        if (!opened) {
          yarns.push(strand([hemAt(mitt[1], side, hanging, aspect, chapter) + side * 0.012, mitt[1] - 0.02], pulling ? 0.012 : 0.03));
          const height = looseAt(laced);
          if (laced < 1) yarns.push(strand([seamAt(height, chapter), height], 0.03 + 0.05 * (1 - beat)));
        }
        yarns.push(Array.from({ length: Math.round(24 + 116 * laced) }, (_, n) => {
          const a = n * 0.21, r = (0.115 + 0.05 * Math.sin(n * 0.093 + 1)) * m;
          return [x + side * (0.20 + 0.05 * Math.sin(n * 0.047)) * m + Math.cos(a) * r, level[doll.floor] + (0.03 + 0.012 * Math.cos(n * 0.061)) * m + Math.sin(a) * r * 0.40];
        }));
      });

      if (opened && time >= 0 && !calm) crayon.tips(time).forEach((tip, k) => {
        if (!tip) return;
        const at = onScreen(tip.x, tip.y + (tip.lifted ? 0.02 : 0), aspect), turn = SIDES[k] * -0.55, size = m / 2 * 0.92;
        figures.push({ sprite: { cell: 'crayon', at: [at[0] + (tip.lifted ? 0.012 : 0.004) / aspect, at[1] - (tip.lifted ? 0.016 : 0.004)], size, turn: turn * 1.12, alpha: 0.24, tint: [0.10, 0.04, 0.02] } });
        figures.push({ sprite: { cell: 'crayon', at, size, turn, tint: tip.ink } });
      });
      if (moving) keepDrawing();
      return { figures, yarns };
    },
  };
}
export type Dolls = ReturnType<typeof dollsAct>;
