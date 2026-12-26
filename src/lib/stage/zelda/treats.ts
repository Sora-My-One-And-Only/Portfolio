import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, PlaneGeometry, Quaternion, Shape, SphereGeometry, Vector2, Vector3 } from 'three';
import { part, weld } from '../forge';
import { dice } from './land';
import { OWN, toon } from './look';

const cloth = () => toon({ soft: 0.14, glow: OWN });
/** にんじん（先が下、長さ 1） */
export function carrot() {
  const body = new LatheGeometry([[0, -0.62], [0.05, -0.5], [0.13, -0.1], [0.17, 0.16], [0.15, 0.27], [0, 0.31]].map(([x, y]) => new Vector2(x, y)), 14);
  return new Mesh(weld([part(body, '#f08436'), ...[0, 1, 2, 3].map(i => part(new CylinderGeometry(0.132 + 0.022 * (i % 2), 0.13, 0.012, 14), '#d96a22', { at: [0, 0.13 - i * 0.11, 0], size: [1 - i * 0.16, 1, 1 - i * 0.16] })), ...[-1, 0, 1].map(s => part(new ConeGeometry(0.055, 0.36, 6), s ? '#5f9a3a' : '#79b548', { at: [s * 0.07, 0.44, 0], turn: [0, 0, -s * 0.42] }))]), cloth());
}
export function mushroom() {
  const cap = new SphereGeometry(0.24, 18, 8, 0, 6.283, 0, 1.65);
  return new Mesh(weld([part(cap, '#d9503f', { at: [0, 0.02, 0], size: [1, 0.86, 1] }), part(new CylinderGeometry(0.085, 0.11, 0.26, 12), '#f3e8d0', { at: [0, -0.12, 0] }), ...[0, 1, 2, 3, 4].map(i => part(new SphereGeometry(0.045, 8, 6), '#fbf3df', { at: [Math.cos(i * 1.257) * 0.16, 0.14, Math.sin(i * 1.257) * 0.16] })), part(new SphereGeometry(0.05, 8, 6), '#fbf3df', { at: [0, 0.225, 0] })]), cloth());
}
export function apple() {
  return new Mesh(weld([part(new SphereGeometry(0.19, 18, 12), '#e0483a', { size: [1, 0.92, 1] }), part(new CylinderGeometry(0.014, 0.018, 0.13, 6), '#5b4128', { at: [0.01, 0.2, 0], turn: [0, 0, -0.3] }), part(new SphereGeometry(0.07, 8, 6), '#7db04a', { at: [0.075, 0.23, 0], size: [1.3, 0.25, 0.7], turn: [0, 0, 0.4] })]), cloth());
}

/** 何だか分からない料理：皿の上の、色の定まらない、四角い粒のかたまり */
export function mystery() {
  const all = new Group(), plate = new Mesh(part(new LatheGeometry([[0, 0], [0.24, 0.0], [0.36, 0.05], [0.37, 0.065], [0.24, 0.025], [0, 0.025]].map(([x, y]) => new Vector2(x, y)), 24), '#efe6d2'), cloth());
  const seats: Vector3[] = [], size = 0.082, m = new Matrix4(), q = new Quaternion(), one = new Vector3(1, 1, 1), c = new Color(), tones = ['#7b5a8c', '#6c7046', '#9a7fae', '#8d8a86', '#b58aa8', '#5a4a62', '#a7a06a'];
  for (let y = 0; y < 4; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.5 - y * 0.62) seats.push(new Vector3(x * size, 0.07 + y * size, z * size));
  const bits = new InstancedMesh(part(new BoxGeometry(size, size, size), '#ffffff'), toon({ flat: true, soft: 0.14 }), seats.length);
  seats.forEach((seat, i) => bits.setMatrixAt(i, m.compose(seat, q, one)));
  bits.frustumCulled = false;
  all.add(plate, bits);
  let shown = -1;
  return { all, tick(time: number) { const step = Math.floor(time * 3.2); if (step === shown) return; shown = step; seats.forEach((_, i) => bits.setColorAt(i, c.set(tones[Math.floor(dice(i, step, 7) * tones.length)]))); bits.instanceColor!.needsUpdate = true; } };
}

