import { Euler, Group, Quaternion, Vector3 } from 'three';
import { between, STAND, type Stance } from '../doll';
import { ramp } from '../maths';
import type { Hare } from './hare';
import type { Beat, Host } from './troupe';

/** 立ち姿：片手は、写真機に添える */
const EASE: Stance = { ...STAND, hands: [[-0.17, 0.86, -0.27], [0.29, 0.63, -0.05]], elbow: [-0.2, -0.2] };
/** つばに手をかける・脱いで前へ・深くおじぎ */
const TOUCH: Stance = { ...STAND, hands: [[-0.24, 0.74, -0.10], [0.31, 1.40, -0.10]], elbow: [-0.3, 0.8], nod: 0.16 };
const LIFT: Stance = { ...STAND, hands: [[-0.24, 0.74, -0.10], [0.44, 1.30, -0.28]], elbow: [-0.3, 0.6], nod: 0.05 };
const DEEP: Stance = { ...STAND, hip: [0, 0.67, 0.05], lean: 0.74, nod: 0.36, hands: [[-0.20, 0.70, -0.34], [0.20, 0.80, -0.44]], elbow: [-0.4, 0.2] };
/** 写真機を、目の前へ構える */
const SHOOT: Stance = { ...STAND, hands: [[-0.15, 1.13, -0.36], [0.15, 1.13, -0.36]], elbow: [0.1, 0.1], nod: 0.12, lean: 0.06 };
/** 脱いだ帽子の向き（山が前、つばが上）と、手から、帽子の真ん中まで */
const HELD = new Quaternion().setFromEuler(new Euler(-1.32, 0, 0.12)), REST = new Vector3(-0.21, 0.02, -0.06);

/** うさぎの身ぶり。帽子が載ると、目を覚まし、帽子を取って、深くおじぎをして、またかぶる。帽子の載る所（seat）は、その間だけ、手に付いていく */
export function bow(one: Hare) {
  const seat = new Group(), top = new Vector3(), hand = new Vector3(), a = new Quaternion(), b = new Quaternion(), worn = new Quaternion().setFromEuler(new Euler(one.seat.lean, Math.PI, 0)); one.all.add(seat);
  return {
    seat,
    act(me: Host, { time, at, calm, gaze }: Beat, up: number) {
      const t = calm ? 9 : me.worn - 0.75, shot = at('photo'), idle: Stance = { ...EASE, hip: [0, 0.70 - 0.004 * Math.sin(time * 2.1), 0], look: calm ? 0 : -gaze[0] * 0.30 * up, nod: calm ? 0 : gaze[1] * 0.12 * up, tip: calm ? 0 : 0.03 * Math.sin(time * 1.3) }; let [pose, taken] = [up > 0 ? idle : STAND, 0];
      if (me.worn >= 0 && t < 4.2) {
        const [p, q, r, s, u, v] = [ramp(0, 0.35, t), ramp(0.45, 0.80, t), ramp(0.85, 1.45, t), ramp(2.35, 2.90, t), ramp(3.0, 3.35, t), ramp(3.5, 3.95, t)];
        pose = between(between(between(between(between(between(pose, TOUCH, p), LIFT, q), DEEP, r), LIFT, s), TOUCH, u), idle, v); taken = ramp(0.42, 0.72, t) * (1 - ramp(3.05, 3.36, t));
      }
      if (shot >= 0) { taken *= 1 - ramp(0, 0.42, shot); if (shot > 0.5) me.worn = Math.max(me.worn, 9); } // おじぎの途中で頼まれたら、すぐ帽子をかぶり直して、構える
      if (shot >= 0) pose = between(pose, SHOOT, ramp(0.1, 0.5, shot) * (1 - ramp(2.2, 2.7, shot)));
      one.pose(pose, calm ? 0 : time); one.all.updateWorldMatrix(true, true);
      one.all.worldToLocal(one.head.localToWorld(top.set(...one.seat.at))); one.head.getWorldQuaternion(a); one.all.getWorldQuaternion(b).invert(); a.premultiply(b).multiply(worn);
      if (taken > 0) { one.all.worldToLocal(one.arms[1].tip.localToWorld(hand.set(0, -0.05, 0))); hand.add(REST); top.lerp(hand, taken); top.y += 0.10 * Math.sin(taken * Math.PI); a.slerp(HELD, taken); }
      seat.position.copy(top); seat.quaternion.copy(a);
    },
  };
}
