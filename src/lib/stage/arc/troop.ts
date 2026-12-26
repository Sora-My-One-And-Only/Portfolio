import { Group, Scene } from 'three';
import { idle, raider, type Closet } from './raider';
import { lamps } from './tone';

/** 表紙の 3 羽。円の半径を 3 とした大きさで、原点は円の真ん中。前の 1 羽だけが色つきで、うしろの 2 羽は、橙と青の 2 色刷り */
export function troop(kit: Closet) {
  const scene = new Scene(), all = new Group(), print = { chapter: 0, inside: 'sun' as const };
  lamps(scene, { reach: 7, from: [-2.4, 7.4, 9.6], power: 2.8 });
  const cast = [raider(kit, print, { helmet: 'hand' }), raider(kit, { ...print, duo: 1 }, { helmet: 'head' }), raider(kit, { ...print, duo: 2 })], acts = [idle({ hold: 1 }), idle(), idle()];
  const [me, left, right] = cast; me.all.position.set(-0.05, -3.42, 1.2); me.all.scale.setScalar(4.05); me.all.rotation.y = -0.16;
  left.all.position.set(-1.72, -3.62, -1.6); left.all.scale.setScalar(4.5); left.all.rotation.y = 0.34; right.all.position.set(1.80, -3.80, -2.0); right.all.scale.setScalar(4.8); right.all.rotation.y = -0.42;
  all.add(...cast.map(one => one.all)); scene.add(all);
  return {
    scene, all, me,
    /** hands：3 羽の、手の上がり具合（少しずつ遅れて上がる）。near：指されている */
    tick(time: number, hands: number[], near: number) {
      acts.forEach((act, i) => { const h = hands[i]; act.hands = h; act.hold = i ? 0 : 1; act.up = i ? 0.20 : 0.10 + 0.12 * near; act.turn = [0.10 * Math.sin(time * 0.43), 0.16 * Math.sin(time * 0.37 + 1), 0.18 * Math.sin(time * 0.31 + 2.4)][i] * (1 - h); act.tilt = [0.07, -0.05, 0.06][i] + 0.07 * near * (i ? 0 : 1); act.droop = 0.45 * h; cast[i].pose(act, time + i * 2.1); });
    },
  };
}
