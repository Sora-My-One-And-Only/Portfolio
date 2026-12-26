import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { link } from '../../sifu/link';
import { mix, ramp } from '../maths';
import { bit, fuse, solid, taper } from '../parts';
import type { Stance } from './fighter';
import { BRUSH, painted } from './look';
import { put, SEAT } from './poses';
import { type Beat, type Cast, lattice, PANE, type Room, sheet } from './room';

const CLAY = '#7c3a26', CUP = '#efe9dc', TOP = 0.50;
/** 湯気：下から上へ、ゆっくりほどける、白い筋 */
function steam() {
  const now = { value: 0 }, much = { value: 1 }, look = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now, much }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; varying vec2 vUv; uniform float now, much; ${BRUSH} void main() { float y = vUv.y, x = vUv.x - 0.5 + (n2(vec2(y * 2.2 - now * 0.55, 3.0)) - 0.5) * 0.55 * y, w = mix(0.05, 0.20, y), k = smoothstep(w, 0.0, abs(x)) * (0.55 + 0.45 * n2(vec2(x * 16.0, y * 3.0 - now * 0.8))); gl_FragColor = vec4(vec3(1.0, 0.985, 0.95), k * smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.35, y) * 0.72 * much); }` }), one = new Mesh(new PlaneGeometry(0.30, 0.62).translate(0, 0.31, 0), look);
  return { one, tick(time: number, k: number) { now.value = time; much.value = k; } };
}
const cup = () => { const shape = new LatheGeometry([[0, 0.012], [0.028, 0.012], [0.030, 0], [0.036, 0], [0.040, 0.012], [0.062, 0.050], [0.068, 0.082], [0.064, 0.083], [0.056, 0.052], [0.030, 0.020], [0, 0.018]].map(([x, y]) => new Vector2(x, y)), 26); return solid(fuse([bit(shape, CUP, {}, 0.55), bit(new CylinderGeometry(0.057, 0.057, 0.003, 20), '#8a5a1e', { at: [0, 0.062, 0] }, 0.8)]), painted({ dab: 22, side: 2 })); };

/** 連絡先：昼下がりの、明るい部屋。年をとったうさぎが、机の向こうで、茶をいれている。ボタンを指すと、茶わんが、こちらへすべってくる */
export function tea({ me, crew }: Cast): Room {
  const all = new Group(), look = painted({ dab: 10 }), window_ = lattice('vAt.xy', [0.55, 1.72], [2.7, 1.7], -0.42, [6, 4]);
  all.add(sheet(26, 9, painted({ wall: 'xy', head: PANE, beam: `(0.52 + 0.48 * ${window_})`, paint: 'base = vec3(0.60, 0.545, 0.455); base *= 1.0 - 0.10 * n2(vAt.xy * 0.9 + 5.0);' }), [0, 4.5, -1.7]), sheet(26, 14, painted({ wall: 'xz', beam: '0.86', paint: 'float lane = fract(vAt.x / 0.95); base = vec3(0.47, 0.405, 0.29); base *= 1.0 - 0.45 * smoothstep(0.022, 0.0, min(lane, 1.0 - lane)); base *= 0.92 + 0.14 * n2(vec2(vAt.x * 60.0, vAt.z * 1.5));' }), [0, 0, 5.3], true));
  // 低い机・盆・急須・茶わん
  all.add(solid(fuse([bit(new BoxGeometry(2.30, 0.065, 0.80), '#5b3320', { at: [0, TOP - 0.033, 0] }, 0.4), ...[-1.02, 1.02].flatMap(x => [-0.30, 0.30].map(z => bit(new BoxGeometry(0.10, TOP - 0.06, 0.10), '#3f2215', { at: [x, (TOP - 0.06) / 2, z] }, 0.2))), bit(new BoxGeometry(2.0, 0.07, 0.05), '#3f2215', { at: [0, TOP - 0.12, 0.33] }, 0.2), bit(new BoxGeometry(0.86, 0.030, 0.42), '#2f1a11', { at: [0.42, TOP + 0.015, -0.03] }, 0.35)]), look));
  const pot = new Group(); pot.add(solid(fuse([bit(new LatheGeometry([[0, 0], [0.085, 0], [0.118, 0.045], [0.125, 0.085], [0.104, 0.140], [0.060, 0.162], [0, 0.166]].map(([x, y]) => new Vector2(x, y)), 28), CLAY, {}, 0.5), bit(new SphereGeometry(0.020, 12, 9), CLAY, { at: [0, 0.182, 0] }, 0.5), bit(taper([[-0.105, 0.070, 0], [-0.165, 0.092, 0], [-0.205, 0.150, 0]], t => 0.028 - 0.014 * t, 12, 10), CLAY, {}, 0.5), bit(new TorusGeometry(0.052, 0.012, 8, 20, Math.PI * 1.15).rotateZ(-Math.PI * 0.56), CLAY, { at: [0.128, 0.088, 0] }, 0.5)]), painted({ dab: 18 }))); all.add(pot);
  const cups = [cup(), cup(), cup()], fumes = [steam(), steam()], stream = solid(bit(new CylinderGeometry(0.0055, 0.0045, 1, 8).translate(0, -0.5, 0), '#a8701f', {}, 0.7), look); all.add(...cups, ...fumes.map(one => one.one), stream); const HOME: Vector3Tuple[] = [[-0.34, TOP, 0.06], [0.30, TOP + 0.03, 0.05], [0.56, TOP + 0.03, 0.05]], tip = new Vector3(); let near = 0;
  return {
    all, wide: { pane: [0.45, 0.17, 0.54, 0.80], mid: [0.05, 0.80, 0], tall: 1.86, wide: 2.55, far: 7.0, eye: 1.42 }, slim: { mid: [0, 0.80, 0], tall: 1.95, wide: 2.5, far: 7.0, eye: 1.42 }, shade: [new Vector3(0, 0.6, -0.4), 2.6], egg: 'cup', spot: new Vector3(HOME[0][0], TOP + 0.05, HOME[0][2]), r: 0.13, mouth: new Vector3(0, 1.72, -0.4),
    tick({ time, dt, at: clock, look: seen, calm }: Beat) {
      crew.forEach(one => { one.all.visible = false; }); me.all.visible = true; const t = clock('cup'), want = link.call && t < 0 ? 1 : 0; near = calm ? want : near + (want - near) * (1 - Math.exp(-dt * 5)); const s = time * 0.10 % 1, pour = t < 0 ? ramp(0.10, 0.20, s) * (1 - ramp(0.46, 0.55, s)) : 0;
      // 急須を持ち上げて、真ん中の茶わんへ注ぐ
      const hold: Vector3Tuple = [mix(0.80, 0.56, pour), TOP + 0.03 + 0.20 * pour, mix(-0.08, 0.02, pour)]; pot.position.set(...hold); pot.rotation.z = 0.52 * pour; const wet = ramp(0.75, 1, pour); stream.visible = wet > 0.1; stream.position.set(0.335, TOP + 0.268, 0.045); stream.scale.y = 0.19 * wet;
      const push = near, reach: Vector3Tuple = [mix(-0.20, -0.30, push), mix(0.60, 0.60, push), mix(-0.36, -0.62, push)], up = t < 0 ? 0 : ramp(0.55, 0.85, t) * (1 - ramp(3.6, 4.2, t));
      // うさぎは、こちらを向いて座っているので、その右手が、画面では左に来る
      const pose: Stance = { ...SEAT, hands: [[-hold[0] + 0.10, hold[1] + 0.10, -0.50 - hold[2]], [-reach[0], reach[1], reach[2]]], lean: 0.12 + 0.12 * push + 0.03 * pour, look: 0.16 * push - 0.20 * pour, tip: 0.12 * push - 0.32 * up, nod: 0.12 + 0.10 * pour };
      put(me.all, [0, 0, -0.55], Math.PI); const fall = t < 0 ? 0 : ramp(0, 0.45, t), edge: Vector3Tuple = [-1.26, TOP + 0.02, 0.10];
      me.pose(pose, time, 0.85, { ear: up > 0 ? { k: Math.min(0.96, up), to: [1.02, -0.62, -0.42] } : null }); me.tip(tip);
      cups.forEach((one, i) => { one.position.set(...HOME[i]); one.rotation.set(0, 0, 0); }); const one = cups[0]; if (t < 0) { one.position.set(mix(HOME[0][0], -0.86, near), TOP, mix(HOME[0][2], 0.28, near)); one.rotation.z = 0.10 * seen('cup') * Math.sin(time * 16); }
      else if (t < 0.45) one.position.set(mix(HOME[0][0], edge[0], fall), TOP, HOME[0][2]); else { const drop = ramp(0.45, 0.85, t), back = ramp(3.6, 4.3, t); one.position.set(mix(edge[0], tip.x, drop), mix(TOP, tip.y, drop) - 0.02, mix(edge[2], tip.z, drop)); one.rotation.z = 0.35 * Math.sin((t - 0.85) * 9) * Math.exp(-(t - 0.85) * 2) * drop; if (back > 0) { one.position.lerp(tip.set(...HOME[0]), back); one.position.y += 0.25 * Math.sin(back * Math.PI); } }
      fumes[0].one.position.copy(one.position).add(tip.set(0, 0.08, 0.02)); fumes[1].one.position.set(HOME[1][0], HOME[1][1] + 0.08, HOME[1][2] + 0.02); fumes[0].tick(time, t < 0 ? 1 : 0.25); fumes[1].tick(time + 9, 0.8);
    },
  };
}
