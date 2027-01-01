import { InstancedMesh, Object3D, Scene, Vector3 } from 'three';
import { link } from '../../dmc/link';
import { clamp, dice, mix, ramp } from '../maths';
import { between } from './hunter';
import { FOLD, GRIP, YIELD } from './poses';
import { plumage, plume } from './props';
import { type Cast, dusk, embers, lights, own, type Room } from './room';
import { wield } from './sword';

/** 履歴での、つばの場所と、剣の大きさ。4 つの入口は、刀身の上に並ぶ */
export const LYING = { x: -0.62, y: 0.94, size: 1.16 };
/** 履歴：剣を、画面の端から端まで、水平に構えて見せる。指した所の刀身が、赤く焼ける */
export function hilt({ me, edge }: Cast, small: boolean): Room {
  const scene = new Scene(), wall = dusk('#05060b', '#0f070c', '#4a0a15', 0.62, [0, 1.4, -5]), sparks = embers(small ? 50 : 110, [6.5, 3.4, 2.4], [0.5, 1.4, -0.4]), mouth = new Vector3(-0.98, 1.98, 0), hot = [0, 0];
  const { dots } = lights(scene, { key: ['#e6eeff', 150, [-2.4, 5.4, 6.0], [-0.2, 1.0, 0], 0.46], rim: ['#ff2a3c', 4.4, [5, 2.4, -5]], side: ['#2fd0c6', 1.8, [-6, 2, -3]], near: [['#ff4a20', 5, [0.8, 0.7, 0.9]], ['#ff2036', 9, [2.6, 1.9, -1.6]]], sky: ['#8fa4d8', '#1a0c10', 0.42], fog: ['#07080f', 7, 20], small }); scene.add(wall.one, sparks.one);
  return { scene, wide: { pane: [0, 0.07, 1, 0.93], mid: [0.30, 1.10, 0], tall: 1.62, wide: 3.24, far: 6, eye: 1.16 }, slim: { mid: [0.28, 1.12, 0], tall: 1.9, wide: 2.75, far: 6, eye: 1.16 }, egg: 'throttle', spot: new Vector3(LYING.x - 0.33, LYING.y, 0.42), r: 0.15, mouth,
    tick({ time, dt, at, look, calm }) {
      const t = at('throttle'), rev = t < 0 ? 0 : [0.15, 0.75, 1.35].reduce((sum, a, i) => sum + ramp(a, a + 0.10, t) * (1 - ramp(a + 0.18, a + 0.48, t)) * (0.6 + 0.2 * i), 0), heat = t < 0 ? 0 : clamp(ramp(0.15, 0.4, t) * 0.34 + ramp(0.75, 1.0, t) * 0.33 + ramp(1.35, 1.7, t) * 0.36) * (1 - ramp(3.4, 4.6, t)), quake = rev * Math.sin(time * 95) * 0.006;
      scene.add(me.all, edge.all); edge.all.visible = true; wall.tick(time); sparks.tick(time * (1 + rev * 0.0));
      wield(edge, [LYING.x, LYING.y + quake + (calm ? 0 : 0.008 * Math.sin(time * 1.1)), 0.42], 0, [1, 0.012 + quake, 0], [0, 0.10, 1], LYING.size);
      hot[1] += ((link.topic >= 0 ? 1 : 0) - hot[1]) * (1 - Math.exp(-dt * 7)); if (link.topic >= 0) hot[0] = hot[1] < 0.1 ? link.topic : hot[0] + (link.topic - hot[0]) * (1 - Math.exp(-dt * 9)); edge.heat.value = heat; edge.reach.value = [0.41 + hot[0] * 0.43, hot[1]]; dots[0].intensity = 4 + 26 * hot[1] + 30 * heat + 12 * rev; dots[0].position.set(LYING.x + (0.41 + hot[0] * 0.43) * LYING.size, 0.78, 0.95);
      me.all.position.set(LYING.x - 0.38, 0, 0); me.all.rotation.set(0, Math.PI - 0.16, 0); me.all.scale.setScalar(1); const hand = (along: number) => own(me, [LYING.x + along * LYING.size, LYING.y + quake, 0.42]), turn = look('throttle') * 0.02 + rev * 0.03;
      me.pose({ ...GRIP, hands: [hand(-0.18), hand(-0.37)].map(([x, y, z]) => [x, y + 0.045 - turn, z + 0.03]) as typeof GRIP.hands, nod: GRIP.nod + rev * 0.10, tip: GRIP.tip - 0.10 * heat, wind: [mix(0.30, 0.62, clamp(rev + heat * 0.4)), 0.08 + 0.12 * rev, 0.2] }, time);
    }, drop() { sparks.one.geometry.dispose(); wall.one.geometry.dispose(); } };
}
/** 分析：腕を組んで立つうさぎ。まわりの、記事の数だけの剣は、画面の部品（worlds/dmc/DmcAnalysis）が描く */
export function wings({ me, edge }: Cast, small: boolean): Room {
  const scene = new Scene(), wall = dusk('#04070f', '#0a142e', '#1c3c9c', 1.05, [0, 1.2, -5]), many = small ? 12 : 22, down = new InstancedMesh(plume('#27406e'), plumage(), many), big = new InstancedMesh(plume('#7fb4ff'), plumage(), 1), at3 = new Object3D(), mouth = new Vector3(0, 2.2, 0), spot = new Vector3(0.50, 0.59, 0.55);
  lights(scene, { key: ['#e2ecff', 150, [-3.4, 5.2, 6.0], [0, 1.1, 0], 0.42], rim: ['#5c93ff', 6.0, [3.6, 3.2, -5]], side: ['#38c8ff', 3.2, [-5, 2, -4]], near: [['#4f8cff', 16, [1.5, 1.7, -0.9]], ['#4f8cff', 16, [-1.5, 1.7, -0.9]]], sky: ['#8fb0ff', '#0c1226', 0.46], fog: ['#060a14', 7, 20], small }); [down, big].forEach(one => { one.frustumCulled = false; one.castShadow = false; }); scene.add(wall.one, down, big);
  return { scene, wide: { pane: [0.45, 0.42, 0.50, 0.76], mid: [0, 1.02, 0], tall: 2.6, wide: 2.6, far: 7, eye: 1.2 }, slim: { mid: [0, 1.22, 0], tall: 2.35, wide: 1.9, far: 7, eye: 1.2 }, egg: 'feather', spot, r: 0.17, mouth,
    tick({ time, at, look, calm }) {
      const t = at('feather'), up = t < 0 ? 0 : ramp(0.75, 1.0, t) * (1 - ramp(3.6, 4.0, t)); scene.add(me.all, edge.all); edge.all.visible = false; wall.tick(time);
      for (let i = 0; i < many; i++) { const [a, b, c] = [dice(i, 1), dice(i, 2), dice(i, 3)], life = (time * (0.035 + 0.02 * c) + b) % 1; at3.position.set((a - 0.5) * 5.2 + Math.sin(time * 0.8 + i) * 0.22, 2.9 - life * 3.6, -1.4 + c * 2.0); at3.rotation.set(1.1 + Math.sin(time * 0.9 + i * 2) * 0.7, time * (0.3 + 0.4 * a) + i, 0.8 * Math.sin(time * 0.7 + i * 3)); at3.scale.setScalar(0.45 + 0.35 * b); at3.updateMatrix(); down.setMatrixAt(i, at3.matrix); } down.instanceMatrix.needsUpdate = true;
      // 羽は、扇に並んだ剣（記事のボタン）の下の、空いた所に浮かべる。剣に重なると、記事が押せなくなる
      const swing = calm ? 0 : Math.sin(time * 0.75), [x, y] = [0.50 + swing * 0.11, 0.59 + 0.04 * Math.cos(time * 1.5) - look('feather') * 0.05]; at3.position.set(x, y, 0.55); at3.rotation.set(0.5 + swing * 0.3, 0.5 - swing * 0.6, 0.9 + swing * 0.5 + look('feather') * 0.4); at3.scale.setScalar(t >= 0 ? 0.92 * (1 - ramp(0, 0.35, t) + ramp(4.0, 4.6, t)) : 0.92); at3.updateMatrix(); big.setMatrixAt(0, at3.matrix); big.instanceMatrix.needsUpdate = true; spot.set(x, y, 0.55);
      me.all.position.set(0, 0, 0); me.all.rotation.set(0, Math.PI + 0.10, 0); me.all.scale.setScalar(1); const pose = between(FOLD, YIELD, up); me.pose({ ...pose, look: pose.look - (link.aim >= 0 ? clamp((link.aim - 5.5) / 5.5, -1, 1) * 0.5 : 0) * (1 - up) + (up > 0.9 ? Math.sin(t * 7) * 0.10 : 0) }, time);
    }, drop() { down.geometry.dispose(); big.geometry.dispose(); wall.one.geometry.dispose(); } };
}
