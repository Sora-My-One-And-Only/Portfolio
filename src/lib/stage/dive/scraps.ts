import { type CanvasTexture, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, Euler, Vector3 } from 'three';
import { part } from '../forge';
import { clamp, dice } from '../maths';
import { ink, type KIND, look } from './ink';

const [m, q, e, at, size, gone] = [new Matrix4(), new Quaternion(), new Euler(), new Vector3(), new Vector3(), new Matrix4().makeScale(0, 0, 0)];
/** three の頂点の色は、升ごとの行列と一緒には使えるので、見た目は ink のまま。行列だけを、頂点の計算に足す */
const each = (kind: keyof typeof KIND, bias: number, more: Parameters<typeof look>[0] = {}) => { const skin = look(more); skin.vertexShader = skin.vertexShader.replace('vec4 w = modelMatrix * vec4(p, 1.0);', 'vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0); n = mat3(instanceMatrix) * n;'); return { skin, tint: ink(kind, bias) }; };

/** 着地の土煙：丸いかたまりが、輪になって広がり、ふくらんでは消える */
export function puffs(kind: keyof typeof KIND = 'cloth') {
  const many = 44, { skin, tint } = each(kind, 0.12), one = new InstancedMesh(part(new IcosahedronGeometry(1, 3), tint), skin, many); one.instanceMatrix.setUsage(DynamicDrawUsage); one.frustumCulled = false; one.visible = false;
  let age = 9; const from = new Vector3();
  return {
    one,
    burst(x: number, y: number, z: number) { age = 0; from.set(x, y, z); },
    tick(dt: number) {
      age += dt; one.visible = age < 1.5; if (!one.visible) return;
      for (let i = 0; i < many; i++) {
        const [a, b, c] = [dice(i, 1), dice(i, 2), dice(i, 3)], up = i % 4 === 0, life = 0.75 + 0.70 * c, t = clamp(age / life), out = 1 - (1 - t) ** 3, turn = i / many * Math.PI * 2 + a, far = up ? 0.4 + 0.8 * b : 1.2 + 3.4 * b, big = (up ? 0.62 : 0.50) * (0.6 + 0.8 * a) * Math.sin(Math.sqrt(t) * Math.PI) ** 0.8;
        m.compose(at.set(from.x + Math.cos(turn) * far * out, from.y + (up ? 2.6 * b + 0.8 : 0.35 + 0.5 * c) * out, from.z + Math.sin(turn) * far * out * 0.55), q.identity(), size.setScalar(Math.max(0.0001, big)));
        one.setMatrixAt(i, m);
      }
      one.instanceMatrix.needsUpdate = true;
    },
  };
}

/** 空から降る広報紙。うさぎの印の入った紙が、ひらひら回りながら落ちる */
export function papers(badge: CanvasTexture, many = 46) {
  const { skin, tint } = each('fur', 0.3, { both: true, uniforms: { badge: { value: badge } }, head: 'uniform sampler2D badge;', paint: 'vec2 b = (vUv - vec2(0.5, 0.58)) / vec2(0.62, 0.62 * 0.72) + 0.5; if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0 && texture2D(badge, b).a > 0.5) kind = 0; if (vUv.y > 0.10 && vUv.y < 0.20 && abs(vUv.x - 0.5) < 0.34) kind = 2; k = max(k, 0.5);' });
  const one = new InstancedMesh(part(new PlaneGeometry(0.50, 0.70), tint), skin, many); one.frustumCulled = false; one.visible = false; let age = 99, long = 1; const from = new Vector3();
  return {
    one, get busy() { return age < long; },
    /** from から散らばる。spread は、横に広がる幅 */
    drop(x: number, y: number, z: number, life = 5.5) { age = 0; long = life; from.set(x, y, z); },
    tick(dt: number, spread: number, fall: number) {
      age += dt; one.visible = age < long; if (!one.visible) return;
      for (let i = 0; i < many; i++) {
        const [a, b, c] = [dice(i, 4), dice(i, 5), dice(i, 6)], t = age - a * 0.9; if (t < 0) { one.setMatrixAt(i, gone); continue; }
        const out = 1 - Math.exp(-t * 1.7), sway = Math.sin(t * (1.6 + b) + i);
        m.compose(at.set(from.x + (b - 0.5) * spread * out + sway * 0.35, from.y + (c - 0.35) * 1.6 * out - fall * t * (0.75 + 0.5 * c), from.z + (a - 0.5) * 3 * out), q.setFromEuler(e.set(t * (1.2 + a) + i, t * (0.8 + b * 1.4) + i * 2, sway * 0.7)), size.setScalar(0.8 + 0.5 * c));
        one.setMatrixAt(i, m);
      }
      one.instanceMatrix.needsUpdate = true;
    },
  };
}

/** 落ちていく間、下から上へ流れるもの：細い速度の線と、雲のかたまり */
export function rush() {
  const lines = 46, tufts = 60, a = each('fur', 0.4, { paint: 'k = 0.8;' }), b = each('cloth', 0.16, { move: 'p.y = max(p.y, -0.30); if (position.y < -0.30) n = vec3(0.0, -1.0, 0.2);' }), line = new InstancedMesh(part(new PlaneGeometry(1, 1), a.tint), a.skin, lines), tuft = new InstancedMesh(part(new IcosahedronGeometry(1, 3), b.tint), b.skin, tufts); line.frustumCulled = tuft.frustumCulled = false;
  const wrap = (v: number, long: number) => ((v % long) + long) % long;
  return {
    all: [tuft, line],
    /** wide：画面の半分の幅（m）。speed：落ちる速さ */
    tick(time: number, wide: number, speed: number) {
      for (let i = 0; i < lines; i++) { const [x, r, d] = [dice(i, 7), dice(i, 8), dice(i, 9)], y = wrap(r * 22 + time * speed * (0.8 + d * 0.6), 22) - 11; line.setMatrixAt(i, m.compose(at.set((x * 2 - 1) * wide * 1.15, y, -3 - d * 4), q.identity(), size.set(0.018 + 0.030 * d, 0.7 + 2.6 * r * d, 1))); }
      // 雲：5 つの玉で、ひとかたまり
      for (let i = 0; i < tufts; i++) { const g = Math.floor(i / 6), k = i % 6, [x, r, d] = [dice(g, 11), dice(g, 12), dice(g, 13)], y = wrap(r * 26 + time * speed * 0.42 * (0.7 + 0.5 * d), 26) - 13, big = 0.7 + 0.9 * d; line.instanceMatrix.needsUpdate = true;
        tuft.setMatrixAt(i, m.compose(at.set((x * 2 - 1) * wide * 1.25 + (k - 2.5) * 0.66 * big, y, -7 - d * 3 + (k % 2) * 0.2), q.identity(), size.setScalar(big * [0.46, 0.74, 1.04, 0.90, 0.68, 0.40][(k + g * 5) % 6 === k ? k : 5 - k]))); }
      tuft.instanceMatrix.needsUpdate = true;
    },
  };
}
