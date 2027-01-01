import { BoxGeometry, type BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, Mesh, type MeshBasicMaterial, Scene, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Vector3Tuple } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import { link } from '../../dmc/link';
import { ramp } from '../maths';
import { bit, fuse } from '../parts';
import { between } from './hunter';
import { lamp, stuff } from './look';
import { LEAN, SLAM, THUMP } from './poses';
import { type Cast, dusk, lights, type Room } from './room';

/** 作品の絵が収まる窓（m）。画面の部品（data-window）と、ぴったり重なる */
export const WINDOW = { wide: 1.75, high: 0.984375, y: 1.5, z: 0.33 };
/** 鍵盤の、窓に対する場所。world-dmc-*.css の .dm-keys と、必ずそろえる：窓の下からの間・高さ（どちらも、窓の幅に対する割合） */
export const KEYS = { gap: 0.055, high: 0.092 };
const [W2, H2] = [WINDOW.wide / 2, WINDOW.high / 2], MANY = FRONT_WORKS.length, /** 真ん中を 0 とした、並びの番号 */ from = (i: number) => i - (MANY - 1) / 2;
/** 門の形の線：左の下から、上を回って、右の下へ */
const arch = (half: number, base: number, waist: number, rise: number, z: number, n = 40) => { const out: Vector3[] = [new Vector3(-half, base, z), new Vector3(-half, (base + waist) / 2, z), new Vector3(-half, waist, z)]; for (let i = 1; i < n; i++) { const a = Math.PI - i / n * Math.PI; out.push(new Vector3(Math.cos(a) * half, waist + Math.sin(a) * rise, z)); } out.push(new Vector3(half, waist, z), new Vector3(half, (base + waist) / 2, z), new Vector3(half, base, z)); return out; };
const slab = (half: number, waist: number, rise: number, deep: number, bevel: number) => { const shape = new Shape(); arch(half, -0.6, waist, rise, 0).forEach((p, i) => (i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y))); shape.closePath(); return new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1 }); };
const tube = (points: Vector3[], r: number) => new TubeGeometry(new CatmullRomCurve3(points, false, 'centripetal'), 120, r, 10);

