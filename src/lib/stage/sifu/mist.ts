import { BoxGeometry, Group, Vector3 } from 'three';
import { mix, ramp } from '../maths';
import { bit, solid } from '../parts';
import { between, type Stance } from './fighter';
import { painted } from './look';
import { BOW, put, SALUTE, STROKE, SWEPT, WIND } from './poses';
import { type Beat, type Cast, drift, type Room, sheet } from './room';

/** 赤い光の前の、広い舞台。表紙と、お礼の章で使う。at は、光の真ん中と大きさ */
function stage([x, y, r]: [number, number, number], hot: number) {
  const all = new Group(), own = { glow: { value: new Vector3(x, y, r) } }, head = 'uniform vec3 glow;';
  // 奥：暗い赤の中に、沈みかけの日のような、熱い丸が 1 つ。ふちは、筆のあとのまま
  all.add(sheet(46, 20, painted({ wall: 'xy', air: false, own, head, after: `float g = length((vAt.xy - glow.xy) * vec2(0.86, 1.0)) / glow.z + 0.15 * s; c = mix(vec3(0.032, 0.006, 0.007), vec3(0.50, 0.024, 0.017), smoothstep(2.1, 0.55, g)); c = mix(c, vec3(${hot.toFixed(2)}, ${(hot * 0.13).toFixed(3)}, ${(hot * 0.055).toFixed(3)}), smoothstep(1.02, 0.90, g)); c *= 1.0 + 0.42 * s;` }), [0, 8, -8]));
  all.add(sheet(46, 26, painted({ wall: 'xz', air: false, own, head, paint: 'base = vec3(0.105, 0.017, 0.015);', after: 'float g = length((vAt.xz - vec2(glow.x, -8.0)) * vec2(0.55, 0.62)) / glow.z; c += vec3(0.62, 0.032, 0.020) * smoothstep(1.9, 0.0, g) * (1.0 + 0.7 * s); c *= smoothstep(9.5, 3.0, abs(vAt.x - glow.x * 0.5));' }), [0, 0, 4], true));
  return all;
}
const AGES = [0.28, 0.48, 0.66, 0.85, 1];

