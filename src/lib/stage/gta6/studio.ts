import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, PerspectiveCamera, PlaneGeometry, Mesh, Scene, SphereGeometry, Vector3 } from 'three';
import { grid, part, weld } from '../forge';
import { clamp, dice, mix } from '../maths';
import { air, heaven, solid, tone } from './paint';

export type Three = [number, number, number];
export type Rest = () => Promise<void>;
/** 撮り方：目の場所・見る所・見る所での、必ず入れる幅と高さの半分 */
export interface Shot { eye: Three; at: Three; wide: number; high: number; roll?: number }
/** 1 コマ分の知らせ */
export interface Cue {
  time: number; dt: number; aspect: number;
  /** 指されている強さ（0〜1）と、ポインターの向き（-1〜1） */
  hot: number; px: number; py: number;
  /** いまの章と、着いてからの秒 */
  stop: number; since: number;
}
interface Look { clouds?: number; /** 太陽：横の場所・地平線からの高さ・大きさ（升の高さを 1 とする） */ sun?: Three; /** 光の来るほう */ key?: Three; back?: Three }
const UP = new Vector3(0, 1, 0), [eye, at, side] = [new Vector3(), new Vector3(), new Vector3()];

/** 升 1 つ分の、小さな撮影所 */
export function studio({ clouds = 1, sun, key = [-0.52, 0.62, 0.59], back = [0.72, 0.30, -0.62] }: Look = {}) {
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.1, 700), sky = heaven({ clouds, sun: sun ? [sun[0], 0, sun[2]] : undefined }), lamp = new Vector3(...key).normalize(), rim = new Vector3(...back).normalize();
  let now: Shot | null = null, seen = -1; scene.add(sky);
  return {
    scene, camera, sky,
    /** 描く直前に、光の向きをこの撮影所のものにする */
    lit() { air.sun.value.copy(lamp); air.back.value.copy(rim); },
    aim(goal: Shot, { aspect, px, py, time, dt }: Cue, sway = 1) {
      // 撮り方が替わるときは、カメラを動かす。しばらく映っていなかったときは、すぐに替える
      const k = !now || time - seen > 0.3 || time < seen ? 1 : 1 - Math.exp(-dt * 5.5), near = (a: Three, b: Three) => a.map((n, i) => mix(n, b[i], k)) as Three; now = now ? { eye: near(now.eye, goal.eye), at: near(now.at, goal.at), wide: mix(now.wide, goal.wide, k), high: mix(now.high, goal.high, k), roll: goal.roll } : goal; seen = time;
      const { eye: e, at: t, wide, high, roll = 0 } = now; eye.set(...e); at.set(...t); const far = eye.distanceTo(at); side.subVectors(at, eye).cross(UP).normalize();
      eye.addScaledVector(side, (px * 0.045 + Math.sin(time * 0.31) * 0.010) * far * sway); eye.y += (py * 0.022 + Math.sin(time * 0.23 + 1) * 0.006) * far * sway;
      camera.aspect = aspect; camera.fov = Math.min(88, 2 * Math.atan(Math.max(high, wide / aspect) / far) * 180 / Math.PI); camera.position.copy(eye); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(at); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const half = Math.tan(camera.fov * Math.PI / 360), drop = (eye.y - at.y) / Math.max(0.001, Math.hypot(at.x - eye.x, at.z - eye.z)), line = 0.5 + 0.5 * drop / half;
      sky.own.horizon.value = line; sky.own.span.value = Math.max(0.42, 1.04 - line); sky.own.drift.value = time * 0.006 + px * 0.02;
      if (sun) sky.own.disc.value.set(sun[0] - px * 0.012, line + sun[1], sun[2]);
    },
  };
}
export type Studio = ReturnType<typeof studio>;
/** 升 1 つの中身 */
export interface Panel { studio: Studio; tick(cue: Cue): void }

/** 広い水面 */
export const lake = (material: ConstructorParameters<typeof Mesh>[1], y = 0, size = 600) => { const one = new Mesh(new PlaneGeometry(size, size), material); one.rotation.x = -Math.PI / 2; one.position.y = y; one.renderOrder = -5; return one; };

