import { BoxGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clamp, mix, ramp } from '../maths';
import type { Body } from './crew';
import { air, halo, solid, tone } from './paint';
import { type Cue, ease, palm, type Panel, type Rest, type Shot, studio, type Three } from './studio';

const HALF = Math.PI / 2, ROOF = 4.62, STEP = 1.36, R = 0.062;
type Flat = [number, number];
const pipe = (color: string, ...line: Flat[]) => { const points = line.map(([x, y]) => new Vector3(x, y, 0)); return part(new TubeGeometry(new CatmullRomCurve3(points, false, 'centripetal'), 48, R, 9), color); };
const rod = (color: string, [x1, y1]: Flat, [x2, y2]: Flat) => part(new CapsuleGeometry(R, Math.hypot(x2 - x1, y2 - y1), 5, 9), color, { at: [(x1 + x2) / 2, (y1 + y2) / 2, 0], turn: [0, 0, Math.atan2(y2 - y1, x2 - x1) - HALF] });
/** 屋上の看板の 4 文字。O は、転がせるように、まるい輪にする。原点は、足もとの真ん中 */
const LETTERS = [
  () => weld([pipe('#ff5aa8', [0.36, 1.02], [0.20, 1.20], [-0.10, 1.22], [-0.33, 1.02], [-0.27, 0.78], [0, 0.63], [0.29, 0.48], [0.35, 0.22], [0.12, 0.05], [-0.18, 0.05], [-0.38, 0.24])]),
  () => part(new TorusGeometry(0.565, R, 9, 44), '#ffc24a'),
  () => weld([rod('#37dcd2', [-0.34, 0.06], [-0.34, 1.21]), pipe('#37dcd2', [-0.34, 1.21], [0.06, 1.21], [0.35, 1.05], [0.35, 0.80], [0.06, 0.62], [-0.34, 0.60]), rod('#37dcd2', [0.02, 0.60], [0.38, 0.06])]),
  () => weld([rod('#ff7a4a', [-0.40, 0.06], [-0.02, 1.21]), rod('#ff7a4a', [0.40, 0.06], [0.02, 1.21]), rod('#ff7a4a', [-0.24, 0.42], [0.24, 0.42])]),
];

