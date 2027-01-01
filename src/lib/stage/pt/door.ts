import { BufferAttribute, BufferGeometry, CatmullRomCurve3, CircleGeometry, Group, type Mesh, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { loft, slab } from '../parts';
import { model } from '../load';
import { clamp, mix, ramp } from '../maths';
import { lathe } from '../parts';
import { clad, mesh, plain, plank } from './kit';
import outline from './door.json';
import { THICK } from './plan';
import type { Skins } from './skins';

const packs = import.meta.glob<string>('../../../assets/models/pt/*.pack', { eager: true, query: '?url', import: 'default' });
/** 標志の 1 目もり 100 個分の長さ（m）。戸の金物とリボンは、標志と同じ寸法から作る */
const U = 0.61, HINGE = 0.89, /** 戸の付いている所（壁の面から、奥へ） */ DEEP = -0.22, EYE: [number, number] = [0.409, 1.012], KNOB: [number, number] = [0.0915, 0.589];
const RING = [[0.375, 0.03], [0.372, 0.075], [0.385, 0.092], [0.405, 0.098], [0.43, 0.096], [0.462, 0.080], [0.478, 0.055], [0.480, 0.02]], GRIP = [[0.09, 0], [0.09, 0.028], [0.082, 0.04], [0.05, 0.046], [0.03, 0.062], [0.023, 0.1], [0.026, 0.152], [0.044, 0.168], [0.066, 0.192], [0.07, 0.222], [0.056, 0.247], [0.03, 0.26], [0.0005, 0.262]];

/** 布の帯：通る点と、その場所の半分の幅（向き付き）から作る。folds は、しわの高さ、cut は、端の切りこみ */
function cloth(line: Vector3Tuple[], wide: Vector3Tuple[], folds: (k: number, s: number) => number, cut = 0) {
  const [C, W] = [line, wide].map(list => new CatmullRomCurve3(list.map(p => new Vector3(...p)))), rows = line.length * 8, cols = 14, spot: number[] = [], uv: number[] = [], index: number[] = [], [p, q, t, w, n, last] = Array.from({ length: 6 }, () => new Vector3()); let far = 0;
  for (let i = 0; i <= rows; i++) {
    const k = i / rows; C.getPoint(k, p); W.getPoint(k, w); C.getPoint(Math.min(1, k + 0.01), t).sub(C.getPoint(Math.max(0, k - 0.01), q)).normalize(); n.crossVectors(t, w).normalize(); if (i) far += p.distanceTo(last); last.copy(p);
    for (let j = 0; j <= cols; j++) { const s = (2 * j) / cols - 1; q.copy(p).addScaledVector(w, s).addScaledVector(n, folds(k, s)); if (cut && i === rows) q.addScaledVector(t, -(1 - Math.abs(s)) * cut); spot.push(q.x, q.y, q.z); uv.push(far, s * w.length()); }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** 両方の取っ手を結ぶ、赤いリボン。真ん中が、結び目。ties は、取っ手へ渡る分 */
export function bow(ties = true) {
  const v = (x: number, y: number, z: number): Vector3Tuple => [x * U, z * U, -y * U], list: BufferGeometry[] = [], { sin, max, min } = Math;
  for (const s of [-1, 1]) {
    const ph = s < 0 ? 1.3 : 0.2, up = s < 0 ? 0.045 : 0;
    const C = [v(s * 0.02, -0.05, 0), v(s * 0.17, -0.14, 0.035 + up * 0.5), v(s * 0.37, -0.20, 0.075 + up), v(s * 0.57, -0.19, 0.08 + up), v(s * 0.70, -0.12, 0.055 + up), v(s * 0.742, -0.02, 0.02 + up), v(s * 0.68, 0.055, -0.01 + up), v(s * 0.48, 0.07, -0.02 + up * 0.5), v(s * 0.22, 0.04, -0.01), v(s * 0.02, 0, 0)];
    const W = [[0, 0.05], [0.02, 0.105], [0.03, 0.172], [0.05, 0.205], [0.075, 0.195], [0.085, 0.172], [0.06, 0.172], [0.03, 0.15], [0.01, 0.09], [0, 0.05]].map(([a, h]) => v(s * a, 0, h));
    list.push(cloth(C, W, (q, e) => U * (0.034 * (sin(e * 5.5 + ph) * 0.7 + 0.5 * sin(e * 9.5 + 2 * ph)) * max(0, 1 - 3 * min(q, 1 - q)) + 0.013 * sin(e * 3.1 + ph + q * 4))));
    list.push(cloth([v(s * 0.02, -0.03, -0.02), v(s * 0.085, -0.11, -0.16), v(s * 0.16, -0.10, -0.32), v(s * 0.21, -0.07, -0.44), v(s * 0.25, -0.09, -0.53 - 0.03 * s)], [0.045, 0.08, 0.105, 0.114, 0.118].map(h => v(h, 0.02 * s, s * 0.1 * h)), (q, e) => U * 0.02 * sin(e * 4.2 + ph * 2 + q * 5) * (1 - 0.4 * q), 0.085 * U));
    if (ties) list.push(cloth([v(s * 0.01, -0.02, 0.03), v(s * 0.06, 0.05, 0.12), v(s * 0.11, 0.10, 0.27), v(s * 0.15, 0.11, 0.335), v(s * 0.19, 0.10, 0.27), v(s * 0.13, 0.09, 0.2)], [[0.028, 0.035], [0.03, 0.03], [0.03, 0.01], [0.004, 0.03], [0.03, 0.01], [0.02, 0.02]].map(([a, h]) => v(a, 0, h)), (_, e) => 0.004 * sin(e * 5)));
  }
  const knot = loft(12, 18, (t, a) => { const g = (t - 0.5) * Math.PI, r = Math.cos(g) ** 0.6, w = a * Math.PI * 2; return [0.05 * r * Math.cos(w) * (1 + 0.1 * sin(w * 3 + t * 5)), 0.056 * sin(g), 0.032 + 0.03 * r * sin(w)]; }), n = knot.getAttribute('position').count; knot.setAttribute('uv', new BufferAttribute(Float32Array.from({ length: n * 2 }, (_, i) => (i & 1 ? (i >> 1) % 18 / 90 : Math.floor((i >> 1) / 18) / 60)), 2)); list.push(knot);
  return list.map(one => { const many = one.getAttribute('position').count; one.setAttribute('color', new BufferAttribute(new Float32Array(many * 3).fill(1), 3)); return one; });
}
const round = (rows: number[][], turn = 1) => { const one = lathe(rows.map(([r, y]) => [r * U, y * U]), 48), uv = one.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * turn, uv.getY(i) * 0.3); return one.rotateX(Math.PI / 2); };

/** 戸の穴の、厚みの面：穴の線に沿って、板を張ったように、木目を走らせる */
function jamb() {
  const line = [...(outline as [number, number][]), [outline[outline.length - 1][0] - 0.004, 0]], many = line.length, spot: number[] = [], to: number[] = [], uv: number[] = [], index: number[] = [], /** 枠の内がわの線との、わずかなすき間を、うしろからふさぐ縁の幅 */ LIP = 0.034, ROWS = 4; let far = 0;
  line.forEach(([x, y], i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(many - 1, i + 1)]], [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy) || 1, [nx, ny] = [dy / l, -dx / l]; if (i) far += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
    for (const [out, z, front] of [[LIP, 0.003, 1], [0, 0.003, 1], [0, 0.003, 0], [0, -THICK, 0]]) { spot.push(x - nx * out, Math.max(0, y - ny * out), z); to.push(front ? 0 : nx, front ? 0 : ny, front); uv.push(z + 0.31 + out, far); }
    if (i) for (const row of [0, 2]) { const k = i * ROWS + row; index.push(k - ROWS, k - ROWS + 1, k, k, k - ROWS + 1, k + 1); }
  });
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(to), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setAttribute('color', new BufferAttribute(Float32Array.from({ length: many * ROWS * 3 }, (_, i) => [0.42, 0.24, 0.16][i % 3]), 3)); one.setIndex(index); return one;
}
/** 丸い窓のガラス。uEyes は明るさ、uWho は、向こうを通る影の場所と濃さ */
const GLASS = /* glsl */ `vec2 q = vAt; float r = length(q + vec2(0.05, 0.06)) / 0.32, e = max(0.0, 1.0 - pow(r, 1.7)); vec3 c = mix(vec3(0.17, 0.026, 0.0008), vec3(1.05, 0.31, 0.034), e); base = vec3(0.05, 0.03, 0.01); rough = 0.16;
  float d = length((q + vec2(vTint.x * 0.409 - uWho.x, 0.10)) * vec2(1.0, 0.8)) - 0.14, a = length((q + vec2(vTint.x * 0.409 - uWho.x - 0.05, -0.15)) * vec2(1.0, 0.34)) - 0.032, b = length((q + vec2(vTint.x * 0.409 - uWho.x + 0.05, -0.15)) * vec2(1.0, 0.34)) - 0.032; glow = c * uEyes * mix(1.0, smoothstep(-0.03, 0.05, min(d, min(a, b))), uWho.y);`;

