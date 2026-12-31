import { BufferAttribute, BufferGeometry, Color, Vector3, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { fuse, taper } from '../parts';
import { dress, per, undress, worn } from '../skins';
import { DoubleSide, stuff } from '../stuff';
import { TRIPLANAR } from '../triplanar';
import type { Colours } from './days';

/** 葉の種類（部品の metal に 2 倍して足す）。色は、季節ごとに変わる：丸い木 2 種・針葉樹（1 年じゅう、ほぼ同じ緑）・やし・低い茂み */
export const LEAF = { round: 0, also: 1, cedar: 2, palm: 3, bush: 4 } as const;
/** 葉をかぶせる、丸いかたまり（真ん中と、横・縦・奥の半径） */
type Blob = [at: Vector3Tuple, size: Vector3Tuple];
interface Coat { kind: number; long: number; wide: number; /** 先の浮き上がり（1 で、葉の長さぶん） */ lift: number; /** どこまで下へ葉を付けるか（度。90 が真横） */ down: number; /** うしろ側は見えないので、ここより奥の葉は作らない */ back: number; seed: number; /** 段の詰まり具合（1 より小さいほど、重なる） */ step?: number }

/** 丸いかたまりに、瓦のように、葉を上から重ねてかぶせる。色の赤は葉ごとの濃さ・緑は先に近いほど大きい・青は、下のほうの陰り */
export function crown(blobs: Blob[], { kind, long, wide, lift, down, back, seed, step = 0.50 }: Coat) {
  const spot: number[] = [], puff: number[] = [], tint: number[] = [], index: number[] = [], low = Math.min(...blobs.map(([a, b]) => a[1] - b[1])), high = Math.max(...blobs.map(([a, b]) => a[1] + b[1])), [n, along, side, root, p] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const inside = (q: Vector3, own: number, much: number) => blobs.some(([a, b], i) => i !== own && Math.hypot((q.x - a[0]) / b[0], (q.y - a[1]) / b[1], (q.z - a[2]) / b[2]) < much);
  blobs.forEach(([mid, size], own) => {
    const r = (size[0] + size[1] + size[2]) / 3, rows = Math.max(2, Math.round((down * Math.PI) / 180 / ((step * long) / r)));
    for (let j = 0; j <= rows; j++) {
      const f = 0.06 + (j / rows) * ((down * Math.PI) / 180 - 0.06), many = Math.max(3, Math.round((Math.PI * 2 * Math.sin(f) * r) / (wide * 0.80)));
      for (let i = 0; i < many; i++) {
        const d = (salt: number) => dice(i + own * 31, j, seed + salt), a = ((i + (j % 2) * 0.5 + (d(1) - 0.5) * 0.5) / many) * Math.PI * 2, tilt = f + (d(2) - 0.5) * 0.10; n.set(Math.sin(tilt) * Math.sin(a), Math.cos(tilt), Math.sin(tilt) * Math.cos(a)); if (n.z < back) continue;
        root.set(mid[0] + n.x * size[0], mid[1] + n.y * size[1], mid[2] + n.z * size[2]); if (inside(root, own, 0.93)) continue; n.set(n.x / size[0], n.y / size[1], n.z / size[2]).normalize();
        along.set(Math.cos(f) * Math.sin(a), -Math.sin(f), Math.cos(f) * Math.cos(a)); side.crossVectors(along, n).normalize(); along.applyAxisAngle(n, (d(3) - 0.5) * 0.7); side.crossVectors(along, n).normalize();
        const l = long * (0.82 + 0.36 * d(4)), w = wide * (0.85 + 0.3 * d(5)), tone = d(6), shade = Math.min(1, Math.max(0, (root.y - low) / (high - low))) * 0.6 + 0.4 * Math.min(1, Math.max(0, n.y * 0.5 + 0.5)), o = spot.length / 3, rise = lift * (0.7 + 0.6 * d(7));
        // 葉：根もと 2 点・まんなか 2 段（中央の筋が高い）・先 1 点
        const put = (v: number, u: number, high_: number) => { p.copy(root).addScaledVector(along, (v - 0.30) * l).addScaledVector(side, u * w * 0.5).addScaledVector(n, high_ * w + rise * l * v * v); spot.push(p.x, p.y, p.z); puff.push(n.x, n.y, n.z); tint.push(tone, v, shade); };
        put(0, -0.42, 0); put(0, 0.42, 0); put(0.36, -1, 0.02); put(0.36, 0, 0.20); put(0.36, 1, 0.02); put(0.76, -0.76, 0.02); put(0.76, 0, 0.16); put(0.76, 0.76, 0.02); put(1.06, 0, -0.02);
        index.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 1, o + 4, o + 3, o + 2, o + 3, o + 6, o + 2, o + 6, o + 5, o + 3, o + 4, o + 7, o + 3, o + 7, o + 6, o + 5, o + 6, o + 8, o + 6, o + 7, o + 8);
      }
    }
    // 葉のすき間から向こうが見えないように、中に、暗い玉を入れておく
    const o = spot.length / 3, [ring, tall] = [12, 7]; for (let j = 0; j <= tall; j++) for (let i = 0; i < ring; i++) { const f = (j / tall) * Math.PI, a = (i / ring) * Math.PI * 2; n.set(Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a)); spot.push(mid[0] + n.x * size[0] * 0.90, mid[1] + n.y * size[1] * 0.90, mid[2] + n.z * size[2] * 0.90); puff.push(n.x, n.y, n.z); tint.push(0.2, 0.0, 0.10); if (j < tall) { const [q, s] = [o + j * ring + i, o + j * ring + ((i + 1) % ring)]; index.push(q, q + ring, s, s, q + ring, s + ring); } }
  });
  const one = new BufferGeometry(), many = spot.length / 3, uv = new Float32Array(many * 2); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals();
  // 面の向きは、葉 1 枚ずつの向きより、かたまりの丸みを大事にする（1 枚ずつ光らせると、ざらついて見える）
  const made = one.getAttribute('normal'); for (let i = 0; i < many; i++) { p.set(made.getX(i), made.getY(i), made.getZ(i)); n.set(puff[i * 3], puff[i * 3 + 1], puff[i * 3 + 2]); if (p.dot(n) < 0) p.negate(); p.lerp(n, 0.52).normalize(); made.setXYZ(i, p.x, p.y, p.z); uv.set([0.28, kind * 2], i * 2); }
  one.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); one.setAttribute('uv', new BufferAttribute(uv, 2)); return one;
}
const plain = (shape: BufferGeometry, tone: (at: Vector3) => number = () => 1) => { const p = shape.getAttribute('position'), many = p.count, paint = new Float32Array(many * 3), uv = new Float32Array(many * 2), at = new Vector3(); for (let i = 0; i < many; i++) { const t = tone(at.fromBufferAttribute(p, i)); paint.set([t, t, t], i * 3); uv.set([0.16, 0], i * 2); } shape.setAttribute('color', new BufferAttribute(paint, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); return shape; };
/** 幹：根もとが広がり、上で 2 つに分かれる。上のほうは、葉の陰 */
export function trunk(tall: number, thick: number, seed: number, fork = true) {
  const d = (k: number) => dice(seed, k, 5) - 0.5, bend = d(1) * 0.24, flare = (t: number) => thick * (1.0 + 1.15 * (1 - t) ** 7 + 0.05 * Math.sin(t * 9 + seed)) * (1 - 0.22 * t), parts = [taper([[0, -0.12, 0], [bend * 0.3, tall * 0.35, 0.02], [bend, tall * 0.72, 0], [bend * 0.8, tall, 0]], flare, 14, 12)];
  if (fork) parts.push(taper([[bend * 0.7, tall * 0.55, 0], [bend - 0.34, tall * 0.86, 0.10], [bend - 0.56, tall * 1.12, 0.12]], t => thick * 0.52 * (1 - 0.45 * t), 8, 8), taper([[bend * 0.8, tall * 0.62, 0], [bend + 0.32, tall * 0.92, 0.12], [bend + 0.54, tall * 1.18, 0.14]], t => thick * 0.48 * (1 - 0.45 * t), 8, 8));
  // 根：3 本、地面へ広がる
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + d(i + 3) * 0.6, [c, s] = [Math.sin(a), Math.cos(a)]; parts.push(taper([[c * thick * 0.6, 0.26, s * thick * 0.6], [c * thick * 1.5, 0.05, s * thick * 1.5], [c * thick * 2.4, -0.07, s * thick * 2.4]], t => thick * 0.44 * (1 - 0.62 * t), 7, 7)); }
  return plain(fuse(parts), at => 0.52 + 0.48 * Math.min(1, Math.max(0, (tall * 1.02 - at.y) / (tall * 0.62))));
}
/** 木と茂みの材料。1 年の色を、毎コマ書きかえる */
export async function greens(small: boolean) {
  const bark = await dress('bark-oak', 0.17, small ? 4 : 8), pairs = Array.from({ length: 5 }, () => [new Color(), new Color()]);
  const own = { snow: { value: 0 }, dim0: { value: pairs[0][0] }, lit0: { value: pairs[0][1] }, dim1: { value: pairs[1][0] }, lit1: { value: pairs[1][1] }, dim2: { value: pairs[2][0] }, lit2: { value: pairs[2][1] }, dim3: { value: pairs[3][0] }, lit3: { value: pairs[3][1] }, dim4: { value: pairs[4][0] }, lit4: { value: pairs[4][1] } };
  const leaf = stuff({ own, side: DoubleSide, shaded: 0.80, shiny: 0.5, paint: `metal = 0.0; vec3 t = vColor.rgb; vec3 a = kind == 0 ? dim0 : kind == 1 ? dim1 : kind == 2 ? dim2 : kind == 3 ? dim3 : dim4, b = kind == 0 ? lit0 : kind == 1 ? lit1 : kind == 2 ? lit2 : kind == 3 ? lit3 : lit4; float up = normalize(vFace).y;
float k = clamp(0.04 + 0.46 * smoothstep(0.05, 0.95, t.g) + 0.30 * t.b + 0.34 * (t.r - 0.5) + 0.16 * up, 0.0, 1.0); vec3 c = mix(a, b, k) * mix(0.50, 1.05, smoothstep(0.02, 0.62, t.b * 0.7 + t.g * 0.30)); float thick = snow * smoothstep(0.16, 0.42, up * 0.62 + 0.20 * t.g + 0.24 * (n3(vWorld * vec3(1.6, 0.0, 0.0) + vSpot * 1.9) - 0.5) + (kind == 3 ? -0.5 : 0.0)); c = mix(c, vec3(0.775, 0.835, 0.915) * (0.90 + 0.12 * t.g), thick); gloss = mix(0.30, 0.18, thick); diffuseColor.rgb = c;`,
    // 葉は、うしろから日が差すと、うっすら透ける
    shine: 'float through = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0); lit += diffuseColor.rgb * 0.10 * through;' });
  const wood = stuff({ own: { ...worn('bark', bark), snow: own.snow }, shiny: 0.4, head: TRIPLANAR, paint: `metal = 0.0; gloss = 0.10; vec3 w = weigh(normalize(vFace), 5.0); vec3 q = vSpot * vec3(1.0, 1.0, 1.0); diffuseColor.rgb = around(barkArt, q, dFdx(vSpot), dFdy(vSpot), w, ${per(bark)} * 1.5) * ${bark.gain.toFixed(3)} * vec3(1.10, 0.98, 0.84) * vColor.r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.77, 0.83, 0.91), snow * smoothstep(0.62, 0.85, normalize(vFace).y + 0.22 * n3(vSpot * 5.0)));`,
    lean: `aroundBend(barkNor, vSpot, dFdx(vSpot), dFdy(vSpot), weigh(normalize(vFace), 5.0), ${per(bark)} * 1.5) * 1.3` });
  return {
    leaf, wood, own,
    set(year: Colours) { own.snow.value = year.snow; pairs[0].forEach((c, i) => c.copy(year.leaf[i])); pairs[1].forEach((c, i) => c.copy(year.also[i])); pairs[2][0].set('#1f5a40').lerp(year.leaf[0], 0.12); pairs[2][1].set('#4d9a58').lerp(year.leaf[1], 0.10); pairs[3][0].set('#2f7f4a'); pairs[3][1].set('#8ccb58'); pairs[4][0].copy(year.leaf[0]).lerp(pairs[2][0], 0.5); pairs[4][1].copy(year.leaf[1]).lerp(pairs[2][1], 0.4); },
    drop() { leaf.dispose(); wood.dispose(); undress({ bark }); },
  };
}
export type Greens = Awaited<ReturnType<typeof greens>>;
