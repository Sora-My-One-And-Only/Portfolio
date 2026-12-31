import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, type IUniform, Mesh, Vector2, Vector4, type Material } from 'three';
import { clamp } from '../maths';
import { concrete, type Shared } from './concrete';
import type { Field } from './field';
import type { Rect, Tile } from './tiles';

/** 石 1 つの、落ち着く所 */
export interface Slab extends Tile { /** 頭の出っぱり（m。0 が壁の面） */ z: number; /** 奥行き（m） */ long: number; /** 明るさ */ tone: number; /** 自分で光る（1）・絵を映す（-1） */ glow: number; /** 動き出すまでの遅れ（秒） */ late: number }
/** 箱の頂点は、角の向き（±1）だけを持つ。大きさは、石ごとの値から決まる */
function box() {
  const spot: number[] = [], side: number[] = [], index: number[] = [], at = (s: number[], axis: number) => { spot.push(...s); side.push(...[0, 1, 2].map(i => (i === axis ? s[i] : 0))); return spot.length / 3 - 1; }, id = new Map<string, number>();
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) for (let axis = 0; axis < 3; axis++) id.set([x, y, z, axis].join(), at([x, y, z], axis));
  const of = (s: number[], axis: number) => id.get([...s, axis].join())!, quad = (a: number, b: number, c: number, d: number, n: number[]) => { const p = (i: number) => spot.slice(i * 3, i * 3 + 3), [u, v] = [p(b).map((q, i) => q - p(a)[i]), p(c).map((q, i) => q - p(a)[i])], cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] > 0) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c); };
  for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) { const [u, v] = [0, 1, 2].filter(i => i !== axis), p = (a: number, b: number) => { const c = [0, 0, 0]; c[axis] = s; c[u] = a; c[v] = b; return c; }, n = [0, 0, 0]; n[axis] = s; quad(of(p(-1, -1), axis), of(p(1, -1), axis), of(p(1, 1), axis), of(p(-1, 1), axis), n); }
  // 面取り：隣り合う 2 つの面を、細い帯でつなぐ
  for (let along = 0; along < 3; along++) { const [u, v] = [0, 1, 2].filter(i => i !== along); for (const a of [-1, 1]) for (const b of [-1, 1]) { const p = (t: number) => { const c = [0, 0, 0]; c[along] = t; c[u] = a; c[v] = b; return c; }, n = [0, 0, 0]; n[u] = a; n[v] = b; const [i, j, k, l] = [of(p(-1), u), of(p(1), u), of(p(1), v), of(p(-1), v)], shift = (q: number, axis: number) => { const c = spot.slice(q * 3, q * 3 + 3); return c.map((w, m) => w * (m === axis ? 1 : 0.9)); }, [A, B, C] = [shift(i, u), shift(j, u), shift(k, v)], [e, f] = [B.map((w, m) => w - A[m]), C.map((w, m) => w - A[m])], cross = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] > 0) index.push(i, j, k, i, k, l); else index.push(i, k, j, i, l, k); } }
  return { spot: new Float32Array(spot), side: new Float32Array(side), index };
}
const shape = box(), /** 石が、奥で待つ深さ */ DOWN = -7.5, /** 動き出してから、どれだけ速くなるか（全長 / 秒 / 秒） */ PUSH = 7.6;