/** 海辺の、角のまるいホテル。屋上に、ネオンの文字が立っている。lift は、文字を持っていく出来事の秒（-1 は、ふだん） */
export async function resort(rest: Rest, pal: Body): Promise<Panel & { lift: number; near: number; ring: Vector3 }> {
  const set = studio({ sun: undefined, key: [-0.42, 0.52, 0.74], back: [0.70, 0.35, -0.60] }), { scene } = set, [pink, cream, aqua] = ['#ff9dba', '#fff0de', '#2cc4bc'], glow = { value: 0 }, lamps = { value: 0 }, neon = [0, 1, 2, 3].map(() => ({ value: 1 }));
  const slab = (y: number, w: number, d: number, h: number, color: string) => [part(new BoxGeometry(w - d, h, d), color, { at: [0, y, -d / 2 + (d - 2.5) / 2] }), ...[-1, 1].map(s => part(new CylinderGeometry(d / 2, d / 2, h, 26), color, { at: [s * (w - d) / 2, y, -d / 2 + (d - 2.5) / 2] }))];
  const body = weld([...slab(2.2, 7.0, 2.5, 4.4, pink), ...[1.50, 2.95, 4.40].flatMap(y => slab(y, 7.36, 2.86, 0.13, cream)), ...slab(0.12, 7.2, 2.7, 0.24, aqua), part(new BoxGeometry(1.36, 4.5, 0.36), aqua, { at: [0, 2.25, 0.08] }), ...[-0.42, 0, 0.42].map(x => part(new BoxGeometry(0.10, 3.0, 0.12), cream, { at: [x, 3.05, 0.27] })), part(new BoxGeometry(2.2, 0.14, 1.1), cream, { at: [0, 1.34, 0.62] }), ...[-0.95, 0.95].map(x => part(new CylinderGeometry(0.05, 0.05, 1.28, 8), cream, { at: [x, 0.66, 1.04] }))]);
  scene.add(solid(body, tone('MATTE'))); await rest();
  const panes: Three[] = [2.24, 3.68, 0.86].flatMap(y => [-2.62, -1.42, 1.42, 2.62].map(x => [x, y, 0.012] as Three)), glass = weld(panes.map(([x, y, z]) => part(new BoxGeometry(0.98, y < 1 ? 0.74 : 0.78, 0.05), '#4a3c9c', { at: [x, y, z] }))), frames = weld(panes.flatMap(([x, y]) => [-0.25, 0.25].map(dx => part(new BoxGeometry(0.035, 0.78, 0.03), cream, { at: [x + dx, y, 0.045] })))), lit = weld(panes.filter((_, i) => [0, 3, 5, 6, 9, 10].includes(i)).map(([x, y]) => part(new BoxGeometry(0.94, 0.70, 0.02), '#ffc46a', { at: [x, y, 0.034] })));
  const window_ = solid(lit, tone('GLOW', { on: lamps }), false); scene.add(solid(glass, tone('GLOSS', { gloss: 0.9 }), false), window_, solid(frames, tone('MATTE'), false), solid(part(new BoxGeometry(0.98, 1.04, 0.05), '#ffd08a', { at: [0, 0.62, 0.27] }), tone('GLOW', { on: lamps }), false));
  const tubes = [1.61, 3.06].map((y, i) => { const color = i ? '#37dcd2' : '#ff5aa8'; return solid(weld([part(new CapsuleGeometry(0.026, 4.5, 4, 8), color, { at: [0, y, 0.20], turn: [0, 0, HALF] }), ...[-1, 1].map(s => part(new TorusGeometry(1.42, 0.026, 6, 20, HALF), color, { at: [s * 2.25, y, -1.25], turn: [HALF, 0, s > 0 ? 0 : HALF] }))]), tone('GLOW', { on: glow }), false); }); scene.add(...tubes);
  const rails = solid(weld([...[0.30, 0.94].map(y => part(new BoxGeometry(5.7, 0.05, 0.05), '#3a1a52', { at: [0, ROOF + y, -0.36] })), ...[-2.7, -1.36, 0, 1.36, 2.7].map(x => part(new BoxGeometry(0.06, 1.2, 0.06), '#3a1a52', { at: [x, ROOF + 0.48, -0.40] }))]), tone('MATTE'), false); scene.add(rails); await rest();
  const X = (i: number) => (i - 1.5) * STEP, letters = LETTERS.map((make, i) => { const one = new Group(), tube = solid(make(), tone('GLOW', { on: neon[i] })), light = new Mesh(new PlaneGeometry(2.9, 2.9), halo(['#ff5aa8', '#ffb03a', '#37dcd2', '#ff7a4a'][i], neon[i])); light.position.set(0, 0.63, -0.05); light.renderOrder = 5; one.add(tube, light); one.position.set(X(i), ROOF, -0.20); scene.add(one); return { one, tube, light }; });
  const ground = solid(weld([part(new PlaneGeometry(60, 5.0), '#ffcfa6', { at: [0, 0, 1.9], turn: [-HALF, 0, 0] }), part(new PlaneGeometry(60, 30), '#8a6cae', { at: [0, -0.12, 19.3], turn: [-HALF, 0, 0] }), part(new BoxGeometry(60, 0.16, 0.22), '#fff0de', { at: [0, -0.04, 4.4] }), part(new PlaneGeometry(160, 60), '#e08ab0', { at: [0, -0.02, -31], turn: [-HALF, 0, 0] })]), tone('MATTE'), false), bushes = solid(weld([-3.1, -2.2, -1.35, 1.35, 2.2, 3.1].map((x, i) => part(new SphereGeometry(0.42, 14, 10), i % 2 ? '#3fb27c' : '#2c9a78', { at: [x, 0.20, 0.72], size: [1.15, 0.8, 0.85] }))), tone('MATTE')); scene.add(ground, bushes);
  const trees = [[-4.55, 0.9, 2, 6.3, -0.7], [4.7, 1.1, 5, 7.0, 0.8], [6.6, -2.4, 1, 8.2, 0.7], [-7.0, -2.0, 3, 7.6, -0.6]].map(([x, z, seed, tall, lean]) => { const one = palm(seed, { tall, lean }); one.all.position.set(x, 0, z); scene.add(one.all); return one; });
  pal.root.scale.setScalar(0.54); scene.add(pal.root);
  const ring = new Vector3(), o = letters[1], FLOOR = ROOF + 0.02 + 2.36 * 0.54;

  /** 歩く足。k は、歩いた長さ */
  const stride = (k: number, lift = 0) => { [0, 1].forEach(i => { const a = k * 5.2 + i * Math.PI; pal.foot(i as 0 | 1, i ? 0.19 : -0.19, -2.36 + Math.max(0, Math.sin(a)) * 0.20 + lift, Math.cos(a) * 0.30); }); };
  const panel = { studio: set, lift: -1, near: 0, ring, tick(cue: Cue) {
    const { time, hot, stop, px } = cue, t = panel.lift, on = t >= 0, dark = air.night.value, mend = stop === 1 && !on; glow.value = mix(0.45, 1, dark); lamps.value = mix(0.72, 1, dark);
    // ふだん：ときどき、1 文字だけ、息をするように弱くなる
    neon.forEach((one, i) => { one.value = mix(0.72, 1, dark) * (1 - 0.30 * ramp(0.90, 1, Math.sin(time * 0.7 + i * 1.7))); }); const reach = on ? ramp(1.5, 2.0, t) : 0;
    // 出来事：右から忍び足で来て、O を外し、転がして持っていく。しばらくして、転がして返しにくる
    const away = on ? ease((t - 2.5) / 2.9) - ease((t - 7.0) / 2.9) : 0, FAR = 6.6, roll = away * FAR; o.one.position.set(X(1) + roll, ROOF + (on ? Math.sin(clamp((t - 1.9) / 0.6) * Math.PI) * 0.10 : 0), mix(-0.20, 0.28, on ? ramp(1.9, 2.5, t) * (1 - ramp(9.9, 10.4, t)) : 0)); o.tube.position.set(0, 0.63, 0); o.tube.rotation.z = -roll / 0.62; o.tube.geometry.computeBoundingSphere();
    if (on && t > 1.95 && t < 10.5) neon[1].value = 0.12; else if (on && t >= 10.5) neon[1].value = mix(0.12, 1, ramp(10.5, 11.1, t)); if (on && t > 2 && t < 10.5) [0, 2, 3].forEach(i => { neon[i].value *= 0.86; });
    ring.copy(o.one.position); ring.y += 0.63; const jig = panel.near * Math.sin(time * 26) * 0.012; if (!on) o.one.position.x += jig;
    pal.root.visible = on || mend;
    if (on) {
      const come = 1 - ease(t / 1.5), leave = ease((t - 10.4) / 1.3), x = X(1) + 0.98 + come * FAR + roll + leave * FAR; pal.root.position.set(x, FLOOR + Math.abs(Math.sin(x * 5.2)) * 0.02, 0.30); const face = t < 1.5 || (t > 7 && t < 10.2) ? -HALF : t < 2.5 || (t >= 10.2 && t < 10.6) ? -HALF * 0.8 : t > 5.6 && t < 7 ? 0 : HALF, pull = t >= 2.5 && t < 5.6; pal.root.rotation.y = pull ? -HALF * 0.9 : face; stride(-x); const hold = reach * (1 - leave);
      const grip = Math.sin(roll * 3) * 0.08; pal.hand(0, mix(-0.40, -0.30, hold), mix(-1.45, -0.86 + grip, hold), mix(0.20, 0.84, hold)); pal.hand(1, mix(0.40, 0.30, hold), mix(-1.45, -0.92 - grip, hold), mix(0.20, 0.84, hold)); pal.look(t < 1.5 ? Math.sin(t * 5) * 0.5 : t > 9.9 && t < 10.6 ? 0.9 : pull ? 0.5 * Math.sin(t * 2) : 0, 0, 0); pal.wind(0, 0.10, time, 0.05);
    } else if (mend) {
      // 技能の升：看板のうしろで、文字を直している
      pal.root.position.set(X(2) - 0.68, FLOOR, 0.26); pal.root.rotation.y = Math.PI * 0.80; stride(0); pal.hand(0, -0.34, -1.4, 0.18); const tap = Math.sin(time * 6) * 0.09 * (0.5 + hot * 0.5); pal.hand(1, 0.22, -0.52 + tap, 0.74, [0.8, -0.2, -0.2]); pal.look(-0.15 + (1 - hot) * 0.1 + hot * 1.5, -0.10, 0.10 * Math.sin(time * 0.8)); pal.wind(0.05, -0.05, time * 0.4, 0.04); neon[2].value *= 0.55 + 0.45 * ramp(-0.6, 0.6, Math.sin(time * 1.7)); void px;
    }
    trees.forEach(one => one.sway(time, 0.8));
    const { aspect } = cue, shot: Shot = stop === 1 ? { eye: [1.6, 4.3, 8.2], at: [0.10, ROOF + 0.62, -0.2], wide: 2.75, high: 1.72 } : aspect < 0.72 ? { eye: [3.6, 1.0, 9.4], at: [0.05, 3.55, -0.2], wide: 2.75, high: 3.6 } : { eye: [2.0, 1.1, 12.5], at: [0, 3.0, -0.3], wide: 4.15, high: 3.55 }; set.aim(shot, cue, stop === 1 ? 0.6 : 0.8);
  } };
  return panel;
}
