import { Group, type Vector3Tuple } from 'three';

import { mesh, plank } from './kit';
import { bit, lathe } from '../parts';
import { AJAR, FAR } from './plan';
import type { Skins } from './skins';

/** 細く開いた、浴室の戸（奥の廊下の、外の壁）。向こうは、暗くて見えない。gap は、開いている角度（ラジアン） */
export function ajar(skin: Skins) {
  const all = new Group(), leaf = new Group(), { x, wide: w, high: h } = AJAR, z = -FAR, half = w / 2, cream = '#f2ead6', edge = 0.105;
  const frame = [-1, 1].flatMap(s => [plank(edge, h + 0.01, 0.024, { at: [x + s * (half + edge / 2 - 0.004), (h + 0.01) / 2, z + 0.012] }, cream), plank(0.022, h + 0.03, 0.036, { at: [x + s * (half + edge - 0.008), (h + 0.03) / 2, z + 0.018] }, cream), plank(0.03, h, 0.17, { at: [x + s * (half - 0.004), h / 2, z - 0.083] }, cream)]);
  frame.push(plank(w + edge * 2, edge, 0.026, { at: [x, h + edge / 2, z + 0.013] }, cream), plank(w + edge * 2 + 0.03, 0.026, 0.042, { at: [x, h + edge, z + 0.021] }, cream), plank(w, 0.03, 0.17, { at: [x, h - 0.004, z - 0.083] }, cream), plank(w, 0.018, 0.2, { at: [x, 0.004, z - 0.09] }, '#7d5a40'));
  // 戸：縦と横の桟の間に、一段さがった板が 4 枚
  const d = 0.04, side = 0.115, W = w - 0.028, H = h - 0.026, mid = 0.95, bars = [plank(side, H, d, { at: [side / 2, H / 2 + 0.012, 0] }, cream), plank(side, H, d, { at: [W - side / 2, H / 2 + 0.012, 0] }, cream), ...[[0.11, 0.22], [mid, 0.15], [H - 0.055, 0.12]].map(([y, high]) => plank(W - side * 2, high, d, { at: [W / 2, y + 0.012, 0] }, cream)), plank(0.10, H, d, { at: [W / 2, H / 2 + 0.012, 0] }, cream)];
  const wide = (W - side * 2 - 0.10) / 2; for (const s of [0, 1]) for (const [a, b] of [[0.22, mid - 0.075], [mid + 0.075, H - 0.115]]) { const at: Vector3Tuple = [side + wide / 2 + s * (wide + 0.10), (a + b) / 2 + 0.012, 0]; bars.push(plank(wide, b - a, 0.014, { at }, cream), plank(wide - 0.07, b - a - 0.07, 0.024, { at }, cream, 0.008)); }
  leaf.add(mesh(bars, skin.ivory)); const knob = bit(lathe([[0.026, 0], [0.026, 0.005], [0.012, 0.01], [0.010, 0.028], [0.022, 0.036], [0.027, 0.048], [0.022, 0.060], [0.0005, 0.064]], 28).rotateX(Math.PI / 2), '#8d7442', { at: [W - 0.06, 0.94, 0.02] }, 0.62, 1); leaf.add(mesh(knob, skin.bits));
  const back = plank(w + 0.5, h + 0.1, 0.01, { at: [x, h / 2, z - 0.75] }, '#0b0a08'); leaf.position.set(x - half + 0.014, 0, z - 0.03);
  all.add(mesh(frame, skin.ivory), leaf, mesh(back, skin.bits, false)); all.traverse(one => { one.frustumCulled = false; });
  return { all, set(gap: number) { leaf.rotation.y = gap; } };
}
