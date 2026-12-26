import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { mix, ramp } from '../maths';
import { bit, fuse, solid, taper } from '../parts';
import { between } from './fighter';
import { painted } from './look';
import { GUARD, put, REEL, RUB } from './poses';
import { type Beat, type Cast, lattice, PANE, type Room, sheet } from './room';

const WOOD = '#6b3d1e', DARK = '#3a1f10', PALE = '#8f5a2c';
/** 稽古用の木の人形：丸太に、腕が 3 本と、曲がった脚が 1 本 */
function dummy() {
  const all = new Group(), look = painted({ dab: 10 }), arm = (y: number, turn: number, long = 0.46) => bit(new CylinderGeometry(0.020, 0.031, long, 12).translate(0, long / 2 + 0.07, 0).rotateZ(Math.PI / 2).rotateY(turn), PALE, { at: [0, y, 0] }, 0.3);
  const trunk = new Group(); trunk.add(solid(fuse([bit(new CylinderGeometry(0.112, 0.120, 1.34, 22, 6), WOOD, { at: [0, 0.83, 0] }, 0.25), bit(new SphereGeometry(0.112, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), PALE, { at: [0, 1.50, 0], size: [1, 0.35, 1] }, 0.25), ...[1.30, 1.02, 0.55].map(y => bit(new TorusGeometry(0.117, 0.008, 6, 30).rotateX(Math.PI / 2), DARK, { at: [0, y, 0] }, 0.2)), arm(1.20, 0.26), arm(1.20, -0.26), arm(0.95, 0, 0.40), bit(taper([[-0.10, 0.66, 0], [-0.34, 0.60, 0], [-0.43, 0.44, 0], [-0.44, 0.22, 0]], t => 0.040 - 0.012 * t, 16, 10), PALE, {}, 0.25)]), look));
  // 台：2 枚の横木と、2 本の柱
  all.add(trunk, solid(fuse([bit(new CylinderGeometry(0.19, 0.22, 0.16, 20), DARK, { at: [0, 0.08, 0] }, 0.15), ...[-0.62, 0.62].map(z => bit(new BoxGeometry(0.09, 1.66, 0.09), DARK, { at: [0.22, 0.83, z] }, 0.15)), ...[0.42, 1.36].map(y => bit(new BoxGeometry(0.055, 0.075, 1.36), WOOD, { at: [0.17, y, 0] }, 0.2))]), look));
  return { all, trunk };
}

/** プロフィール：朝の稽古場。格子の窓から射す日の中で、うさぎが、木の人形を相手に、手を合わせている */
export function dojo({ me, crew }: Cast): Room {
  const all = new Group(), sun = `(0.10 + 0.90 * ${lattice('vAt.xy', [0.35, 1.52], [3.4, 1.95], 0.46, [7, 4])})`, wood = dummy(), X = 0.44, dark = painted({ dab: 7 });
  all.add(sheet(26, 9, painted({ wall: 'xy', head: PANE, beam: sun, paint: 'float rim = vAt.y - 0.86 - 0.012 * n2(vec2(vAt.x * 5.0, 1.0)); base = mix(vec3(0.085, 0.033, 0.014), vec3(0.36, 0.185, 0.062), step(0.0, rim)); base *= 1.0 - 0.55 * smoothstep(0.05, 0.0, abs(rim)); base *= mix(1.0 - 0.35 * smoothstep(0.03, 0.0, abs(fract(vAt.x / 0.42) - 0.5) * 0.42), 1.0, step(0.0, rim)); base *= smoothstep(4.6, 2.2, vAt.y);' }), [0, 4.5, -1.5]));
  all.add(sheet(26, 14, painted({ wall: 'xz', head: PANE, beam: `(0.22 + 0.78 * ${lattice('vAt.xz', [-0.9, 0.35], [3.6, 2.6], -0.7, [7, 3])})`, paint: 'float lane = fract(vAt.z / 0.34 + 0.2); base = vec3(0.20, 0.088, 0.034) * (0.82 + 0.36 * h2(vec2(floor(vAt.z / 0.34 + 0.2), 3.0))); base *= 1.0 - 0.65 * smoothstep(0.035, 0.0, min(lane, 1.0 - lane));' }), [0, 0, 5.3], true));
  // 柱と、梁
  all.add(solid(fuse([...[-2.3, 1.9, 6.2].map(x => bit(new BoxGeometry(0.20, 4.4, 0.20), DARK, { at: [x, 2.2, -1.38] }, 0.12)), bit(new BoxGeometry(24, 0.26, 0.24), DARK, { at: [0, 2.72, -1.36] }, 0.12), bit(new BoxGeometry(24, 0.10, 0.10), WOOD, { at: [0, 0.90, -1.44] }, 0.12)]), dark)); wood.all.position.set(X, 0, 0); all.add(wood.all);
  return {
    all, wide: { pane: [0.02, 0.17, 0.35, 0.80], mid: [0.02, 0.94, 0], tall: 2.22, wide: 2.0, far: 7.6, eye: 1.25 }, slim: { mid: [0.02, 0.96, 0], tall: 2.28, wide: 2.2, far: 7.6, eye: 1.25 }, shade: [new Vector3(0, 0.7, -0.5), 2.6], egg: 'dummy', spot: new Vector3(X, 1.05, 0.1), r: 0.36, mouth: new Vector3(-0.50, 1.92, 0),
    tick({ time, main, at: clock, look, out }: Beat) {
      crew.forEach(one => { one.all.visible = false; }); me.all.visible = main; wood.all.visible = main; const t = clock('dummy'), beat = time * 1.15, hand = (k: number): Vector3Tuple => { const s = (beat + k * 0.5) % 1, push = ramp(0.0, 0.16, s) * (1 - ramp(0.42, 0.70, s)); return [(k ? 1 : -1) * mix(0.15, 0.05, push), mix(1.00, 1.12 - 0.20 * k, push), mix(-0.24, -0.53, push)]; };
      const guard = { ...GUARD, hands: [hand(0), hand(1)] as [Vector3Tuple, Vector3Tuple], twist: 0.16 * Math.sin(beat * Math.PI * 2), hip: [0, 0.58 + 0.008 * Math.sin(beat * Math.PI * 4), 0.02 - 0.05 * ramp(0, 0.12, out)] as Vector3Tuple }, hurt = t < 0 ? 0 : ramp(0.50, 0.62, t) * (1 - ramp(1.15, 1.6, t)), rub = t < 0 ? 0 : ramp(1.2, 1.7, t) * (1 - ramp(3.9, 4.5, t));
      let pose = between(guard, REEL, hurt); if (rub > 0) { pose = between(pose, RUB, rub); if (rub > 0.6) pose.hands[0] = [-0.17 + 0.03 * Math.sin(t * 9), 1.42, -0.08]; }
      put(me.all, [-0.50, 0, 0.02], -(Math.PI / 2 + 0.30)); me.pose(pose, time, 0.28);
      wood.trunk.rotation.y = t < 0 ? 0.10 * look('dummy') * Math.sin(time * 12) + 0.02 * Math.sin(beat * Math.PI * 4) : -0.5 * ramp(0, 0.30, t) * (1 - ramp(0.30, 0.40, t)) - Math.PI * 2 * (1 - (1 - ramp(0.30, 1.5, t)) ** 2);
    },
  };
}
