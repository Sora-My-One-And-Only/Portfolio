import { Mesh, Scene, Vector3, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { between } from './hunter';
import { stuff } from './look';
import { BITE, CATCH, GULP, LEAVE, SIT, STOMP } from './poses';
import { coin, hydrant, pizza } from './props';
import { type Cast, embers, lights, own, type Room } from './room';
import { street } from './street';
import { wield } from './sword';

/** 飛んでいく道：from から to へ、high だけ持ち上がる */
const arc = (from: Vector3Tuple, to: Vector3Tuple, high: number, t: number): Vector3Tuple => [mix(from[0], to[0], t), mix(from[1], to[1], t) + high * 4 * t * (1 - t), mix(from[2], to[2], t)];
/** ぴざの箱の置き場所：消火栓の上 */
const REST: Vector3Tuple = [-0.88, 0.777, 0.30];
/** 表紙：夜の通り。道に突き立てた大剣のつばに腰掛けて、ぴざを食べている */
export function gate({ me, edge, cloth }: Cast, small: boolean): Room {
  const scene = new Scene(), town = street({ sky: ['#050816', '#10163a', '#2c2a5c'], disc: ['#8d9cd8', 5.6, 0.2, 9.0], warm: ['#ff9a3e', 0.95, 0.16], glow: '#ffa954', haze: '#0d1230' }, cloth, small), food = pizza(), post = hydrant(), sparks = embers(small ? 40 : 80, [9, 5, 6], [0, 2.4, -1]), snack = food.slice.clone(), mouth = new Vector3(0, 2.86, 0.2), shake = new Vector3();
  lights(scene, { key: ['#dfe8ff', 230, [-4.6, 6.4, 6.2], [0.15, 1.6, 0], 0.42], rim: ['#a9bcff', 3.4, [1.6, 6, -9]], side: ['#3a50b0', 0.55, [-7, 4, -3]], near: [['#ff2a3a', 26, [2.5, 2.0, 1.5]], ['#ffae5c', 34, [-3.3, 3.3, 0.9]]], sky: ['#5f70c0', '#120e18', 0.34], fog: ['#0d1230', 12, 66], small });
  scene.add(town.all, sparks.one, post, food.box, food.slice, snack); post.position.set(REST[0], 0, REST[2]); post.rotation.y = 0.35; food.box.position.set(...REST); food.box.rotation.y = 0.5;
  return { scene, wide: { pane: [0.45, 0.085, 0.50, 0.90], mid: [0.0, 1.66, 0], tall: 3.12, wide: 2.5, far: 9, eye: 1.42 }, slim: { mid: [0.05, 1.55, 0], tall: 3.55, wide: 2.3, far: 9, eye: 1.42 }, egg: 'pizza', spot: new Vector3(REST[0], REST[1] + 0.03, REST[2]), r: 0.27, mouth,
    tick({ time, at, look, calm }) {
      const t = at('pizza'), bump = t > 0.30 ? Math.exp(-5.5 * (t - 0.30)) * Math.sin((t - 0.30) * 46) : 0; scene.add(me.all, edge.all); edge.all.visible = true; edge.heat.value = 0; edge.reach.value = [0, 0]; town.tick(time); sparks.tick(time);
      wield(edge, [0, 1.70, 0], 0, [0.045 + bump * 0.02, -1, 0]); me.all.position.set(0.255, 1.112 + bump * 0.012, 0.02); me.all.rotation.set(0, 2.12, 0); me.all.scale.setScalar(1);
      // ふだんは、ときどき、ひと口かじる
      const cycle = (time + 5) % 9, bite = t < 0 && !calm ? ramp(5.4, 6.0, cycle) * (1 - ramp(6.7, 7.3, cycle)) : 0; let pose = between(SIT, BITE, bite);
      if (t >= 0) { pose = between(SIT, STOMP, ramp(0, 0.18, t) * (1 - ramp(0.22, 0.30, t))); pose = between(pose, GULP, ramp(0.5, 0.95, t) * (1 - ramp(1.5, 1.9, t))); if (t > 1.3) pose = { ...pose, nod: pose.nod + Math.sin(t * 15) * 0.05 * (1 - ramp(3.6, 4.2, t)) }; }
      const pommel = own(me, [0.024, 2.262, 0.0]); me.pose({ ...pose, hands: [pose.hands[0], [pommel[0], pommel[1] + 0.030, pommel[2]]], wind: [pose.wind[0], pose.wind[1] + bump * 0.2, pose.wind[2]] }, time);
      const hold = me.arms[0].tip; hold.updateWorldMatrix(true, false); food.slice.position.set(0.012, -0.064, -0.055).applyMatrix4(hold.matrixWorld); food.slice.rotation.set(0.25, 2.0, -0.12 - bite * 0.3); food.slice.scale.setScalar(1 - 0.0 * bite);
      const hop = t < 0 ? 0 : clamp((t - 0.33) / 0.5), open = t < 0 ? look('pizza') * 0.30 : ramp(0.34, 0.55, t) * 2.0 * (1 - ramp(3.9, 4.3, t)); food.box.position.y = REST[1] + 0.30 * 4 * hop * (1 - hop); food.box.rotation.z = 0.35 * Math.sin(hop * Math.PI); food.lid.rotation.x = -open;
      const fly = t < 0 ? -1 : (t - 0.44) / 0.66; snack.visible = fly > 0 && t < 4.4; if (snack.visible) { me.head.updateWorldMatrix(true, false); shake.set(0, -0.055, -0.27).applyMatrix4(me.head.matrixWorld); const at3 = fly < 1 ? arc([REST[0], REST[1] + 0.26, REST[2]], [shake.x, shake.y, shake.z], 1.15, clamp(fly)) : [shake.x, shake.y, shake.z] as Vector3Tuple; snack.position.set(...at3); if (fly < 1) snack.rotation.set(fly * 13, fly * 5, fly * 7); else { snack.quaternion.copy(me.head.getWorldQuaternion(snack.quaternion)); snack.rotateY(Math.PI); snack.rotateX(0.7); } snack.scale.setScalar(fly < 1 ? 1 : mix(1, 0.05, ramp(2.6, 4.2, t))); }
    },
    before: (renderer, camera, area) => town.reflect(renderer, scene, camera, area),
    drop() { town.drop(); food.drop(); post.geometry.dispose(); sparks.one.geometry.dispose(); } };
}
/** お礼：朝の通り。剣を肩にかついで、帰っていく */
export function dawn({ me, edge, cloth }: Cast, small: boolean): Room {
  const scene = new Scene(), town = street({ sky: ['#223a72', '#c8727e', '#ffc07a'], disc: ['#ffc48a', 4.6, 0.4, 3.4], warm: ['#ffcf8e', 0.7, 0.08], glow: '#ffc98a', haze: '#c98a80', gleam: 0.46 }, cloth, small), money = coin(stuff({ shine: 'lit += diffuseColor.rgb * 0.42;' })), sparks = embers(small ? 24 : 46, [8, 4, 6], [0, 1.9, 0], '#ffc27a'), mouth = new Vector3(0.0, 2.42, 0);
  lights(scene, { key: ['#ffd9b4', 210, [-5.0, 5.2, 6.4], [0, 1.0, 0], 0.40], rim: ['#ffb066', 2.7, [0.5, 2.6, -9]], side: ['#ff8a70', 1.2, [7, 3, -3]], near: [['#ffb26e', 10, [1.8, 1.4, -2.2]], ['#8fa4ff', 6, [-2.6, 2.0, 2.0]]], sky: ['#e8b4b8', '#3a2c38', 0.95], fog: ['#c98a80', 12, 84], small }); scene.add(town.all, money, sparks.one);
  return { scene, wide: { pane: [0.42, 0.10, 0.52, 0.88], mid: [0.12, 1.12, 0], tall: 2.75, wide: 2.8, far: 9, eye: 1.30 }, slim: { mid: [0.16, 1.18, 0], tall: 2.75, wide: 2.3, far: 9, eye: 1.30 }, egg: 'coin', spot: new Vector3(-0.72, 0.03, 1.0), r: 0.17, mouth,
    tick({ time, at, look }) {
      const t = at('coin'), up = ramp(0.35, 0.95, t) * (1 - ramp(3.5, 4.0, t)), glance = t >= 0 ? ramp(1.0, 1.5, t) * (1 - ramp(3.7, 4.2, t)) : 0; scene.add(me.all, edge.all); edge.all.visible = true; edge.heat.value = 0; edge.reach.value = [0, 0]; town.tick(time); sparks.tick(time);
      me.all.position.set(0, 0, 0); me.all.rotation.set(0, 0.10, 0); me.all.scale.setScalar(1); wield(edge, [0.155, 0.985, -0.245], -0.27, [0.50, 0.60, 0.50], [0.15, 0.25, 1]); const pose = between(LEAVE, CATCH, up), grip = own(me, [0.155, 0.985, -0.245]); me.pose({ ...pose, hands: [pose.hands[0], grip], look: mix(pose.look, -0.95, glance), nod: 0.02 + 0.03 * Math.sin(time * 0.7) }, time);
      const palm = me.arms[0].tip; palm.updateWorldMatrix(true, false); const hold = new Vector3(0, -0.085, -0.01).applyMatrix4(palm.matrixWorld), there: Vector3Tuple = [hold.x, hold.y, hold.z], home: Vector3Tuple = [-0.72, 0.012, 1.0], fly = clamp((t - 0.06) / 1.0), back = clamp((t - 3.55) / 0.6);
      if (t < 0 || t < 0.06 || back >= 1) { money.position.set(...home); money.rotation.set(-Math.PI / 2 + look('coin') * 0.35 * Math.sin(time * 12), 0, 0.4); } else if (back > 0) { money.position.set(...arc(there, home, 0.5, back)); money.rotation.set(-Math.PI / 2 + back * Math.PI * 6, 0, 0.4); } else if (fly < 1) { money.position.set(...arc(home, there, 1.15, fly)); money.rotation.set(-Math.PI / 2 + fly * Math.PI * 11.5, 0, 0.4); } else { money.position.copy(hold); money.rotation.set(0.05, 0.25 + ramp(2.3, 2.7, t) * Math.PI, 0); }
      money.scale.setScalar(mix(1.25, 1.9, t < 0 ? 0 : clamp(fly) * (1 - clamp(back))));
    },
    before: (renderer, camera, area) => town.reflect(renderer, scene, camera, area),
    drop() { town.drop(); (money as Mesh).geometry.dispose(); sparks.one.geometry.dispose(); } };
}
