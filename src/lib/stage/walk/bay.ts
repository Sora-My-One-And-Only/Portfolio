import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { dice, fbm, ramp } from '../maths';
import { rooted } from './heath';
import { dress } from './paint';
import { named, type Soils } from './soil';
import { farGum, foliage } from './woods';

/** 湾のむこうの岬：真ん中の x・z、東西と南北の長さ、高さ（m）、乱数の種、道から見える側（東・南）、木の数 */
const HILLS: [number, number, number, number, number, number, number, number, number][] = [[-150, -330, 200, 76, 44, 2, 0, 1, 210], [-262, -52, 130, 60, 24, 7, 1, 0, 130], [-300, -330, 220, 90, 58, 11, 0, 1, 210]];
const c = new Color(), seat = new Object3D();

/** 升目ごとに 1 つずつ置いた点を頂上にした、まるい岩の高さ（0〜1） */
function dome(x: number, z: number, seed: number) {
  const [i, j] = [Math.floor(x), Math.floor(z)]; let near = 9;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near = Math.min(near, Math.hypot(i + a + 0.15 + dice(i + a, j + b, seed) * 0.7 - x, j + b + 0.15 + dice(i + a, j + b, seed + 1) * 0.7 - z) / (0.72 + dice(i + a, j + b, seed + 2) * 0.34));
  return Math.sqrt(Math.max(0, 1 - near * near));
}
/** 湾のむこうの岬。花こう岩のまるい丘に、ユーカリがまばらに立つ */
export function bay(soil: Soils) {
  const into = new Group(), shape = farGum(), leaf = foliage(), [rock, pale, scrub] = ['#8f8275', '#c2b5a1', '#6f7748'].map(one => new Color(one)), [nx, nz] = [124, 40];
  const stone = dress(new MeshLambertMaterial({ vertexColors: true }), 'bay', `
// 近くの大石と同じ花こう岩を、ずっと大きく写す：割れ目が、丘を走る長い筋に見える
vec2 q = vec2(at.x * 0.8 - at.z, at.y * 1.1) / 38.0; tone = vColor.rgb * mix(vec3(0.5), texture2D(rockArt, q).rgb, 0.85) * (1.10 + 1.15 * smoothstep(0.05, 0.65, texture2D(rockMat, q).b));`, '', soil.pick('rock'), named('rock'));
  for (const [x, z, wide, deep, high, seed, east, south, many] of HILLS) {
    const rise = (u: number, v: number) => (0.55 + 0.45 * fbm(u * 1.7 + seed, 1.3, 3, seed)) * (1 - Math.abs(u) ** 2.4) * (1 - Math.abs(v) ** 1.7), at = (u: number, v: number) => high * rise(u, v) * (0.74 + 0.26 * dome(u * wide / 46, v * deep / 46, seed)) - 0.8, green = (u: number, v: number) => fbm(u * wide / 44 + seed * 3, v * deep / 44, 3, seed + 3);
    const spot: number[] = [], paint: number[] = [], index: number[] = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const [u, v] = [i / nx * 2 - 1, j / nz * 2 - 1], lush = green(u, v), up = rise(u, v); spot.push(x + u * wide / 2, at(u, v), z + v * deep / 2);
      c.copy(rock).lerp(pale, ramp(0.38, 0.66, fbm(u * wide * 0.09, v * deep * 0.09, 3, seed + 9))).lerp(scrub, ramp(0.44, 0.58, lush) * ramp(0.06, 0.18, up) * 0.8); paint.push(c.r, c.g, c.b);
      if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const hill = new BufferGeometry(); hill.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); hill.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); hill.setIndex(index); hill.computeVertexNormals(); into.add(new Mesh(hill, stone));
    // 木は、道から見える側と、尾根にだけ立てる。茂みの濃い所へ寄せる
    const wood = new InstancedMesh(shape, leaf, many); let n = 0;
    for (let i = 0; i < many * 12 && n < many; i++) {
      const u = dice(i, 1, seed + 20) * (east ? 1.2 : 2) - (east ? 0.2 : 1), v = dice(i, 2, seed + 20) * (south ? 1.2 : 2) - (south ? 0.2 : 1); if (rise(u, v) < 0.12 || dice(i, 3, seed + 20) > ramp(0.36, 0.60, green(u, v)) + 0.05) continue;
      const r = 2.3 + dice(i, 4, seed + 20) * 2.3; seat.position.set(x + u * wide / 2, at(u, v) - 0.5, z + v * deep / 2); seat.rotation.set(0, dice(i, 5, seed + 20) * 6.28, 0); seat.scale.set(r, r * (0.85 + dice(i, 6, seed + 20) * 0.5), r); seat.updateMatrix(); wood.setMatrixAt(n, seat.matrix); wood.setColorAt(n++, c.setHSL(0.14 + dice(i, 7, seed + 20) * 0.10, 0.10, 0.44 + dice(i, 8, seed + 20) * 0.16).multiplyScalar(2));
    }
    wood.count = n; into.add(wood);
  }
  into.traverse(one => { one.matrixAutoUpdate = false; });
  return rooted(into);
}