/** 作品：古い流しの機械（ジュークボックス）。窓に作品の絵が映り、下の鍵盤で選ぶ */
export function jukebox({ me, edge }: Cast, small: boolean): Room {
  const scene = new Scene(), wall = dusk('#070509', '#190812', '#5c0e20', 0.9, [0, 1.6, -3.4], [20, 13]), all = new Group(), kit = stuff({ bump: '0.0' }), mouth = new Vector3(1.22, 1.87, 0), [CHROME, WINE, DARK] = ['#c3cad6', '#4a0a14', '#0c0d12'];
  lights(scene, { key: ['#ffe6d6', 130, [-3.6, 4.8, 6.2], [0, 1.5, 0], 0.44], rim: ['#ff3a4e', 3.6, [5, 3, -4]], side: ['#2fd0c6', 2.0, [-6, 2, -2]], near: [['#ff9a4a', 9, [0, 2.9, 0.9]], ['#ff2a3c', 5, [1.9, 2.5, 0.5]]], sky: ['#a0a8d8', '#1a0c10', 0.42], fog: ['#0a0710', 8, 22], small });
  const lacquer = stuff({ paint: 'gloss = 0.86; metal = 0.0; float wave = n3(vec3(vSpot.x * 2.2, vSpot.y * 0.8, 3.0)) * 0.6 + n3(vec3(vSpot.x * 26.0, vSpot.y * 1.6, 7.0)) * 0.4; diffuseColor.rgb *= 0.55 + 0.95 * wave;' }), velvet = stuff({ paint: 'gloss = 0.1; metal = 0.0; float r = length(vec2(vSpot.x, (vSpot.y - 1.9) * 1.3)); diffuseColor.rgb *= 0.35 + 0.9 * exp(-r * r * 1.6);' });
  const parts: BufferGeometry[] = [], box = (w: number, h: number, d: number, at: Vector3Tuple, tint = CHROME, gloss = 0.82, metal = 1, turn: Vector3Tuple = [0, 0, 0]) => parts.push(bit(new BoxGeometry(w, h, d), tint, { at, turn }, gloss, metal)), [waist, rise] = [1.62, 0.80];
  all.add(new Mesh(bit(slab(1.15, waist, rise, 0.42, 0.035).translate(0, 0, -0.2), WINE), lacquer), new Mesh(bit(slab(0.945, waist, rise - 0.215, 0.02, 0.0).translate(0, 0, 0.245), '#5c0c18'), velvet));
  // 窓の枠・鍵盤の台・音の出る格子
  const f = 0.052, z = WINDOW.z; for (const s of [-1, 1]) { box(f, WINDOW.high + f * 2, 0.10, [s * (W2 + f / 2), WINDOW.y, z - 0.03]); box(WINDOW.wide + f * 2, f, 0.10, [0, WINDOW.y + s * (H2 + f / 2), z - 0.03]); box(0.014, WINDOW.high + f * 2 + 0.03, 0.12, [s * (W2 + f + 0.008), WINDOW.y, z - 0.03], '#8a1a24', 0.7, 0.3); }
  box(WINDOW.wide, WINDOW.high, 0.02, [0, WINDOW.y, z - 0.03], '#07080c', 0.92, 0); const top = WINDOW.y - H2 - KEYS.gap * WINDOW.wide, tall = KEYS.high * WINDOW.wide, bed = top - tall / 2; box(WINDOW.wide + 0.12, tall + 0.05, 0.10, [0, bed, z - 0.05], DARK, 0.7, 0.4); for (const y of [top + 0.022, top - tall - 0.022]) box(WINDOW.wide + 0.15, 0.020, 0.15, [0, y, z - 0.02]);
  for (let i = -12; i <= 12; i++) box(0.018, 0.62, 0.05, [i * 0.072, top - tall - 0.36, z - 0.05 + 0.03 * Math.cos(i / 12 * 1.4)]); box(1.85, 0.66, 0.02, [0, top - tall - 0.36, z - 0.09], '#6a0d18', 0.15, 0);
  parts.push(bit(new CylinderGeometry(0.17, 0.17, 0.05, 40).rotateX(Math.PI / 2), CHROME, { at: [0, top - tall - 0.30, z] }, 0.84, 1), bit(new SphereGeometry(0.10, 24, 16), DARK, { at: [0, top - tall - 0.33, z + 0.01], size: [1.1, 0.95, 0.4] }, 0.8), ...[-1, 1].map(s => bit(new SphereGeometry(0.030, 14, 10), DARK, { at: [s * 0.055, top - tall - 0.205, z + 0.02], size: [1, 2.5, 0.6], turn: [0, 0, s * -0.16] }, 0.8)));
  for (const [half, r, up] of [[1.085, 0.020, 0.0], [0.955, 0.016, 0.0]] as const) parts.push(bit(tube(arch(half, -0.4, waist, rise - (1.15 - half) - up, z - 0.055), r), CHROME, {}, 0.84, 1)); all.add(new Mesh(fuse(parts), kit));
  // 光る管：外は赤、中は琥珀。脇の柱は青緑
  const neon = [lamp('#ff2338', 3.6), lamp('#ff9d3a', 3.0), lamp('#22d6c6', 2.0)], glass = [tube(arch(1.045, -0.4, waist, rise - 0.105, z - 0.03), 0.017), tube(arch(1.0, -0.4, waist, rise - 0.150, z - 0.03), 0.014), fuse([-1, 1].map(s => bit(new CylinderGeometry(0.016, 0.016, 1.9, 10), '#fff', { at: [s * 1.122, 0.70, z - 0.05] })))]; neon.forEach((look, i) => all.add(new Mesh(glass[i], look)));
  // 上に並んだ、黒い円盤
  const discs = FRONT_WORKS.map((_, i) => { const one = new Group(), tint = ['#c21a2a', '#e0a030', '#1fa79a', '#d9d2c2', '#4f6fd8'][i % 5]; one.add(new Mesh(fuse([bit(new CylinderGeometry(0.150, 0.150, 0.006, 56).rotateX(Math.PI / 2), '#0a0b0e', {}, 0.80), ...[0.075, 0.095, 0.115, 0.135].map(r => bit(new TorusGeometry(r, 0.0022, 5, 56), '#1d2027', { at: [0, 0, 0.0035] }, 0.7)), bit(new CylinderGeometry(0.052, 0.052, 0.003, 30).rotateX(Math.PI / 2), tint, { at: [0, 0, 0.0045] }, 0.4), bit(new BoxGeometry(0.060, 0.010, 0.002), '#1a1010', { at: [0, 0.022, 0.0065] }, 0.3), bit(new CylinderGeometry(0.007, 0.007, 0.012, 10).rotateX(Math.PI / 2), CHROME, { at: [0, 0, 0.005] }, 0.8, 1)]), kit)); const a = from(i) * Math.min(0.42, 1.2 / MANY); one.position.set(Math.sin(a) * 0.98, 1.29 + Math.cos(a) * 0.82, z - 0.045 + (i % 2 ? 0.01 : 0)); all.add(one); return one; });
  const ivory = stuff({ bump: '0.0' }), chosen = stuff({ shine: 'lit += vec3(1.0, 0.42, 0.10) * 0.42;' }), step = WINDOW.wide / MANY, pad = bit(new BoxGeometry(step - 0.026, tall * 0.90, 0.07), '#e6dcc4', {}, 0.6), keys = FRONT_WORKS.map((_, i) => { const one = new Mesh(pad, ivory); one.position.set(from(i) * step, bed, z); all.add(one); return one; }), /* はじめから 1 つめが押されている。光る質感も、入る前の組み立てに入る */ sink = keys.map((_, i) => (i ? 0 : 1)); let spin = 0, was = 0;
  all.traverse(one => { if (one instanceof Mesh && !(one.material as MeshBasicMaterial).isMeshBasicMaterial) one.castShadow = one.receiveShadow = true; }); scene.add(wall.one, all);
  return { scene, wide: { pane: [0, 0, 1, 1], mid: [0, WINDOW.y, z], tall: WINDOW.high, wide: WINDOW.wide, far: 6, eye: 1.55 }, slim: { mid: [0, WINDOW.y, z], tall: WINDOW.high, wide: WINDOW.wide, far: 6, eye: 1.55 }, egg: 'jukebox', spot: new Vector3(0.95, 2.32, 0.1), r: 0.22, mouth,
    tick({ time, dt, at, look, calm }) {
      const t = at('jukebox'), dead = t < 0 ? 0 : ramp(0.05, 0.12, t) * (1 - ramp(0.98, 1.04, t)), stutter = dead * (Math.sin(t * 61) > 0.2 ? 1 : 0.55), hit = t > 0.98 ? Math.exp(-6 * (t - 0.98)) * Math.sin((t - 0.98) * 58) : 0, party = t < 0 ? 0 : ramp(1.0, 1.3, t) * (1 - ramp(4.4, 5.0, t)); scene.add(me.all, edge.all); edge.all.visible = false; wall.tick(time); wall.power.value = 1 - 0.7 * dead + 0.4 * party; if (link.work !== was) { was = link.work; spin = 5; } spin *= Math.exp(-dt * 1.4);
      const beat = calm ? 0 : Math.max(0, Math.sin(time * 7.6)) ** 6 * party; neon.forEach((look_, i) => look_.color.set(['#ff2338', '#ff9d3a', '#22d6c6'][i]).multiplyScalar([3.6, 3.0, 2.0][i] * (1 - 0.93 * stutter) * (1 + 0.55 * beat * (i % 2 ? 1 : 0.6) + 0.25 * look('jukebox') + (calm ? 0 : 0.06 * Math.sin(time * 1.7 + i * 2)))));
      discs.forEach((one, i) => { one.rotation.z -= dt * (calm ? 0 : (i === link.work ? 1.6 : 0.25) + (i === link.work ? spin : 0) + party * 5) * (1 - dead); one.scale.setScalar(one.scale.x + ((i === link.work ? 1.16 : 1) - one.scale.x) * (1 - Math.exp(-dt * 8))); }); keys.forEach((one, i) => { sink[i] += ((i === link.work ? 1 : 0) - sink[i]) * (1 - Math.exp(-dt * 16)); one.position.z = z - 0.026 * sink[i]; one.material = sink[i] > 0.5 && dead < 0.5 ? chosen : ivory; }); all.position.set(hit * 0.012, Math.abs(hit) * 0.008, 0); all.rotation.z = hit * 0.006;
      let pose = LEAN; if (t >= 0) { pose = between(LEAN, THUMP, ramp(0.42, 0.78, t)); pose = between(pose, SLAM, ramp(0.88, 0.98, t)); pose = between(pose, LEAN, ramp(1.25, 1.8, t)); } me.all.scale.setScalar(0.86); me.all.position.set(0.93, 1.30 + beat * 0.012, -0.24); me.all.rotation.set(0, Math.PI + 0.22, 0); me.pose({ ...pose, tip: pose.tip + party * Math.sin(time * 3.8) * 0.10, nod: pose.nod + beat * 0.10 }, time);
    }, drop() { all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); wall.one.geometry.dispose(); } };
}