/** 1 章ぶんの壁。石は、奥から勢いを付けて出てきて、決まった所で、ぴたりと止まる */
export function wall(slabs: Slab[], shared: Shared, depth: Material, rays: number) {
  const many = slabs.length, body = new InstancedBufferGeometry(), live = new Float32Array(many * 4), rect = new Float32Array(many * 4), make = new Float32Array(many * 4), k = new Float32Array(many), v = new Float32Array(many), names = new Map<string, number[]>();
  body.setAttribute('position', new BufferAttribute(shape.spot, 3)); body.setAttribute('normal', new BufferAttribute(shape.side, 3)); body.setIndex(shape.index); body.instanceCount = many;
  slabs.forEach((s, i) => { const dice0 = Math.abs(Math.sin(i * 12.9898 + s.x0 * 4.1) * 43758.5453) % 1, seed = /^(text|name|foot|drawer)/.test(s.of ?? '') ? dice0 * 0.29 : dice0; /* 文字のうしろは、模様の静かな、つるりとした石（0.3 より下）だけにする */ rect.set([(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, s.x1 - s.x0, s.y1 - s.y0], i * 4); make.set([s.long, seed, s.tone, s.glow], i * 4); if (s.of) names.set(s.of, [...(names.get(s.of) ?? []), i]); });
  const moving = new InstancedBufferAttribute(live, 4); moving.setUsage(DynamicDrawUsage); body.setAttribute('iRect', new InstancedBufferAttribute(rect, 4)); body.setAttribute('iMake', new InstancedBufferAttribute(make, 4)); body.setAttribute('iLive', moving);
  const own = { signs: { value: null }, signAt: { value: new Vector4() }, signOn: { value: 0 }, picA: { value: null }, picB: { value: null }, picAt: { value: new Vector4() }, picIs: { value: new Vector2(1, 1) } } as Record<string, IUniform>, mesh = new Mesh(body, concrete(shared, own, rays)); mesh.customDepthMaterial = depth; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false;
  const push = new Float32Array(many), swap = new Float32Array(many); /* 光る石は、はじめから光っている（引き出しのすき間だけは、指されるまで暗い） */ slabs.forEach((s, i) => { if (s.glow > 0 && s.of !== 'rack') swap[i] = 1; }); let [up, since, still] = [false, 9, true];
  return {
    mesh, slabs, own, push, swap, names,
    get up() { return up; }, /** 出てきている割合（0〜1） */ get risen() { let sum = 0; for (let i = 0; i < many; i++) sum += k[i]; return sum / many; }, get still() { return still; },
    /** その場所の石の、いまの頭の高さ */
    height(name: string) { const i = names.get(name)?.[0]; return i === undefined ? 0 : live[i * 4]; },
    show(on: boolean) { if (on !== up) { up = on; since = 0; still = false; } },
    /** 時計を進める。hits には、いま止まった石の番号を返す */
    tick(dt: number, calm: boolean) {
      since += dt; const hits: number[] = []; let busy = false;
      for (let i = 0; i < many; i++) { const s = slabs[i], goal = up ? 1 : 0; if (k[i] !== goal) { if (calm) { k[i] = goal; v[i] = 0; } else if (since >= (up ? s.late + 0.10 : s.late)) { v[i] += (up ? PUSH : -PUSH) * dt; const next = k[i] + v[i] * dt; if (up ? next >= 1 : next <= 0) { k[i] = goal; v[i] = 0; if (up) hits.push(i); } else k[i] = clamp(next, 0, 1); } busy = true; } }
      still = !busy; mesh.visible = up || busy;
      if (mesh.visible) { for (let i = 0; i < many; i++) { const s = slabs[i], from = Math.min(DOWN, s.z - 1.5); live[i * 4] = k[i] <= 0 ? -60 : from + (s.z - from) * k[i] + push[i] * k[i]; live[i * 4 + 1] = swap[i]; } moving.needsUpdate = true; } return hits;
    },
    chart(map: Field) { for (let i = 0; i < many; i++) if (k[i] > 0) map.put(slabs[i], live[i * 4], live[i * 4 + 2], live[i * 4 + 3]); },
    /** 石を、横や縦へずらす（宙に浮く石） */
    float(i: number, x: number, y: number) { live[i * 4 + 2] = x; live[i * 4 + 3] = y; },
    drop() { body.dispose(); (mesh.material as Material).dispose(); },
  };
}
export type Wall = ReturnType<typeof wall>;
export const wide = (r: Rect) => r.x1 - r.x0;
