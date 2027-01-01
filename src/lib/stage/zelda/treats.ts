import { BoxGeometry, type BufferAttribute, Color, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { part } from '../forge';
import { dice } from './land';
import { OWN, toon } from './look';
import type { Pieces } from './pieces';
import { gloss } from './wear';

/** うさぎの小さな持ち物（にんじん・きのこ・りんご・葉っぱのお面）。形と色は、scripts/scenes/make_treats.py が、頂点に焼いてある */
export const treat = (kit: Pieces, name: 'carrot' | 'mushroom' | 'apple' | 'dish' | 'mask') => new Mesh(kit[name], toon({ soft: 0.14, glow: OWN, paint: `base = vTint * 1.25; base += ${gloss(0.28, 16)};` }));

/** 何だか分からない料理：皿の上の、色の定まらない、四角い粒のかたまり */
export function mystery(kit: Pieces) {
  const all = new Group();
  const seats: Vector3[] = [], size = 0.082, m = new Matrix4(), q = new Quaternion(), one = new Vector3(1, 1, 1), c = new Color(), tones = ['#7b5a8c', '#6c7046', '#9a7fae', '#8d8a86', '#b58aa8', '#5a4a62', '#a7a06a'];
  for (let y = 0; y < 4; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.5 - y * 0.62) seats.push(new Vector3(x * size, 0.07 + y * size, z * size));
  const bits = new InstancedMesh(part(new BoxGeometry(size, size, size), '#ffffff'), toon({ flat: true, soft: 0.14 }), seats.length);
  seats.forEach((seat, i) => bits.setMatrixAt(i, m.compose(seat, q, one)));
  bits.frustumCulled = false;
  all.add(treat(kit, 'dish'), bits);
  let shown = -1;
  return { all, tick(time: number) { const step = Math.floor(time * 3.2); if (step === shown) return; shown = step; seats.forEach((_, i) => bits.setColorAt(i, c.set(tones[Math.floor(dice(i, step, 7) * tones.length)]))); bits.instanceColor!.needsUpdate = true; } };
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
