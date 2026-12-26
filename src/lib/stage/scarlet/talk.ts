import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { mix, ramp } from '../maths';
import { agent, calmly, type Closet } from './agent';
import { air, backdrop } from './cel';
import type { Point, View } from './views';
import { seenAt } from './views';

/** 連絡先：頭の中の、暗い場所。2 羽が向かい合い、1 本ずつ線を持っている */
export function talk(kit: Closet) {
  const sky = air({ low: '#14060a', high: '#240509', heart: '#6a100f', core: [0.5, 0.48, 0.66, 0.9], fog: [90, 99, -1.65, -0.55], edge: '#ff9a6c', back: [0, 0.5, -0.86], sun: [0, 0.55, 0.83] }), scene = new Scene(), camera = new PerspectiveCamera(24, 1.78, 0.3, 40), deep = backdrop(sky, 1), pair = [agent(kit, sky), agent(kit, sky)], v = new Vector3(), hands: Point[] = [{ x: 0, y: 0 }, { x: 0, y: 0 }], backs = hands.map(one => ({ ...one })), heads = [new Vector3(), new Vector3()];
  scene.add(deep, ...pair.map(one => one.all)); camera.position.set(0, 0, 6);
  return {
    scene, camera, sky, hands, backs, heads,
    /** near：ボタンに触れた・つながった強さ。ask, answer：ひそひそ話 */
    tick(time: number, dt: number, near: number, ask: number, answer: number, wave: number) {
      sky.time.value = time; deep.material.uniforms.wave.value = wave; // 横長の窓では、文章の両側に立つ。縦長の窓では、小さくなって、文章の下に並ぶ
      const half = Math.tan(12 * Math.PI / 180) * 6 * camera.aspect, tall = camera.aspect < 1.1, size = tall ? half * 1.02 : mix(1.42, 1.72, ramp(1.1, 1.7, camera.aspect)), x = tall ? half * 0.56 : Math.max(half - 0.78, half * 0.36 + 0.36 * size); sky.fog.value.set(90, 99, tall ? -1.35 : -1.65, tall ? -0.95 : -0.55);
      pair.forEach((one, i) => { const s = i ? 1 : -1, mine = i ? answer : ask, other = i ? ask : answer, on = Math.max(near, mine, other * 0.55); one.all.scale.setScalar(size); one.all.position.set(s * x, tall ? -1.16 : -1.42, 0); one.all.rotation.y = -s * mix(1.02, 0.86, near); one.pose(calmly({ on, nod: 0.06 * Math.sin(time * 0.8 + i * 2) - 0.10 * mine, turn: s * 0.10 * Math.sin(time * 0.4 + i), reach: i ? [0, 0.55 + 0.45 * near] : [0.55 + 0.45 * near, 0], ears: i ? [-1.35, 0.06] : [-0.06, 1.35], wave: mine > 0.02 && mine < 0.99 ? mine : 0 }), time, dt, i * 2.4); one.all.updateMatrixWorld(true); });
    },
    /** 線を持っている手と、頭の場所。カメラを合わせたあとで読む */
    find(view: View) { pair.forEach((one, i) => { hands[i] = seenAt(v.set(0, -0.285, 0.03).applyMatrix4(one.arms[i].matrixWorld), camera, view); backs[i] = seenAt(v.copy(one.ports[0]).applyMatrix4(one.all.matrixWorld), camera, view); heads[i].set(0, 0.76, 0).applyMatrix4(one.head.matrixWorld); }); },
  };
}