/** 表紙：同じ一手を、一生くり返してきた。手前に、いちばん若い自分。奥へ行くほど、年をとった自分が、同じ構えで、赤いもやの中に並ぶ */
export function gate({ me, crew }: Cast): Room {
  const all = stage([1.5, 1.55, 2.3], 1.45), fogs = [drift(13, 2.6, 'vec3(0.46, 0.035, 0.025)', 1, [1.2, 1.3, -1.0]), drift(15, 3.0, 'vec3(0.36, 0.022, 0.018)', 5, [0.4, 1.5, -2.8]), drift(16, 3.2, 'vec3(0.32, 0.018, 0.015)', 9, [0.8, 1.6, -4.6])], turn = Math.PI - 0.95; all.add(...fogs.map(one => one.one));
  const spots: [number, number][] = [[1.30, -1.7], [-0.72, -2.5], [2.45, -3.2], [0.55, -4.0], [3.7, -5.0]];
  // 割れて飛ぶ、銅銭のかけら
  const bits = Array.from({ length: 9 }, (_, i) => { const one = solid(bit(new BoxGeometry(0.026, 0.018 + 0.010 * (i % 3), 0.010), '#c79a4a', {}, 0.6, 0.9), painted()); all.add(one); return one; }), at = new Vector3();
  return {
    all, wide: { pane: [0.53, 0.11, 0.44, 0.86], mid: [0, 1.02, 0], tall: 2.30, wide: 2.3, far: 7.4, eye: 1.30 }, slim: { mid: [0.12, 0.98, 0], tall: 2.35, wide: 2.7, far: 7.4, eye: 1.30 }, shade: [new Vector3(0.6, 0.6, -0.8), 3.4], egg: 'coins', spot: new Vector3(-0.1, 0.42, 0.3), r: 0.24, mouth: new Vector3(0.05, 1.86, 0),
    tick({ time, out, at: clock, look }: Beat) {
      fogs.forEach((one, i) => one.tick(time + i * 7)); const t = clock('coins'), old = t < 0 ? 0 : 0.95 * ramp(0.42, 0.95, t) * (1 - ramp(4.2, 4.6, t)), tug = t < 0 ? 0 : ramp(0.9, 1.5, t) * (1 - ramp(4.2, 4.8, t)), hit = ramp(0.0, 0.10, out), swing = ramp(0.08, 0.24, out);
      let pose: Stance = between(BOW, STROKE, tug); if (tug > 0.5) pose = { ...pose, hands: [[-0.06, 1.10 + 0.05 * Math.sin(t * 5), -0.30], pose.hands[1]] }; pose = between(between(pose, WIND, hit), SWEPT, swing);
      put(me.all, [0, 0, 0], turn); me.pose(pose, time, old); me.charm.rotation.z = 0.05 * Math.sin(time * 1.7) + 0.5 * look('coins') * Math.sin(time * 16) + (t >= 0 && t < 0.4 ? 0.7 * Math.sin(t * 60) : 0);
      crew.forEach((one, i) => { const [x, z] = spots[i]; one.all.visible = true; put(one.all, [x, 0, z], turn); one.pose(BOW, time * 0.9 + i * 1.3, AGES[i]); });
      me.charm.getWorldPosition(at); at.y -= 0.18; bits.forEach((one, i) => { const s = t - 0.25; one.visible = s > 0 && s < 1.0; if (!one.visible) return; const a = i / 9 * Math.PI * 2, v = 0.8 + 0.5 * (i % 3); one.position.set(at.x + Math.cos(a) * v * s, Math.max(0.01, at.y + (1.7 + 0.6 * Math.sin(a * 2)) * s - 4.9 * s * s), at.z + Math.sin(a) * v * s * 0.8); one.rotation.set(s * 9 + i, s * 7, i); });
    },
  };
}
/** お礼：いちばん年をとった自分が、前へ出て、こぶしと手のひらを合わせる。うしろの若い自分たちも、順に、頭を下げる */
export function bow({ me, crew }: Cast): Room {
  const all = stage([0.2, 1.9, 3.1], 1.75), fogs = [drift(15, 2.6, 'vec3(0.60, 0.045, 0.030)', 3, [0, 1.3, -0.9]), drift(17, 3.0, 'vec3(0.50, 0.030, 0.022)', 11, [0, 1.5, -2.9])], spots: [number, number, number][] = [[-1.42, -1.5, 0.85], [1.46, -1.6, 0.66], [-2.55, -2.9, 0.48], [2.75, -3.1, 0.28], [0.42, -3.7, 0]]; all.add(...fogs.map(one => one.one));
  const bend = (k: number): Stance => ({ ...SALUTE, lean: SALUTE.lean + 0.20 * k, nod: SALUTE.nod + 0.16 * k, hands: [[-0.035, 1.00 - 0.06 * k, -0.36 - 0.05 * k], [0.045, 0.99 - 0.06 * k, -0.36 - 0.05 * k]] });
  return {
    all, wide: { pane: [0.37, 0.13, 0.62, 0.84], mid: [0, 1.0, 0], tall: 2.14, wide: 3.3, far: 7.4, eye: 1.34 }, slim: { mid: [0, 0.98, 0], tall: 2.25, wide: 2.5, far: 7.4, eye: 1.34 }, shade: [new Vector3(0, 0.6, -1.0), 3.8], egg: 'beard', spot: new Vector3(0, 1.10, 0.34), r: 0.22, mouth: new Vector3(0, 2.02, 0),
    tick({ time, at: clock, look }: Beat) {
      fogs.forEach((one, i) => one.tick(time + i * 5)); const t = clock('beard'), off = t < 0 ? 0.10 * look('beard') : 1.0 * ramp(0.35, 0.60, t) * (1 - ramp(3.5, 3.7, t)), nod = (i: number) => { const s = (time * 0.16 - i * 0.055) % 1; return ramp(0.05, 0.16, s) * (1 - ramp(0.32, 0.46, s)); };
      const mine = bend(t < 0 ? nod(0) : 0), grab = t < 0 ? 0 : Math.max(ramp(0.05, 0.25, t) * (1 - ramp(0.7, 1.0, t)), ramp(3.2, 3.45, t) * (1 - ramp(3.9, 4.3, t))), glance = t < 0 ? 0 : ramp(1.0, 1.2, t) * (1 - ramp(3.1, 3.4, t)) * Math.sin((t - 1) * 3.2);
      put(me.all, [0, 0, 0], Math.PI); me.pose({ ...mine, look: 0.55 * glance, hands: [[mix(mine.hands[0][0], -0.02, grab), mix(mine.hands[0][1], 1.08, grab), mix(mine.hands[0][2], -0.32, grab)], mine.hands[1]] }, time, 1, { off });
      crew.forEach((one, i) => { const [x, z, age] = spots[i], watch = t < 0 ? 0 : ramp(0.7 + i * 0.12, 1.1 + i * 0.12, t) * (1 - ramp(3.3, 3.8, t)); one.all.visible = true; put(one.all, [x, 0, z], Math.PI + x * 0.06); one.pose({ ...bend(nod(i + 1) * (1 - watch)), look: watch * Math.sign(x || 1) * 0.4, tip: 0.25 * watch * Math.sign(x || 1) }, time + i * 1.7, age); });
    },
  };
}