/** うさぎの頭の形の、両開きの戸。z = 0 が壁の面で、+z から来て、-z の向こうへ開く */
export async function doorway(skin: Skins) {
  const got = await model(packs['../../../assets/models/pt/door.pack']), take = (name: string) => plain(got.getObjectByName(name) as Mesh), all = new Group(), frame = new Group(), leaves: Group[] = [], case_ = take('case');
  frame.add(mesh(case_, skin.door), mesh(jamb(), skin.wood), mesh([plank(1.86, 0.022, THICK + 0.05, { at: [0, 0.003, -THICK / 2] }, '#b98a6a')], skin.wood));
  for (const s of [-1, 1]) {
    const leaf = new Group(), shape = take(s < 0 ? 'leafL' : 'leafR').translate(-s * HINGE, 0, 0), x = s * EYE[0] - s * HINGE, pane = new CircleGeometry(0.244, 48).translate(x, EYE[1], 0.017), uv = pane.getAttribute('uv'), p = pane.getAttribute('position'), who = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { uv.setXY(i, p.getX(i) - x, p.getY(i) - EYE[1]); who[i * 3] = s; } pane.setAttribute('color', new BufferAttribute(who, 3));
    leaf.position.set(s * HINGE, 0, DEEP); leaf.add(mesh(shape, skin.door), mesh(pane, skin.glass(GLASS), false));
    leaf.add(mesh([45, -45].map(a => clad(slab(0.074, 0.49, 0.036, 0.008), '#8f6a55', { at: [x, EYE[1], s * a > 0 ? 0.034 : 0.031], turn: [0, 0, (a * Math.PI) / 180] }, a / 40)), skin.wood));
    const brass = [round(RING, 1.6).translate(x, EYE[1], 0), round(GRIP, 0.3).translate(s * KNOB[0] - s * HINGE, KNOB[1], 0), ...[0, 1, 2, 3].map(i => { const a = (i * Math.PI) / 2; return new SphereGeometry(0.0095, 12, 8).scale(1, 1, 0.6).translate(x + 0.264 * Math.sin(a), EYE[1] + 0.264 * Math.cos(a), 0.06); })].map(one => { const n = one.getAttribute('position').count; one.setAttribute('color', new BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return one; });
    leaf.add(mesh(brass, skin.brass)); leaves.push(leaf);
  }
  const ribbon = new Group(); ribbon.add(mesh(bow(), skin.satin)); all.add(frame, ...leaves, ribbon); all.traverse(one => { one.frustumCulled = false; });
  return {
    all, leaves, ribbon,
    /** open：開き具合（0〜1。1 で、壁ぎわまで）。tied：リボンの結ばれ具合（1 で結ばれている。0 へ向かって、すき間から引きこまれる） */
    set(open: number, tied: number) {
      const a = open * 1.78; leaves[0].rotation.y = a; leaves[1].rotation.y = -a; ribbon.visible = tied > 0.01; const gone = 1 - tied, pull = ramp(0.05, 0.9, gone);
      ribbon.position.set(0, 0.384 - 0.06 * pull, DEEP + 0.043 - 0.5 * pull * pull - Math.sin(a) * 0.4); ribbon.scale.set(mix(1, 0.05, ramp(0, 0.75, gone)), mix(1, 0.55, clamp(gone)), mix(1, 1.6, pull));
    },
  };
}
export type Doorway = Awaited<ReturnType<typeof doorway>>;
