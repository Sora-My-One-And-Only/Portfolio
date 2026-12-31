import { Scene } from 'three';
import { clamp } from '../maths';
import type { Looks } from './looks';
import type { Closet } from './raider';
import type { Ribbon } from './ribbon';
import type { Route } from './route';
import { lamps } from './tone';
import { nearest } from './trace';
import { trolley } from './trolley';

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** ゲーム分析：路線図の上を、うさぎの車が、選んだ駅まで走る。ほかの線へは、幹まで戻って乗り換える */
export function ride(kit: Closet, looks: Looks) {
  const scene = new Scene(), { sun } = lamps(scene, { reach: 3, from: [-3, 5, 8], fill: 1.7, rim: 1.4, sky: '#fff2df', earth: '#c9a68a' }), car = trolley(kit, looks); scene.add(car.all);
  let [lane, s, speed, angle, slipX, slipY, key] = [-1, 0, 0, 0, 0, 0, ''];
  return {
    scene,
    tick({ stops, trunk, lanes }: Route, band: Ribbon, stamp: string, stop: number, size: number, dt: number, time: number, calm: boolean) {
      const goal = stops[stop]; car.all.visible = Boolean(goal && trunk); if (!goal || !trunk) return;
      if (key !== stamp || calm || lane < 0) { key = stamp; [lane, s, speed, slipX, slipY] = [goal.lane, goal.s, 0, 0, 0]; }
      const hub = (i: number) => nearest(lanes[i].path, trunk.x, trunk.y), to = lane === goal.lane ? goal.s : hub(lane), left = to - s;
      speed += (clamp(left * 5.2, -15, 15) - speed) * (1 - Math.exp(-dt * 11)); s += speed * dt;
      if (lane !== goal.lane && Math.abs(left) < 0.5) { const was = band.where(lane, s); lane = goal.lane; s = hub(lane); const now = band.where(lane, s); slipX = was.x - now.x; slipY = was.y - now.y; speed = 6; }
      const fade = Math.exp(-dt * 9); slipX *= fade; slipY *= fade;
      const { x, y, u, v, w } = band.where(lane, s), side = lanes[lane].lane > 1 ? 1 : -1, [ux, uy] = [-v * side, u * side], want = Math.atan2(-ux, uy); angle = calm || dt === 0 ? want : angle + wrap(want - angle) * (1 - Math.exp(-dt * 14));
      const [nx, ny] = [-Math.sin(angle), Math.cos(angle)]; car.all.position.set(x + slipX + nx * w * 0.42, y + slipY + ny * w * 0.42, 0.55); car.all.rotation.z = angle; car.all.scale.setScalar(size); car.tick(time, speed * side, dt); sun.position.set(x - 3, y + 5, 8); sun.target.position.set(x, y, 0);
      car.all.visible = band.past(lane, s);
    },
  };
}
