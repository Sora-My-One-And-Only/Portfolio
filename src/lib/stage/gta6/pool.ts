import { CapsuleGeometry, Group, TorusGeometry, Vector3 } from 'three';
import { grid, part, weld } from '../forge';
import { mix, ramp } from '../maths';
import type { gator } from './beasts';
import type { Body } from './crew';
import { solid, tone, water } from './paint';
import { type Cue, lake, type Panel, type Rest, studio } from './studio';

/** プール：浮き輪で昼寝している 1 羽と、めがねをかけたワニ。sly は、ワニの出来事の秒（-1 は、ふだん） */
export async function pool(rest: Rest, beast: Awaited<ReturnType<typeof gator>>, lady: Body): Promise<Panel & { sly: number; near: number; nose: Vector3 }> {
  const set = studio({ clouds: 0, key: [-0.45, 0.80, 0.40], back: [0.60, 0.40, -0.70] }), { scene } = set, wet = water({ pool: true }), raft = new Group(), lolly = new Group(), hold = new Group();
  // 浮き輪：桃色と白の縞
  const ring = grid((u, v) => { const [a, b] = [u * Math.PI * 2, v * Math.PI * 2], r = 0.86 + Math.cos(b) * 0.30; return [Math.cos(a) * r, Math.sin(b) * 0.27, Math.sin(a) * r]; }, 64, 16, u => (Math.floor(u * 12) % 2 ? '#fff3e2' : '#ff5c98')); raft.add(solid(ring, tone('GLOSS', { gloss: 0.30, thin: true }), false), solid(part(new TorusGeometry(0.86, 0.29, 14, 60), '#ff5c98', { turn: [Math.PI / 2, 0, 0], size: [1, 1, 0.9] }), tone('MATTE')));
  lady.root.scale.setScalar(0.66); lady.root.rotation.set(-1.02, 0, 0, 'YXZ'); lady.root.position.set(0, 0.74, -0.62); raft.add(lady.root); raft.position.set(0.48, 0.04, -0.95); raft.rotation.y = 0.36; scene.add(raft, beast.root, lake(wet, 0, 60)); await rest();
  lolly.add(solid(weld([part(new CapsuleGeometry(0.085, 0.16, 6, 14), '#ff8a4c', { at: [0, 0.22, 0] }), part(new CapsuleGeometry(0.087, 0.03, 6, 14), '#ffd35c', { at: [0, 0.31, 0] }), part(new CapsuleGeometry(0.016, 0.16, 4, 8), '#e8c08c', { at: [0, 0.03, 0] })]), tone('GLOSS', { gloss: 0.35 }))); hold.add(lolly); scene.add(hold);
  const deck = solid(weld([part(new CapsuleGeometry(0.16, 14, 4, 8), '#fff3e2', { at: [0, 0.05, -3.35], turn: [0, 0, Math.PI / 2] })]), tone('MATTE')); scene.add(deck);
  const [hand, nose, at] = [new Vector3(), new Vector3(0, 0.3, 1), new Vector3()], { root, head, chin, cool } = beast, HOME = new Vector3(-0.33, -0.02, 0.64), BITE = new Vector3(-0.34, 0.0, 0.12), rest0 = cool.position.clone();
  const panel = { studio: set, sly: -1, near: 0, nose, tick(cue: Cue) {
    const { time, hot, px, py } = cue, t = panel.sly, on = t >= 0, sneak = on ? ramp(1.9, 3.1, t) : 0, snap = on ? Math.sin(Math.min(1, Math.max(0, (t - 3.1) / 0.36)) * Math.PI) : 0, sink = on ? ramp(4.0, 5.2, t) * (1 - ramp(8.2, 9.4, t)) : 0, back = on ? ramp(5.4, 6, t) : 0, peek = Math.max(panel.near * 0.55, on ? ramp(0.15, 0.7, t) * (1 - ramp(3.4, 3.9, t)) : 0, hot * 0.35);
    // 水面のゆれ
    raft.position.y = 0.04 + Math.sin(time * 0.9) * 0.022; raft.rotation.set(Math.sin(time * 0.8) * 0.025, 0.36 + Math.sin(time * 0.17) * 0.10, Math.sin(time * 0.7 + 1) * 0.028);
    lady.look(0.42 + Math.sin(time * 0.25) * 0.04, 0.10, 0.20 + Math.sin(time * 0.9) * 0.015); lady.wind(0.16, -0.26, time * 0.2, 0.02); lady.hand(1, 0.60, -1.35, 0.32); lady.hand(0, -0.98, -0.96, 0.16, [0, -0.2, 1]); raft.updateMatrixWorld(true);
    hand.set(-0.99, -0.92, 0.20).applyMatrix4(lady.root.matrixWorld); const gone = on && t > 3.28 && t < 9.6; hold.position.copy(hand); hold.rotation.set(0.35, 0, 0.45); lolly.visible = !gone;
    // ワニ：めがねをずらしてこちらを見る → 近づいて、ぱくり → 沈む
    root.position.lerpVectors(HOME, BITE, sneak * (1 - back)); root.position.y += Math.sin(time * 1.1) * 0.018 - sink * 0.62 + snap * 0.10; root.rotation.set(-0.05 * snap, mix(-0.10, 0.10, sneak * (1 - back)) + Math.sin(time * 0.33) * 0.05, Math.sin(time * 0.8) * 0.02);
    head.rotation.set(-0.40 - 0.10 * peek - snap * 0.42 + Math.sin(time * 0.7) * 0.02, mix(px * 0.22, 0, sneak) + Math.sin(time * 0.29) * 0.08, 0); chin.rotation.x = snap * 0.78; cool.position.copy(rest0); cool.position.y -= 0.085 * peek; cool.position.z += 0.19 * peek; cool.rotation.x = -0.34 + 0.42 * peek; void py;
    at.set(0, 0.10, 0.75).applyMatrix4(head.matrixWorld); nose.set(0, 0.16, 0.35).applyMatrix4(head.matrixWorld);
    const drop = on && t > 4.0 && t < 6.4 ? (t - 4.0) / 2.4 : on && t > 8.3 && t < 10 ? (t - 8.3) / 1.7 : -1; wet.uniforms.ripple.value.set(root.position.x, root.position.z, drop < 0 ? -9 : 0.3 + drop * 2.2, drop < 0 ? 0 : 1 - drop);
    set.aim({ eye: [0.30, 3.7, 5.3], at: [0.04, 0.22, -0.06], wide: 1.28, high: 1.56 }, cue, 0.7);
  } };
  return panel;
}
