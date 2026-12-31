import { BufferAttribute, BufferGeometry, Color, Group, Matrix4, Mesh, Object3D, Vector3 } from 'three';
import { rest } from '../../rest';
import { dice, noise } from '../maths';
import { fuse, lathe, taper } from '../parts';
import { DoubleSide, stuff } from '../stuff';
import { GAP } from '../../forest/view';
import type { Colours } from './days';
import { LAP, mapAt, SPAN, stand } from './land';

/** 種類：草の葉（色の赤＝濃さ・緑＝先への近さ）・花びら（色は、そのまま）・茎と葉 */
const BLADE = 0, PETAL = 2, STEM = 4, PARTS = 14;
const dressed = (shape: BufferGeometry, kind: number, tint: (at: Vector3) => [number, number, number]) => { const p = shape.getAttribute('position'), many = p.count, paint = new Float32Array(many * 3), uv = new Float32Array(many * 2), at = new Vector3(); for (let i = 0; i < many; i++) { paint.set(tint(at.fromBufferAttribute(p, i)), i * 3); uv.set([0.22, kind], i * 2); } shape.setAttribute('color', new BufferAttribute(paint, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); return shape; };
/** 細長い葉 1 枚：根もとから、向き a へ、しなって倒れる */
function blade(out: { spot: number[]; tint: number[]; index: number[] }, a: number, long: number, wide: number, fall: number, tone: number, from = 0.02) {
  const [c, s] = [Math.sin(a), Math.cos(a)], o = out.spot.length / 3, rows = 4;
  for (let j = 0; j <= rows; j++) { const t = j / rows, reach = from + long * fall * t * t, y = long * (t - 0.42 * fall * t * t), w = wide * 0.5 * (j === rows ? 0 : 0.72 + 0.6 * t - 1.05 * t * t); for (const u of j === rows ? [0] : [-1, 1]) { out.spot.push(c * reach + s * w * u, y - 0.02, s * reach - c * w * u); out.tint.push(tone, t, 0); } if (j < rows - 1) { const k = o + j * 2; out.index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } else if (j === rows - 1) { const k = o + j * 2; out.index.push(k, k + 1, k + 2); } }
}
const sprout = (make: (out: { spot: number[]; tint: number[]; index: number[] }) => void, kind: number) => { const out = { spot: [] as number[], tint: [] as number[], index: [] as number[] }; make(out); const one = new BufferGeometry(), many = out.spot.length / 3; one.setAttribute('position', new BufferAttribute(new Float32Array(out.spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(out.tint), 3)); one.setAttribute('uv', new BufferAttribute(Float32Array.from({ length: many * 2 }, (_, i) => (i % 2 ? kind : 0.22)), 2)); one.setIndex(out.index); one.computeVertexNormals(); const n = one.getAttribute('normal'); /* 葉の向きを、上へ寄せる（地面の芝と、なじむように） */ const v = new Vector3(); for (let i = 0; i < many; i++) { v.set(n.getX(i), Math.abs(n.getY(i)) + 1.2, n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return one; };
const tuft = (seed: number, many: number, long: number) => sprout(out => { for (let i = 0; i < many; i++) { const d = (k: number) => dice(i, seed, k); blade(out, (i + d(1) * 0.8) / many * Math.PI * 2, long * (0.65 + 0.55 * d(2)), 0.040 + 0.018 * d(3), 0.42 + 0.55 * d(4), d(5)); } }, BLADE);
/** 花 1 株：葉と、3 輪。形は、チューリップ・コスモス・パンジーの 3 つ */
function flower(form: number, hex: string, seed: number) {
  const tint = new Color(hex), deep = tint.clone().multiplyScalar(0.62), heart = new Color(form === 1 ? '#f6c431' : form === 2 ? '#5b2f6b' : '#fff1b0'), parts: BufferGeometry[] = [sprout(out => { for (let i = 0; i < 6; i++) { const d = (k: number) => dice(i, seed, k + 9); blade(out, i / 6 * Math.PI * 2 + d(1), form === 0 ? 0.30 : 0.19, form === 0 ? 0.075 : 0.060, 0.55 + 0.3 * d(2), d(3), 0.03); } }, STEM)];
  for (let i = 0; i < 3; i++) {
    const d = (k: number) => dice(i, seed, k), a = i / 3 * Math.PI * 2 + d(1), r = 0.075 + 0.05 * d(2), tall = (form === 0 ? 0.40 : form === 1 ? 0.42 : 0.24) * (0.85 + 0.3 * d(3)), [x, z] = [Math.sin(a) * r, Math.cos(a) * r], [tx, tz] = [x * 1.7, z * 1.7 + 0.03];
    parts.push(dressed(taper([[x * 0.4, -0.02, z * 0.4], [x * 1.2, tall * 0.55, z * 1.2], [tx, tall, tz]], () => 0.011, 5, 5), STEM, () => [0.4, 0.3, 0]));
    const seat = new Object3D(); seat.position.set(tx, tall, tz); seat.rotation.set(form === 0 ? 0.1 : 0.62, 0, -tx * 1.6); seat.updateMatrix();
    const bloom: BufferGeometry[] = [];
    if (form === 0) { bloom.push(dressed(lathe([[0.004, -0.008], [0.052, 0.012], [0.070, 0.060], [0.060, 0.108], [0.044, 0.125], [0.040, 0.10], [0.004, 0.045]], 10), PETAL, at => { const k = 0.62 + 0.38 * Math.min(1, at.y / 0.10); return [tint.r * k, tint.g * k, tint.b * k]; })); for (let j = 0; j < 3; j++) { const p = lathe([[0.002, 0.030], [0.020, 0.09], [0.024, 0.125], [0.002, 0.168]], 6).applyMatrix4(new Matrix4().makeTranslation(Math.sin(j * 2.1) * 0.040, 0, Math.cos(j * 2.1) * 0.040)); bloom.push(dressed(p, PETAL, () => [tint.r, tint.g, tint.b])); } }
    else { const many = form === 1 ? 8 : 5, long = form === 1 ? 0.092 : 0.072, w = form === 1 ? 0.058 : 0.080; bloom.push(...Array.from({ length: many }, (_, j) => { const one = sprout(out => { const o = 0, [c, s] = [Math.sin(j / many * Math.PI * 2), Math.cos(j / many * Math.PI * 2)]; [[0, 0.3], [0.45, 0.95], [0.82, 1.0], [1, 0.45]].forEach(([t, k], row) => { for (const u of [-1, 1]) { out.spot.push(c * long * t + s * w * 0.5 * k * u, 0.004 + 0.022 * t * (1 - t) * 4 * (form === 1 ? 0.6 : 0.35) + 0.002 * (j % 2), s * long * t - c * w * 0.5 * k * u); const m = t < 0.4 ? deep : tint; out.tint.push(m.r, m.g, m.b); } if (row < 3) { const k0 = o + row * 2; out.index.push(k0, k0 + 1, k0 + 2, k0 + 1, k0 + 3, k0 + 2); } }); }, PETAL); return one; })); bloom.push(dressed(lathe([[0.002, 0], [0.026, 0.004], [0.022, 0.022], [0.002, 0.028]], 8), PETAL, () => [heart.r, heart.g, heart.b])); }
    parts.push(...bloom.map(one => one.applyMatrix4(seat.matrix)));
  }
  return fuse(parts);
}
const COLOURS = [['#e8423a', '#ffd23a', '#fbf4ea', '#f78db0'], ['#fbf4ea', '#f6a3c4', '#ffb63a', '#e6483f'], ['#6b62d8', '#ffd84a', '#fbf4ea', '#ef7a3a']];
/** 草むら・花・草の芽。場所ごとに、形を 1 つにまとめておく */
export async function meadow(small: boolean) {
  const all = new Group(), own = { dim: { value: new Color() }, lit: { value: new Color() }, snow: { value: 0 } };
  const look = stuff({ own, side: DoubleSide, shaded: 0.8, shiny: 0.4, /* 裏から見た葉も、上を向いた面として光を受ける（裏返すと、真っ黒になる） */ head: 'uniform mat3 normalMatrix;', shine: 'normal = normalize(normalMatrix * vFace);', paint: `metal = 0.0; gloss = 0.24; if (kind == ${BLADE / 2}) { vec3 t = vColor.rgb; vec3 c = mix(dim, lit, clamp(0.10 + 0.80 * t.g + 0.30 * (t.r - 0.5), 0.0, 1.0)); diffuseColor.rgb = mix(c, vec3(0.78, 0.84, 0.90), snow * 0.55 * smoothstep(0.30, 0.95, t.g)); } else if (kind == ${STEM / 2}) { vec3 t = vColor.rgb; diffuseColor.rgb = mix(vec3(0.045, 0.190, 0.050), vec3(0.200, 0.440, 0.105), clamp(0.2 + 0.7 * t.g + 0.3 * (t.r - 0.5), 0.0, 1.0)); }` });
  const tufts = [tuft(1, 8, 0.24), tuft(2, 7, 0.30), tuft(3, 9, 0.19)], flowers = COLOURS.map((row, form) => row.map((hex, i) => flower(form, hex, form * 7 + i))), seat = new Object3D(), long = LAP / PARTS;
  await rest();
  for (let part = 0; part < PARTS; part++) {
    const here: BufferGeometry[] = [], put = (shape: BufferGeometry, x: number, s: number, size: number, turn: number) => { stand(seat, x, s, turn); seat.scale.setScalar(size); seat.updateMatrix(); here.push(shape.clone().applyMatrix4(seat.matrix)); }, tries = small ? 150 : 300;
    for (let i = 0; i < tries; i++) {
      const d = (k: number) => dice(i, part, k), x = (d(1) * 2 - 1) * (SPAN - 3), s = (part + d(2)) * long, at = mapAt(x, s); if (at.path < 0.10 || at.sand > -0.12 || at.river < 0.45) continue;
      const edge = at.path < 0.42 || at.sand > -0.55 || at.river < 1.1, clump = noise(x * 0.42, s * 0.42) > 0.63; if (!edge && !clump && d(3) > 0.16) continue; put(tufts[Math.floor(d(4) * 3)], x, s, 0.8 + 0.5 * d(5), d(6) * 6.28);
    }
    // 花は、同じ色どうしで、4〜6 株ずつ集まって咲く
    for (let bed = 0; bed < 4; bed++) { const d = (k: number) => dice(bed, part + 40, k), x = (d(1) * 2 - 1) * (SPAN - 5), s = (part + d(2)) * long, kind = flowers[Math.floor(d(3) * 3)], hue = kind[Math.floor(d(4) * 4)], other = kind[Math.floor(d(5) * 4)]; for (let i = 0; i < 6; i++) { const e = (k: number) => dice(i, part * 9 + bed, k), u = x + (i % 3 - 1) * 0.62 + (e(1) - 0.5) * 0.22, v = s + (i > 2 ? 0.62 : 0) + (e(2) - 0.5) * 0.22, at = mapAt(u, v), stage = v - GAP * Math.round(v / GAP); if (Math.abs(u) < 5.4 && stage > -4 && stage < 7) continue; if (at.path < 0.25 || at.sand > -0.5 || at.river < 0.8 || e(3) > 0.86) continue; put(e(4) < 0.7 ? hue : other, u, v, 0.95 + 0.25 * e(5), (e(6) - 0.5) * 1.2); } }
    if (here.length) { const one = new Mesh(fuse(here), look); one.receiveShadow = true; all.add(one); } if (part % 2) await rest();
  }
  [...tufts, ...flowers.flat()].forEach(one => one.dispose());
  return { all, set(year: Colours) { own.dim.value.copy(year.turf[0]).multiplyScalar(0.82); own.lit.value.copy(year.turf[1]).multiplyScalar(1.35); own.snow.value = year.snow; }, drop() { all.children.forEach(one => (one as Mesh).geometry.dispose()); look.dispose(); } };
}
