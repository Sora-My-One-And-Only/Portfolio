import { PerspectiveCamera, Scene, type Vector3 } from 'three';
import { mix } from '../maths';
import { agent, calmly, type Closet } from './agent';
import { air } from './cel';
import { potted } from './things';

/** ゲーム分析の足もと：椅子の脚で歩く植木鉢と、そのあとをつける 1 羽。右の端まで行くと、また左から現れる */
export function path(kit: Closet) {
  const sky = air({ low: '#eef2f7', high: '#eef2f7', fog: [90, 99, -9, -8] }), scene = new Scene(), camera = new PerspectiveCamera(18, 4, 0.3, 30), pot = potted(sky), me = agent(kit, sky);
  scene.add(pot.all, me.all); camera.position.set(0, 0.70, 5.1); let lag = 0;
  return {
    scene, camera, sky,
    tick(time: number, dt: number, walk: number, hide: number, touch: number, spot: { at: Vector3; r: number }) {
      sky.time.value = time; const half = Math.tan(9 * Math.PI / 180) * 5.1 * camera.aspect, span = half * 2 + 2.6, x = ((walk * 1.4 + span * 0.62) % span) - half - 0.5; pot.all.position.set(x, 0, 0); pot.all.rotation.y = mix(1.15, 0.1, hide); pot.pose(walk * 2.2, hide, time);
      // 鉢が止まると、少し遅れて止まり、のぞきこむ
      lag += (hide - lag) * (1 - Math.exp(-dt * 5)); me.all.position.set(x - 0.98 + 0.18 * lag, 0.022 * Math.abs(Math.sin(walk * 15)) * (1 - lag), -0.05); me.all.rotation.set(0, mix(1.05, 0.95, lag), 0.03 * Math.sin(walk * 15) * (1 - lag)); me.all.scale.setScalar(0.92);
      me.pose(calmly({ on: 1, nod: mix(0.06, 0.26, lag), tilt: 0.18 * lag, turn: 0.12 * lag, reach: [0, 0.25 * lag], ears: [mix(-0.4, -0.05, lag), mix(1.6, 0.3, lag)] }), time, dt); spot.at.set(x, mix(0.62, 0.40, hide) + 0.02 * touch, 0); spot.r = 0.42;
    },
  };
}
