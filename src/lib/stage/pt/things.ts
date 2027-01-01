import { Group, PlaneGeometry } from 'three';
import { rest } from '../../rest';
import { ajar } from './ajar';
import { doll } from './doll';
import { doorway } from './door';
import { hung, onWall } from './frames';
import { hall } from './hall';
import { stretch } from './halls';
import { clad, mesh } from './kit';
import { type Lap, LAPS } from './laps';
import { mist } from './mist';
import { LONGER } from './path';
import { pendant } from './pendant';
import { END, HALF, MID, TABLE, THICK } from './plan';
import { rack } from './rack';
import { shelf, type Rect, type Shape } from './shelf';
import type { Skins } from './skins';
import { table } from './table';
import { tales } from './tales';

/** うさぎの戸の置き場所：廊下の終わり・いま通ってきた所・霧の中（外から、こちらを向く）・描かない */
export type Gate = 'end' | 'entry' | 'out' | 'none';
/** 廊下に置くもの、ぜんぶ。同じ廊下を、何度も通るので、どの回も、同じ物を使い、明かりと、いくつかの物だけを替える */
export async function things(skin: Skins, sizes: Shape[]) {
  const all = new Group(), shell = hall(skin), door = await doorway(skin); await rest(); const lamps = [pendant(skin, 0), pendant(skin, 1)] as const, bath = ajar(skin), desk = table(skin); await rest();
  const rabbit = await doll(skin, rest), hooks = rack(skin), works = shelf(skin, sizes), stories = tales(skin), out = mist(), home = new Group(); await rest(); onWall(desk.all, 'left', [-HALF, 0, TABLE.z]);
  /** 写真館の、ぼかした背景の布 */
  const cloth = new PlaneGeometry(3.4, 3).translate(0, 1.2, -3.75), paint = clad(cloth, [0.20, 0.175, 0.13]), studio = mesh(paint, skin.card, false); studio.visible = false;
  let family = hung(skin, 0.36, 0.46), seat = ''; home.add(family.all); all.add(shell, door.all, lamps[0].all, lamps[1].all, bath.all, desk.all, rabbit.all, hooks.all, works.all, stories.all, out.all, home, studio); lamps.forEach(one => one.swing(0, 0)); let text = '', plain = false;
  return {
    all, shell, door, lamps, bath, desk, rabbit, hooks, works, stories, out, home, family: () => family,
    /** 家族写真の額 */
    frame({ x, y, w, h }: Rect) { const next = [x, y, w, h].map(v => v.toFixed(3)).join(); if (next === seat) return; seat = next; family.all.traverse(one => { (one as { geometry?: { dispose(): void } }).geometry?.dispose(); }); home.clear(); const edge = Math.min(0.055, w * 0.12); family = hung(skin, w - edge * 2, h - edge * 2, { wide: edge, deep: 0.032, kind: 'rich', tint: '#c39b80', back: 0.008 }); onWall(family.all, 'left', [-HALF, y, -x]); home.add(family.all); },
    /** 写真を写す間だけ、ぬいぐるみと、背景の布のほかを隠す */
    sit(on: boolean) { if (on) all.children.forEach(one => { one.visible = one === rabbit.all || one === studio; }); else studio.visible = false; },
    /** 鍵掛けを出さない（狭い窓では、鍵の札は、画面の部品のほうで見せる） */
    bare(on: boolean) { plain = on; },
    say(next: string) { if (next !== text) { text = next; desk.clock.say(next); } },
    /** lap 周めの廊下に整える。gate は、うさぎの戸の置き場所、every は、はじめの用意（ぜんぶを 1 度に描く） */
    dress(lap: number, gate: Gate, every = false, set: Lap = LAPS[lap]) {
      const inside = lap < 5, long = lap === 3 ? LONGER : 0; stretch(long); for (const one of [shell, desk.all, lamps[0].all, lamps[1].all]) one.visible = inside || every; bath.all.visible = (inside && lap !== 3) || every; home.visible = lap === 1 || every; hooks.all.visible = (lap === 1 && !plain) || every; works.all.visible = lap === 2 || every; stories.all.visible = lap === 3 || every; out.all.visible = !inside || every; if (every) stories.frames.forEach(one => { one.all.visible = true; });
      bath.set(set.gap); desk.call.rest(Boolean(set.off)); door.all.visible = gate !== 'none' || every; if (gate === 'end') { door.all.position.set(END + long, 0, -MID); door.all.rotation.y = -Math.PI / 2; } else if (gate === 'out') { door.all.position.set(0, 0, 0); door.all.rotation.y = Math.PI; } else { door.all.position.set(0, 0, THICK); door.all.rotation.y = 0; } rabbit.all.visible = every; if (every) studio.visible = true;
    },
    drop() { all.traverse(one => { (one as { geometry?: { dispose(): void } }).geometry?.dispose(); }); works.drop(); out.drop(); },
  };
}
export type Things = Awaited<ReturnType<typeof things>>;
