import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, Path, Quaternion, Shape, SphereGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { link } from '../../sifu/link';
import { PROJECTS_DATA } from '../../../content/works';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, solid, taper } from '../parts';
import { between, type Stance } from './fighter';
import { painted } from './look';
import { angle, ARC, type mural, PIVOT, SHOT } from './mural';
import { put, REST, SWEPT } from './poses';
import { type Beat, type Cast, type Room, sheet } from './room';

const MANY = PROJECTS_DATA.length, GOLD = '#b98a3e', TURN = -(Math.PI / 2 + 0.42);
/** 銅銭の並ぶ所（m） */
export const COIN = { x: (i: number) => (i - (MANY - 1) / 2) * 0.70, y: 0.42, z: 0.24, r: 0.150 };
/** 四角い穴のあいた、古い銅銭。文字の代わりに、盛り上がった印が 4 つ */
function coin() {
  const face = new Shape().absarc(0, 0, COIN.r, 0, Math.PI * 2, false), hole = new Path(), h = 0.040; hole.moveTo(-h, -h); hole.lineTo(-h, h); hole.lineTo(h, h); hole.lineTo(h, -h); hole.closePath(); face.holes.push(hole);
  const plate = new ExtrudeGeometry(face, { depth: 0.018, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -0.009), ring = (r: number, w: number) => { const one = new Shape().absarc(0, 0, r, 0, Math.PI * 2, false); one.holes.push(new Path().absarc(0, 0, r - w, 0, Math.PI * 2, true)); return new ExtrudeGeometry(one, { depth: 0.034, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1, curveSegments: 40 }).translate(0, 0, -0.017); };
  const marks = [0, 1, 2, 3].flatMap(k => { const a = k * Math.PI / 2, at = (r: number, s: number): Vector3Tuple => [Math.cos(a) * r - Math.sin(a) * s, Math.sin(a) * r + Math.cos(a) * s, 0]; return [[0.074, 0, 0.056, 0], [0.096, 0, 0.040, 0], [0.085, 0.004, 0.046, 1]].map(([r, s, long, way]) => bit(new BoxGeometry(way ? long * 0.75 : 0.0095, way ? 0.0095 : long, 0.032), GOLD, { at: at(r, s), turn: [0, 0, a] }, 0.6, 0.95)); });
  return fuse([bit(plate, '#8f6a30', {}, 0.5, 0.95), bit(ring(COIN.r, 0.016), GOLD, {}, 0.65, 0.95), ...[0, 1, 2, 3].map(k => bit(new BoxGeometry(k % 2 ? 0.104 : 0.012, k % 2 ? 0.012 : 0.104, 0.032), GOLD, { at: [k % 2 ? 0 : (k - 1) * 0.046, k % 2 ? (k - 2) * 0.046 : 0, 0] }, 0.65, 0.95)), ...marks]);
}

/** 作品：古い建物の、暗い廊下の壁。うさぎが棍を振るたびに、壁の絵が、次の作品に塗り替わる。手前には、赤いひもに通した銅銭が 5 枚 */
export function hall({ me, crew }: Cast, picture: ReturnType<typeof mural>): Room & { turn(dt: number, calm: boolean): void } {
  const all = new Group(), look = painted({ dab: 9 }), spot = 'smoothstep(5.0, 1.0, length((vAt.xy - vec2(-0.35, 1.85)) * vec2(0.92, 1.0)))';
  all.add(sheet(30, 9, painted({ wall: 'xy', beam: spot, paint: 'float rim = vAt.y - 0.70 - 0.010 * n2(vec2(vAt.x * 4.0, 1.0)); base = mix(vec3(0.024, 0.075, 0.056), vec3(0.155, 0.235, 0.180), step(0.0, rim)); base = mix(base, vec3(0.34, 0.052, 0.034), step(abs(rim - 0.035), 0.022 + 0.006 * n2(vec2(vAt.x * 7.0, 4.0)))); float worn = n2(vAt.xy * vec2(0.7, 1.1) + 3.0); base *= 0.78 + 0.40 * worn; base *= smoothstep(4.3, 2.4, vAt.y);' }), [0, 4.5, 0]));
  all.add(sheet(30, 12, painted({ wall: 'xz', beam: 'smoothstep(5.4, 1.0, abs(vAt.x + 0.5)) * 0.85', paint: 'vec2 t = vec2(vAt.x + step(1.0, mod(vAt.z / 0.52, 2.0)) * 0.0, vAt.z) / 0.52, g = abs(fract(t) - 0.5); base = mix(vec3(0.034, 0.060, 0.048), vec3(0.115, 0.150, 0.115), mod(floor(t.x) + floor(t.y), 2.0)); base *= 0.84 + 0.32 * h2(floor(t)); base *= 1.0 - 0.55 * smoothstep(0.475, 0.495, max(g.x, g.y));' }), [0, 0, 6], true));
  // 天井を這う管・左の戸口・奥の壁の、細い柱
  all.add(solid(fuse([bit(new CylinderGeometry(0.055, 0.055, 26, 12).rotateZ(Math.PI / 2), '#4d6153', { at: [0, 3.36, 0.16] }, 0.3), bit(new CylinderGeometry(0.030, 0.030, 26, 10).rotateZ(Math.PI / 2), '#7a2a20', { at: [0, 3.20, 0.12] }, 0.3), ...[-5, -2.5, 0, 2.5, 5].map(x => bit(new BoxGeometry(0.05, 0.30, 0.10), '#2c3a32', { at: [x + 0.4, 3.28, 0.08] }, 0.2)), ...[-3.62, -2.86].map(x => bit(new BoxGeometry(0.10, 2.35, 0.14), '#24352d', { at: [x, 1.17, 0.05] }, 0.15)), bit(new BoxGeometry(0.86, 0.10, 0.14), '#24352d', { at: [-3.24, 2.36, 0.05] }, 0.15), bit(new BoxGeometry(0.68, 2.30, 0.03), '#0c1511', { at: [-3.24, 1.15, 0.02] }, 0.1)]), look));
  picture.mesh.position.set(0, SHOT.y, 0.012); all.add(picture.mesh);
  // 銅銭を通した、赤いひも。両端は、壁の釘に掛かっている
  const sag = (x: number) => 0.80 - 0.10 * (1 - (x / 1.86) ** 2), thread = painted({ dab: 20 }), shape = coin(), metal = painted({ dab: 26 }), cords = new Group(); cords.add(solid(fuse([bit(taper([-1.86, -1.2, -0.6, 0, 0.6, 1.2, 1.86].map(x => [x, sag(x), COIN.z] as Vector3Tuple), () => 0.0085, 40, 6), '#b41c1a'), ...[-1.86, 1.86].map(x => bit(new CylinderGeometry(0.014, 0.014, 0.30, 8).rotateX(Math.PI / 2), '#3c3a34', { at: [x, sag(x), 0.12] }, 0.5, 0.7))]), thread)); all.add(cords);
  const coins = PROJECTS_DATA.map((_, i) => { const hang = new Group(), one = new Mesh(shape, metal), x = COIN.x(i), high = sag(x), long = high - COIN.y - COIN.r; one.layers.enable(1); one.position.y = -long - COIN.r; hang.position.set(x, high, COIN.z); hang.add(solid(fuse([bit(new CylinderGeometry(0.0055, 0.0055, long + 0.10, 6), '#b41c1a', { at: [0, -(long + 0.10) / 2, 0] }), bit(new SphereGeometry(0.019, 10, 8), '#b41c1a', { at: [0, 0, 0] })]), thread), one); cords.add(hang); return { hang, one, face: 0, swing: 0, speed: 0 }; });
  // 酒のつぼ：口に赤い布をかぶせて、ひもでしばってある
  const jar = new Group(); jar.add(solid(fuse([bit(new LatheGeometry([[0, 0], [0.070, 0], [0.105, 0.05], [0.120, 0.11], [0.108, 0.18], [0.066, 0.225], [0.058, 0.25]].map(([a, b]) => new Vector2(a, b)), 26), '#5f3320', {}, 0.55), bit(new SphereGeometry(0.066, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#b41c1a', { at: [0, 0.246, 0], size: [1, 0.8, 1] }, 0.1), bit(new CylinderGeometry(0.064, 0.078, 0.032, 18), '#b41c1a', { at: [0, 0.232, 0] }, 0.1)]), look)); all.add(jar);
  const HOME: Vector3Tuple = [-2.08, 0, 1.30], AT: Vector3Tuple = [-2.06, 0, 0.62], spin = new Quaternion(), dir = new Vector3(), mid = new Vector3(), tip = new Vector3(); let [from, to, m, act] = [link.work, link.work, 0, 0];
  const room: Room & { turn(dt: number, calm: boolean): void } = {
    all, wide: { pane: [0.182, 0.155, 0.455, 0.57], mid: [0, SHOT.y, 0], tall: 2.1, wide: SHOT.wide, far: 7.4, eye: 1.55 }, slim: { mid: [0, 1.66, 0], tall: 2.45, wide: 3.44, far: 7.4, eye: 1.55 }, shade: [new Vector3(-0.8, 1.2, 0.3), 3.2], egg: 'bottle', spot: new Vector3(HOME[0], 0.14, HOME[2]), r: 0.17, mouth: new Vector3(-2.0, 2.62, 0.6),
    /** 描く前に 1 コマに 1 回だけ：絵の塗り替えと、銅銭の揺れを進める */
    turn(dt, calm) {
      const want = link.work, pulled = Math.abs(link.pull);
      if (calm) { from = to = want; m = 0; }
      else if (pulled > 0.01 && from === want) { const next = clamp(want + Math.sign(link.pull), 0, MANY - 1); to = next; m = next === from ? 0 : Math.min(0.92, pulled); }
      else { if (m < 0.001 || from === to) { if (from !== want) { to = want; m = 0.001; } else { to = from; m = 0; } } if (to !== from) { const undo = to !== want && from === want && m < 0.5; m += (undo ? -1 : 1) * dt / 1.05; if (m >= 1) { from = to; m = 0; } else if (m <= 0) { to = from; m = 0; } } }
      picture.set(from, to, m, to < from); act += ((m > 0 ? 1 : 0) - act) * (1 - Math.exp(-dt * (m > 0 ? 16 : 4)));
      coins.forEach((one, i) => { const on = i === want, aim = on ? 0 : 1.12; one.face += (aim - one.face) * (1 - Math.exp(-dt * 6)); one.speed += (-one.swing * 34 - one.speed * 1.5 + (link.coin === i ? 6 * Math.sin(i + performance.now() * 0.006) : 0)) * dt; one.swing += one.speed * dt; one.hang.rotation.z = one.swing; one.one.rotation.y = one.face + (calm ? 0 : 0.10 * Math.sin(performance.now() * 0.0011 + i * 1.7)); one.one.scale.setScalar(1 + 0.14 * (1 - one.face / 1.12)); });
      // 振った勢いで、銅銭も揺れて、当たり合う
      if (m > 0.10 && m < 0.30) coins.forEach((one, i) => { one.speed += dt * 9 * (1 - i * 0.12) * (to < from ? -1 : 1); });
    },
    tick({ time, main, out, at: clock, look: seen, slim }: Beat) {
      crew.forEach(one => { one.all.visible = false; }); me.all.visible = main && !slim; const t = clock('bottle'), back = to < from, raw = back ? ARC[0] + ARC[1] - angle(m) : angle(m);
      // 棍の向き：ふだんは、立てて持つ。振る間は、絵の具の先と、ぴったり同じ角度
      put(me.all, AT, TURN); me.all.updateMatrixWorld(true); spin.copy(me.all.quaternion).invert(); const k = act, theta = mix(Math.PI / 2 - 0.02, raw, k), leave = ramp(0.0, 0.16, out);
      dir.set(Math.cos(theta), Math.sin(theta), mix(0, 0.10, k)).applyQuaternion(spin); mid.set(PIVOT.x, SHOT.y + PIVOT.y, 0.55); me.all.worldToLocal(mid); mid.addScaledVector(dir, 0.52);
      const hold: Vector3Tuple = [mix(REST.stick![0][0], mid.x, k), mix(REST.stick![0][1], mid.y, k), mix(REST.stick![0][2], mid.z, k)], lift = t < 0 ? 0 : ramp(0.62, 0.86, t) * (1 - ramp(1.0, 1.35, t)), sway = 0.05 * Math.sin(time * 1.1);
      const swung: Stance = { ...REST, hip: [0.02, 0.60 - 0.08 * Math.sin(m * Math.PI), -0.04], lean: mix(-0.06, 0.24, m), twist: mix(0.35, -0.35, m), feet: [[-0.18, 0.05, -0.30], [0.22, 0.05, 0.28]], toes: [0.15, 0.9], stick: [hold, [dir.x, dir.y, dir.z]], grip: [-0.40, 0.02], elbow: [0.4, 0.5], look: 0.2, wind: [0.6 * (back ? -1 : 1), 0.1, 0.8] };
      let pose = between({ ...REST, wind: [0.2 + sway, 0.02, 0.1], look: 0.25 }, swung, k); pose.stick = [hold, k > 0.01 ? [dir.x, dir.y, dir.z] : REST.stick![1]]; if (k <= 0.5) pose.grip = [null, REST.grip[1]];
      if (lift > 0) { pose = { ...pose, feet: [[pose.feet[0][0], 0.05 + 0.30 * lift, -0.16 - 0.34 * lift], pose.feet[1]], lean: pose.lean - 0.16 * lift, hip: [0.05 * lift, pose.hip[1], 0.03 * lift] }; } if (leave > 0) pose = between(pose, SWEPT, leave);
      me.pose(pose, time, 0.48);
      // つぼ：足もとへ転がってきて、つま先で跳ね上げられ、棍の先の刷毛の上に、立つ
      me.staff.updateMatrixWorld(true); tip.set(0, 1.0 + 0.26, 0).applyMatrix4(me.staff.matrixWorld); const roll = ramp(0, 0.75, t < 0 ? 0 : t), foot: Vector3Tuple = [AT[0] + 0.42, 0.12, AT[2] + 0.22];
      if (t < 0) { jar.position.set(...HOME); jar.rotation.set(0, 0, 0.12 * seen('bottle') * Math.sin(time * 14)); }
      else if (t < 0.86) { jar.position.set(mix(HOME[0], foot[0], roll), 0.12 * ramp(0, 0.15, t), mix(HOME[2], foot[2], roll)); jar.rotation.set(0, 0, -roll * 5.0); }
      else if (t < 1.75) { const s = (t - 0.86) / 0.89; jar.position.set(mix(foot[0], tip.x, s), mix(foot[1], tip.y, s) + 1.15 * Math.sin(s * Math.PI) * (1 - 0.25 * s), mix(foot[2], tip.z, s)); jar.rotation.set(0, 0, -5.0 - s * (Math.PI * 4 - 5.0)); }
      else if (t < 4.5) { const w = Math.exp(-(t - 1.75) * 1.4) * 0.30 * Math.sin((t - 1.75) * 11); jar.position.copy(tip); jar.rotation.set(0, 0, w); }
      else { const s = (t - 4.5) / 1.5; jar.position.set(mix(tip.x, HOME[0], s), Math.max(0, tip.y * (1 - (s * 1.7) ** 2)), mix(tip.z, HOME[2], s)); jar.rotation.set(0, 0, s < 0.6 ? 0 : 0.2 * Math.sin(s * 20) * (1 - s)); }
      jar.visible = main && !slim;
    },
  };
  return room;
}
