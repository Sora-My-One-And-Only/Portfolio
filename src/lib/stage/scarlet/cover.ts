import { AdditiveBlending, BackSide, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3 } from 'three';
import { mix, ramp } from '../maths';
import { agent, calmly, type Closet } from './agent';
import { air, backdrop, paint, TONE } from './cel';
import { city, cone, shards } from './things';

/** 足もとの高さが 0。うさぎの背は、右の 1 羽が約 1.6 */
const CREW: { at: [number, number, number]; scale: number; turn: number }[] = [{ at: [0.86, 0, 0], scale: 1.62, turn: -0.32 }, { at: [2.10, 0, -1.9], scale: 1.58, turn: -0.52 }, { at: [-0.36, 0, -4.2], scale: 1.55, turn: 0.10 }, { at: [3.75, 0, -5.4], scale: 1.60, turn: -0.62 }, { at: [1.52, 0, -7.6], scale: 1.6, turn: -0.10 }];

/** 表紙：白い霧の中に、線をつながれた 5 羽。街は上に逆さまにぶら下がり、影だけが見える */
export function cover(kit: Closet) {
  const sky = air({ low: '#f1f4f8', high: '#c6ced9', core: [0.60, 0.50, 0.62, 1], fog: [6.3, 15, -0.12, 0.66] }), far = new Scene(), near = new Scene(), camera = new PerspectiveCamera(26, 1.78, 0.3, 60), room = new Group();
  const town = paint(sky, { ghost: 0.40 }), up = new Mesh(city(3), town), down = new Mesh(city(8, { tall: 2.6, wide: 3.6 }), town); up.scale.y = -1; up.position.set(1.0, 4.35, 0); down.position.set(1.0, -0.6, 0); far.add(backdrop(sky), up, down);
  const crew = CREW.map(({ at, scale }) => { const one = agent(kit, sky); one.all.position.set(...at); one.all.scale.setScalar(scale); room.add(one.all); return one; });
  const chips = paint(sky, { thin: true }), drift = [0, 1, 2].map(i => { const one = new Mesh(shards(14, i + 4, [6.4, 3.6, 5], [TONE.red, TONE.ember, TONE.black, TONE.red], [0.012, 0.085]), chips); one.position.set(0.9, 1.6, -0.6); room.add(one); return one; });
  const hat = new Mesh(cone(), paint(sky)), glow = new Mesh(hat.geometry, new MeshBasicMaterial({ color: TONE.violet, side: BackSide, transparent: true, blending: AdditiveBlending, opacity: 0, depthWrite: false })), halo = new MeshBasicMaterial({ color: '#7a35ff', side: BackSide, transparent: true, opacity: 0, depthWrite: false }), rim = new Mesh(hat.geometry, halo), prop = new Group(); glow.scale.setScalar(1.16); glow.position.y = -0.03; rim.scale.setScalar(1.07); rim.position.y = -0.012; prop.add(hat, rim, glow); room.add(prop); near.add(room);
  const [rest, hover, head, v] = [new Vector3(-0.27, 0.24, 0.30), new Vector3(0.02, 1.52, 0.55), new Vector3(), new Vector3()];
  camera.position.set(0, 1.08, 6);
  return {
    far, near, camera, sky, crew, prop,
    /** hold：コーンの道のり（0 は地面、1 は頭の上）。touch：指されている強さ */
    tick(time: number, dt: number, hold: number, busy: number, touch: number, pointer: { x: number; y: number }) {
      sky.time.value = time; const slim = ramp(1.55, 0.72, camera.aspect); camera.position.x = mix(0, 0.80, slim) + pointer.x * 0.10; camera.position.y = 1.08 - pointer.y * 0.04; camera.lookAt(mix(0, 0.80, slim), 1.08, 0);
      const lift = busy * (1 - ramp(0.80, 1, hold)), gaze = Math.max(busy, touch * 0.6);
      crew.forEach((one, i) => { const base = CREW[i], toward = Math.atan2(prop.position.x - base.at[0], Math.max(0.4, prop.position.z - base.at[2])); one.all.rotation.y = base.turn; one.pose(calmly({ on: 1, turn: mix(0.10 * Math.sin(time * 0.35 + i * 2.2), (toward - base.turn) * 0.62, gaze), nod: mix(0.03, (1.15 - prop.position.y) * 0.24, gaze), tilt: 0.05 * Math.sin(time * 0.27 + i), reach: [i ? 0 : lift, 0], ears: i % 2 ? [-1.55, 0.12] : [-0.10, 1.62], ghost: [0, 0.22, 0.58, 0.60, 0.72][i] }), time, dt, i * 1.7); });
      drift.forEach((one, i) => { one.rotation.set(0.05 * Math.sin(time * 0.16 + i), 0.10 * Math.sin(time * 0.11 + i * 2), 0.03 * Math.sin(time * 0.2 + i)); one.position.y = 1.6 + 0.05 * Math.sin(time * 0.4 + i * 2); });
      // 地面 → 目の前で 1 回まわって → 仲間の頭の上
      crew[1].head.updateWorldMatrix(true, false); head.set(0, 0.955, -0.035).applyMatrix4(crew[1].head.matrixWorld);
      const a = ramp(0, 0.34, hold), b = ramp(0.56, 1, hold); v.copy(rest).lerp(hover, a); prop.position.copy(v).lerp(head, b); prop.position.y += 0.42 * Math.sin(b * Math.PI) + 0.05 * Math.sin(time * 2.2) * lift; prop.rotation.set(0.30 * a * (1 - b) + 0.05 * Math.sin(time * 9) * touch * (1 - hold), hold * 9.4, mix(1.32, 0, a) + 0.14 * b); prop.scale.setScalar(mix(1.15, 1.02, b));
      halo.opacity = Math.max(lift, touch * 0.7 * (1 - ramp(0, 0.1, Math.abs(hold - Math.round(hold))))) * 0.9; glow.material.opacity = lift * 0.35;
    },
  };
}
