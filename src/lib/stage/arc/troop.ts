import { Group, Scene } from 'three';
import { type Closet, idle, type Raider, raider } from './raider';
import { lamps } from './tone';

/** 表紙の 3 羽。円の半径を 3 とした大きさで、原点は円の真ん中。前の 1 羽だけが色つきで、うしろの 2 羽は、橙と青の 2 色刷り */
export function troop(kit: Closet) {
  const scene = new Scene(), all = new Group(), print = { chapter: 0, inside: 'sun' as const };
  lamps(scene, { reach: 7, from: [-2.4, 7.4, 9.6], power: 3.5, sky: '#c3b0ea', earth: '#4a2440' });
  const cast = [raider(kit, print, { helmet: 'hand' }), raider(kit, { ...print, duo: 1 }, { helmet: 'head', fold: 'none' }), raider(kit, { ...print, duo: 2 }, { headset: true, goggles: false, scarf: true, fold: 'right' })], acts = [idle({ hold: 1 }), idle(), idle()];
  // 頭の真ん中（足もとから 1.05）が、円の少し下に来るように置く
  const [me, left, right] = cast, stand = (one: Raider, x: number, y: number, z: number, size: number, turn: number) => { one.all.position.set(x, y - 1.05 * size, z); one.all.scale.setScalar(size); one.all.rotation.y = turn; };
  stand(me, -0.05, -0.74, 1.2, 3.45, -0.14); stand(left, -1.72, -0.50, -1.4, 3.70, 0.32); stand(right, 1.78, -0.54, -1.9, 3.85, -0.40);
  all.add(...cast.map(one => one.all)); scene.add(all);
  return {
    scene, all, me,
    /** hands：3 羽の、手の上がり具合（少しずつ遅れて上がる）。near：指されている */
    tick(time: number, hands: number[], near: number) {
      acts.forEach((act, i) => { const h = hands[i]; act.hands = h; act.hold = i ? 0 : 1; act.up = i ? 0.20 : 0.10 + 0.12 * near; act.turn = [0.10 * Math.sin(time * 0.43), 0.16 * Math.sin(time * 0.37 + 1), 0.18 * Math.sin(time * 0.31 + 2.4)][i] * (1 - h); act.tilt = [0.07, -0.05, 0.06][i] + 0.07 * near * (i ? 0 : 1); act.droop = 0.45 * h; cast[i].pose(act, time + i * 2.1); });
    },
  };
}
