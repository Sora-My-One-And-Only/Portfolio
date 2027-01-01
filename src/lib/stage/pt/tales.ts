import { Group, type Texture } from 'three';
import { hung, type Hung, onWall } from './frames';
import { mix, ramp } from '../maths';
import { mesh } from './kit';
import { FIRST, GAP, TALES } from './path';
import { AJAR, FAR, HALF, lightAt } from './plan';
import { heap } from './heap';
import type { Rect } from './shelf';
import type { Skins } from './skins';

/** 記事の壁：明かりの消えた、長い長い廊下に並ぶ、12 枚の額。懐中電灯で照らした分だけ、絵が見える */
export function tales(skin: Skins) {
  const all = new Group(), frames: Hung[] = [], wall = new Group(), plug = heap(), [a, b] = [AJAR.x - AJAR.wide / 2 - 0.12, AJAR.x + AJAR.wide / 2 + 0.12]; let key = '';
  // この回だけ、浴室の戸がない。壁と同じ漆喰でふさぎ、幅木をつなぐ
  plug.flat([[a, 0], [b, 0], [b, AJAR.high + 0.12], [a, AJAR.high + 0.12]], [], (u, v) => ({ at: [u, v, -FAR], uv: [u + FAR + HALF, v], glim: lightAt('outer', u, v, -FAR) }), [0, 0, 1]); wall.add(mesh(plug.shape(), skin.wall, false)); const skirt = heap(); skirt.run([[a, -FAR], [b, -FAR]], -1, [[0.026, 0], [0.026, 0.158], [0.022, 0.168], [0.022, 0.180], [0.015, 0.194], [0.011, 0.214], [0.005, 0.228], [0, 0.232]], (x, y, z) => lightAt('outer', x, y, z)); wall.add(mesh(skirt.shape(), skin.trim, false)); all.add(wall);
  return {
    all, wall,
    /** はじめの額の絵の、場所と大きさ */
    fit({ y, w, h }: Rect) {
      const next = `${y}|${w}|${h}`; if (next === key) return; key = next; frames.splice(0).forEach(one => { all.remove(one.all); one.all.traverse(part => { (part as { geometry?: { dispose(): void } }).geometry?.dispose(); }); });
      for (let i = 0; i < TALES; i++) { const one = hung(skin, w, h, { wide: 0.052, deep: 0.034, kind: i % 3 === 1 ? 'plain' : 'rich', tint: i % 2 ? '#c39b80' : '#b08a70', back: 0.008 }); onWall(one.all, 'outer', [FIRST + GAP * i, y, -FAR]); frames.push(one); all.add(one.all); }
    },
    /** at：いまの場所（何枚めの額の前か）。span より遠い額は、描かない */
    tick(at: number, picture: (i: number) => Texture | null, span = 3.2) { frames.forEach((one, i) => { const near = Math.abs(i - at) < span; one.all.visible = near; if (near) { one.show(picture(i)); one.power(mix(0.20, 0.86, ramp(0.62, 0.2, Math.abs(i - at)))); } }); },
    frames,
  };
}