const c = new Color();
/** 椰子の木 1 本：しなった幹と、葉の 1 枚ずつまで作った冠。crown だけを、風でゆらす */
export function palm(seed: number, { tall = 4.4, lean = 0.7, dark = 0 }: { tall?: number; lean?: number; dark?: number } = {}) {
  const shadow = new Color('#3b1a5e'), tint = (hex: string) => { c.set(hex).lerp(shadow, dark); return `#${c.getHexString()}`; };
  const all = new Group(), crown = new Group(), bow = (v: number): Three => [lean * v * v, tall * v, 0];
  const trunk = grid((u, v) => { const a = u * Math.PI * 2, [x, y] = bow(v), ring = 1 + 0.10 * ((v * 15) % 1), r = mix(0.155, 0.085, v) * ring + 0.10 * Math.exp(-v * 22); return [x + Math.cos(a) * r, y, -Math.sin(a) * r]; }, 9, 60, (_u, v) => tint((v * 15) % 1 > 0.72 ? '#7d4a4c' : '#b98062'));
  const [spot, ink]: number[][] = [[], []], [p, q, along, out, tip] = Array.from({ length: 5 }, () => new Vector3()), greens = ['#2fa77a', '#46b96e', '#1f8f78', '#6cc765'];
  const push = (color: string, ...points: Vector3[]) => { c.set(tint(color)); for (const one of points) { spot.push(one.x, one.y, one.z); ink.push(c.r, c.g, c.b); } };
  const many = 15; for (let f = 0; f < many; f++) {
    const a = f / many * Math.PI * 2 + dice(f, 1, seed) * 0.5, rise = mix(0.95, -0.25, dice(f, 2, seed) * 0.5 + (f % 3) * 0.25), long = mix(1.75, 2.35, dice(f, 3, seed)), sag = mix(1.25, 1.75, dice(f, 4, seed)), rib = (s: number, to: Vector3) => to.set(Math.cos(a) * long * s * (1 - 0.16 * s), rise * s * 1.3 - sag * s * s, Math.sin(a) * long * s * (1 - 0.16 * s));
    for (let i = 0; i < 17; i++) {
      const s = 0.10 + i / 17 * 0.88, wide = 0.66 * Math.sin(Math.PI * (0.10 + 0.80 * s)) ** 0.8; rib(s, p); rib(s + 0.045, q); along.copy(q).sub(p).normalize();
      for (const k of [-1, 1]) { out.set(-Math.sin(a) * k, -0.42, Math.cos(a) * k).addScaledVector(along, 0.75).normalize(); tip.copy(p).addScaledVector(out, wide); tip.y -= wide * 0.20; const color = greens[(f + (i % 5 === 0 ? 1 : 0) + (k > 0 ? 1 : 0)) % 4]; if (k > 0) push(color, p.clone(), q.clone(), tip.clone()); else push(color, q.clone(), p.clone(), tip.clone()); }
    }
  }
  const leaf = new BufferGeometry(); leaf.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); leaf.setAttribute('color', new BufferAttribute(new Float32Array(ink), 3)); leaf.computeVertexNormals();
  crown.add(new Mesh(leaf, tone('MATTE', { thin: true })), solid(weld([0, 1, 2, 3].map(i => part(new SphereGeometry(0.13, 10, 8), tint('#9c6a3e'), { at: [Math.cos(i * 1.6) * 0.16, -0.10, Math.sin(i * 1.6) * 0.16] }))), tone('MATTE'), dark < 0.5));
  crown.position.set(...bow(1)); all.add(solid(trunk, tone('MATTE'), dark < 0.5), crown);
  return { all, sway(time: number, k = 1) { crown.rotation.set(Math.sin(time * 0.9 + seed) * 0.035 * k, Math.sin(time * 0.5 + seed * 2) * 0.05 * k, Math.sin(time * 1.1 + seed * 3) * 0.045 * k); } };
}
export type Palm = ReturnType<typeof palm>;

/** 遠くの街並み。上へ細くなる、昔ふうの塔 */
export function skyline(seed: number, many: number, spread: number, [low, high]: [number, number], density = 1.1) {
  const colors = ['#ff9cc0', '#f7b0a0', '#a98ae6', '#7fb9e0', '#ffc79a', '#d58ad6'], parts: BufferGeometry[] = [];
  for (let i = 0; i < many; i++) {
    const d = (k: number) => dice(i, k, seed), x = mix(-spread, spread, (i + 0.2 + d(1) * 0.6) / many), w = mix(1.8, 3.6, d(2)), h = mix(low, high, d(3) ** 1.7), z = -d(4) * 6, color = colors[Math.floor(d(5) * 6)];
    parts.push(part(new BoxGeometry(w, h, w * 0.9), color, { at: [x, h / 2, z] }), part(new BoxGeometry(w * 0.72, h * 0.16, w * 0.66), color, { at: [x, h * 1.08, z] }));
    if (d(6) > 0.45) parts.push(part(new BoxGeometry(w * 0.42, h * 0.14, w * 0.4), color, { at: [x, h * 1.22, z] }), part(new ConeGeometry(w * 0.05, h * 0.22, 5), '#fff3e2', { at: [x, h * 1.38, z] }));
  }
  return solid(weld(parts), tone('TOWER', { gloss: density }), false);
}
/** 丸太・手すりなど、軸に沿った棒 */
export const rail = (long: number, r: number, color: string, at_: Three, turn: Three = [0, 0, Math.PI / 2]) => part(new CylinderGeometry(r, r, long, 8), color, { at: at_, turn });
export const ease = (k: number) => { const t = clamp(k); return t * t * (3 - 2 * t); };
