import { BoxGeometry, CylinderGeometry, Group, Mesh, PerspectiveCamera, Scene, Vector3 } from 'three';
import { part, weld } from '../forge';
import { mix } from '../maths';
import { agent, calmly, type Closet } from './agent';
import { air, backdrop, paint } from './cel';
import { INKS, type Pen } from './strokes';
import { city, present } from './things';
import { seenAt, type View } from './views';

const box = (w: number, h: number, d: number, tint: string, at: [number, number, number]) => part(new BoxGeometry(w, h, d), tint, { at });
const CREW = [{ x: 0.50, z: 0.05, turn: 0.10, look: -0.62, size: 1.12 }, { x: 1.24, z: -0.10, turn: -0.06, look: 0.52, size: 1.24 }, { x: 1.98, z: 0.08, turn: -0.20, look: 0.66, size: 1.06 }];

/** お礼：夕方の屋上。みんなフードを脱いで、耳と耳を、赤い線でつないでいる */
export function roof(kit: Closet) {
  const sky = air({ low: '#ffd2a0', high: '#f3e3e0', heart: '#fffaf0', core: [0.70, 0.36, 0.55, 1], fog: [6.6, 22, -9, -8], edge: '#fff2d8', back: [-0.15, 0.35, -0.92], sun: [-0.3, 0.75, 0.55] }), scene = new Scene(), camera = new PerspectiveCamera(26, 1.78, 0.3, 60), room = new Group(), v = new Vector3();
  const town = new Mesh(city(21, { many: 34, wide: 0.9, from: -7, to: -24, tall: 3.0, tints: ['#c98f84', '#d6a596', '#e3bba8'], signs: ['#f7dcc4', '#d9574a', '#e9b79c'] }), paint(sky, { ghost: 0.22 })); town.position.set(1.0, -3.1, 0);
  const ledge = new Mesh(weld([box(12, 3, 1.5, '#574049', [0, -1.5, 0.1]), box(12, 0.045, 1.62, '#c9a49a', [0, 0.0, 0.1]), box(12, 0.03, 1.56, '#7b5b63', [0, -0.16, 0.1]), box(0.52, 0.34, 0.40, '#7a5c62', [3.0, 0.19, -0.25]), box(0.56, 0.03, 0.44, '#c9a49a', [3.0, 0.37, -0.25]), part(new CylinderGeometry(0.016, 0.022, 1.55, 10), '#6d5158', { at: [3.0, 1.1, -0.25] }), ...[1.2, 1.42, 1.62].map((y, i) => box(0.46 - 0.09 * i, 0.016, 0.016, '#6d5158', [3.0, y, -0.25]))]), paint(sky)), gift = present(sky), crew = CREW.map(one => { const me = agent(kit, sky, { hood: false }); me.all.position.set(one.x, 0.02, one.z); me.all.rotation.y = Math.PI + one.turn; me.all.scale.setScalar(one.size); room.add(me.all); return me; });
  gift.all.position.set(-0.10, 0.02, 0.36); gift.all.rotation.y = 0.45; room.add(ledge, gift.all); scene.add(backdrop(sky), town, room); camera.position.set(0, 0.74, 6);
  return {
    scene, camera, sky, gift: gift.all,
    tick(time: number, dt: number, open: number, touch: number) {
      sky.time.value = time; // 3 羽が切れないように、狭い窓では、うしろへ下がる
      const tall = camera.aspect < 1.1, reach = Math.tan(13 * Math.PI / 180), away = Math.max(6, (tall ? 1.52 : 2.46) / reach / camera.aspect), x = tall ? 1.02 : -0.02, y = tall ? reach * away * 0.50 : 0.74 * away / 6; camera.position.set(x, y, away); camera.lookAt(x, y, 0); sky.fog.value.set(away + 0.6, away + 16, -9, -8); gift.pose(open, time); gift.all.rotation.z = 0.05 * Math.sin(time * 11) * touch * (1 - open);
      crew.forEach((one, i) => { const base = CREW[i], down = open * (i < 2 ? 1 : 0.6); one.pose(calmly({ on: 1, turn: mix(base.look + 0.16 * Math.sin(time * 0.42 + i * 2.1), i ? 0.85 : -0.95, down), nod: mix(0.02, 0.16, down) + 0.04 * Math.sin(time * 0.6 + i), tilt: 0.05 * Math.sin(time * 0.5 + i * 1.4), ears: [[-0.10, 1.30], [0.10, 0.14], [-1.25, 0.06]][i] as [number, number] }), time, dt, i * 1.9); one.all.updateMatrixWorld(true); });
    },
    /** 耳から耳へ渡る、赤い線 */
    draw(pen: Pen, view: View, time: number, open: number) {
      const tips = crew.map((one, i) => [-1, 1].map(s => { const bent = [[0, 1], [0, 0], [1, 0]][i][s < 0 ? 0 : 1]; return seenAt(v.set(s * (bent ? 0.30 : 0.155), bent ? 1.13 : 1.235, -0.03).applyMatrix4(one.head.matrixWorld), camera, view); })), fat = Math.max(1, view.h / 900);
      // うしろ姿なので、左右が入れ替わって見える
      const spans = [[tips[0][0], tips[1][1]], [tips[1][0], tips[2][1]]];
      spans.forEach(([a, b], n) => { let last = a; for (let i = 1; i <= 26; i++) { const u = i / 26, x = mix(a.x, b.x, u), y = mix(a.y, b.y, u) + Math.sin(u * Math.PI) * view.h * (0.052 + 0.006 * Math.sin(time * 0.9 + n)), hit = Math.exp(-((((((time * 0.32 - u - n * 0.4) % 1) + 1) % 1 - 0.5) * 7) ** 2)) * (0.6 + 0.4 * open); pen.line(last.x, last.y, x, y, 9 * fat, INKS.ember, 0.20 + 0.45 * Math.max(hit, open), { soft: 6 * fat }); pen.line(last.x, last.y, x, y, 2.6 * fat, INKS.red); if (hit > 0.05) pen.line(last.x, last.y, x, y, 1.6 * fat, INKS.hot, hit); last = { x, y }; } });
    },
  };
}
