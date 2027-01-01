import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { part, weld } from '../forge';
import { dice, type grove } from './land';
import { toon } from './look';
import { WIND } from './meadow';

/** 葉のかたまり：いくつかの丸い塊の表面に、本物の葉を 1 枚ずつ並べる。明暗は、葉の向きでなく、塊の丸みで付ける */
function crown(leaves: number, big: number, seed: number) {
  const balls = Array.from({ length: 7 }, (_, i) => i ? { x: Math.cos(i * 1.047 + seed) * 0.30, y: 0.62 + (dice(i, 1, seed) - 0.35) * 0.30, z: Math.sin(i * 1.047 + seed) * 0.30, r: 0.24 + dice(i, 2, seed) * 0.08 } : { x: 0, y: 0.80, z: 0, r: 0.30 });
  const spot = new Float32Array(leaves * 12), normal = new Float32Array(leaves * 12), tint = new Float32Array(leaves * 12), index: number[] = [], [n, a, b, p, mid] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()], c = new Color();
  for (let i = 0; i < leaves; i++) {
    const ball = balls[Math.floor(dice(i, 3, seed) * balls.length)], az = dice(i, 4, seed) * 6.283, up = 1 - dice(i, 5, seed) * 1.62, flat = Math.sqrt(Math.max(0, 1 - up * up));
    n.set(Math.cos(az) * flat, up, Math.sin(az) * flat);
    mid.set(ball.x, ball.y, ball.z).addScaledVector(n, ball.r * (0.80 + 0.26 * dice(i, 6, seed)));
    // 葉は、垂れながら、外を向く
    a.set(-n.z, 0.35 * (dice(i, 7, seed) - 0.5), n.x).normalize(); b.crossVectors(n, a).multiplyScalar(-1).add(p.set(0, -0.5, 0)).addScaledVector(n, 0.5 * (dice(i, 8, seed) - 0.2)).normalize();
    const s = big * (0.7 + 0.6 * dice(i, 9, seed)), corner = [[0, 1.25], [0.52, 0.1], [0, -0.8], [-0.52, 0.1]];
    const shade = 0.72 + 0.28 * Math.min(1, Math.max(0, (mid.y - 0.35) / 0.6)) + 0.16 * (dice(i, 10, seed) - 0.5);
    c.set('#74ad4e').lerp(new Color('#bcd466'), dice(i, 11, seed) * 0.45).multiplyScalar(shade);
    corner.forEach(([u, v], k) => { const o = (i * 4 + k) * 3; p.copy(mid).addScaledVector(a, u * s).addScaledVector(b, v * s); spot.set([p.x, p.y, p.z], o); normal.set([n.x, n.y, n.z], o); tint.set([c.r, c.g, c.b], o); });
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const one = new BufferGeometry();
  one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('normal', new BufferAttribute(normal, 3)); one.setAttribute('color', new BufferAttribute(tint, 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(leaves * 8), 2)); one.setIndex(index);
  return one;
}

/** 木立。近くの木は葉を細かく、遠くの木は、大きな葉を少しだけ */
export function wood(trees: ReturnType<typeof grove>, light: boolean, lite = false) {
  const bark = '#7a624c', trunk = weld([part(new CylinderGeometry(0.030, 0.060, 0.62, 7), bark, { at: [0, 0.29, 0], turn: [0, 0, 0.05] }), ...[0, 1, 2].map(i => part(new CylinderGeometry(0.012, 0.024, 0.36, 5), bark, { at: [Math.cos(i * 2.1) * 0.10, 0.60, Math.sin(i * 2.1) * 0.10], turn: [Math.sin(i * 2.1) * 0.62, 0, -Math.cos(i * 2.1) * 0.62] }))]);
  const sway = `vec4 foot = m * vec4(0.0, 0.0, 0.0, 1.0); float g = gust(foot.xz); p.x += (g - 0.4) * 0.05 * p.y * p.y + 0.006 * sin(time * 2.6 + p.y * 17.0 + p.x * 23.0); p.z += 0.02 * (g - 0.4) * p.y * p.y;`;
  const leaf = toon({ side: DoubleSide, soft: 0.13, sway, head: WIND, paint: 'n = normalize(vN);' }), barkLook = toon({ soft: 0.12 });
  const [m, q, up, c] = [new Matrix4(), new Quaternion(), new Vector3(0, 1, 0), new Color()], groups = [trees.filter(t => t.near), trees.filter(t => !t.near)];
  return groups.flatMap((list, k) => [crown(lite ? (k ? 110 : 240) : k ? 240 : light ? 460 : 1500, lite ? (k ? 0.155 : 0.088) : k ? 0.115 : light ? 0.066 : 0.042, 5 + k), trunk].map((shape, kind) => {
    const mesh = new InstancedMesh(shape, kind ? barkLook : leaf, list.length);
    list.forEach((t, i) => { const s = t.big * (0.9 + 0.2 * dice(i, 5, 41)); mesh.setMatrixAt(i, m.compose(new Vector3(t.x, t.y - 0.1, t.z), q.setFromAxisAngle(up, dice(i, 4, 41) * 6.283), new Vector3(s * 1.12, s, s * 1.12))); mesh.setColorAt(i, c.setHSL(0, 0, 0.90 + 0.16 * dice(i, 6, 41))); });
    mesh.computeBoundingSphere();
    if (!k) mesh.layers.enable(1);
    return mesh;
  }));
}
