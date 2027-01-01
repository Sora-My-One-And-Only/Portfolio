import { Vector3 } from 'three';
import { clamp } from '../maths';
import type { Beam } from './laps';
import { FIRST, type Pose } from './path';
import { FAR } from './plan';

/** 額の前に立っているときと、歩いているときの明るさ・マウスが止まってから、額のほうへ戻るまで（秒） */
const STILL = 6.2, WALK = 15, IDLE = 5;
/** 手に持った懐中電灯。マウスの指す所へ、少し遅れて向く。動かしていなければ、目の前の額へ。歩いている間は、行く先を照らす */
export function torch(calm: boolean) {
  const from = new Vector3(), to = new Vector3(), beam: Beam = { from, to, tint: '#ffe9c4', power: STILL, wide: 27, core: 12 }; let [idle, fresh] = [IDLE, true], mouse: [number, number] | null = null;
  const point = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; mouse = [event.clientX, event.clientY]; idle = 0; }, leave = () => { mouse = null; };
  addEventListener('pointermove', point, { passive: true }); document.documentElement.addEventListener('pointerleave', leave);
  return {
    beam, to, /** ほかの回の廊下にいる間。次に点けるときは、追いかけずに、すぐ向く */ off() { fresh = true; },
    /** standing は、額の前に立っているか、high は、額の高さ（m）。spot は、窓の中の点（px）の、壁の上の場所（m） */
    tick(dt: number, pose: Pose, standing: boolean, high: number, spot: (x: number, y: number) => [number, number]) {
      idle += dt; const angle = (pose.yaw * Math.PI) / 180, ahead = pose.z > -3 ? 4.2 : 3, u = mouse && standing && idle < IDLE ? spot(...mouse) : null, k = calm || fresh ? 1 : 1 - Math.exp(-dt * 7); fresh = false;
      const [x, y, z] = u ? [u[0] + pose.x - FIRST, clamp(u[1], 0.2, 2.7), -FAR] : standing ? [pose.x, high, -FAR] : [pose.x - Math.sin(angle) * ahead, 1.12, pose.z - Math.cos(angle) * ahead];
      to.x += (x - to.x) * k; to.y += (y - to.y) * k; to.z += (z - to.z) * k; from.set(pose.x + 0.22 * Math.cos(angle), pose.y - 0.18, pose.z - 0.22 * Math.sin(angle)); beam.power += ((standing ? STILL : WALK) - beam.power) * k;
    },
    drop() { removeEventListener('pointermove', point); document.documentElement.removeEventListener('pointerleave', leave); },
  };
}
export type Torch = ReturnType<typeof torch>;