/** 葉っぱのお面。顔の前に付ける */
export function mask() {
  const leaf = new Shape(); leaf.moveTo(0, -0.27);
  for (const [a, b, x, y] of [[-0.20, -0.25, -0.25, -0.08], [-0.33, 0.02, -0.22, 0.10], [-0.22, 0.24, -0.09, 0.20], [-0.04, 0.32, 0, 0.36], [0.04, 0.32, 0.09, 0.20], [0.22, 0.24, 0.22, 0.10], [0.33, 0.02, 0.25, -0.08], [0.20, -0.25, 0, -0.27]]) leaf.quadraticCurveTo(a, b, x, y);
  const cross = (x: number) => [-1, 1].map(k => part(new BoxGeometry(0.10, 0.022, 0.014), '#2a3318', { at: [x, 0.02, -0.02], turn: [0, 0, k * 0.785] }));
  const one = new Mesh(weld([part(new ExtrudeGeometry(leaf, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }), '#86b84c'), part(new BoxGeometry(0.012, 0.54, 0.014), '#a9d06c', { at: [0, 0.03, -0.012] }), ...cross(-0.10), ...cross(0.10), part(new CylinderGeometry(0.03, 0.03, 0.014, 10).rotateX(Math.PI / 2), '#2a3318', { at: [0, -0.13, -0.02] })]), cloth());
  one.position.z = -0.27;
  return one;
}

/** ぱっと散る、小さな粒（葉・土ぼこり・煙）。使い回す */
export function puffs(many = 64) {
  const mesh = new InstancedMesh(part(new PlaneGeometry(1, 0.7), '#ffffff'), toon({ side: 2, soft: 0.3 }), many), m = new Matrix4(), q = new Quaternion(), s = new Vector3(), c = new Color(), axis = new Vector3();
  const list = Array.from({ length: many }, () => ({ at: new Vector3(0, -99, 0), go: new Vector3(), life: 0, long: 1, big: 0, fall: 0, spin: 0 }));
  mesh.setColorAt(0, c.set('#fff')); (mesh.instanceColor as BufferAttribute).setUsage(35048); mesh.frustumCulled = false; mesh.visible = false;
  let next = 0;
  return {
    mesh,
    burst(at: Vector3, tones: string[], count: number, { speed = 1.6, up = 1.4, big = 0.09, fall = 2.4, long = 1.1 } = {}) {
      for (let i = 0; i < count; i++) { const n = next++ % many, a = dice(next, 1, 13) * 6.283, k = 0.4 + 0.6 * dice(next, 2, 13), one = list[n]; one.at.copy(at); one.go.set(Math.cos(a) * speed * k, up * (0.4 + dice(next, 3, 13)), Math.sin(a) * speed * k); one.life = one.long = long * (0.7 + 0.6 * dice(next, 4, 13)); one.big = big * (0.6 + 0.8 * dice(next, 5, 13)); one.fall = fall; one.spin = dice(next, 6, 13) * 9; mesh.setColorAt(n, c.set(tones[i % tones.length])); }
      mesh.instanceColor!.needsUpdate = true;
    },
    tick(dt: number) {
      let alive = false;
      list.forEach((one, i) => {
        if (one.life > 0) { alive = true; one.life -= dt; one.go.y -= one.fall * dt; one.go.multiplyScalar(1 - dt * 0.9); one.at.addScaledVector(one.go, dt); }
        const k = Math.max(0, one.life / one.long); mesh.setMatrixAt(i, m.compose(one.at, q.setFromAxisAngle(axis.set(0.4, 0.8, 0.45).normalize(), one.spin + one.life * 5), s.setScalar(one.big * Math.min(1, k * 2.4) + 1e-4)));
      });
      mesh.visible = alive; mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
export type Puffs = ReturnType<typeof puffs>;
