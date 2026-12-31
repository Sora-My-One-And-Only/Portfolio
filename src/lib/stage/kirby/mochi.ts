import { Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { clamp, mix } from '../maths';
import { shadowed } from '../doll';
import { fuse, lathe } from '../parts';
import { strip } from '../strip';
import { piece, stitch } from './kit';
import { body, type Fit } from './body';
import type { Hide } from './looks';
import { distance, type Shape, type V3 } from './skin';

/** もちの、いまの様子。体の置き方のほかに、目と耳のこと */
export interface Mood extends Omit<Fit, 'ball' | 'gape'> { /** まばたき（1 で閉じる）・目の見ている向き（右・上） */ shut: number; look: [number, number]; /** 耳の根もとの大きさと、体の動く速さ（m/秒。耳がなびく） */ rush: Vector3; time: number; dt: number }
const JOINTS = 6, /** 耳の長さ（m） */ LONG = 1, /** 垂れて落ち着いた耳の節（右の耳。根もとから見た、外・上・手前） */ REST: V3[] = [[0, 0, 0], [0.165, 0.100, 0.03], [0.325, -0.005, 0.09], [0.395, -0.185, 0.14], [0.415, -0.380, 0.16], [0.405, -0.580, 0.16]];
const ease = (x: number) => x * x * (3 - 2 * x);
/** 1 羽ぶんの、体・目・耳。size は、目と耳の大きさ（1 で、いつものもち） */
export function mochi(looks: Hide, ball: Shape, gape: Shape, small: boolean) {
  const all = new Group(), one = body(), skin = new Mesh(one.shape, looks.skin); skin.frustumCulled = false; skin.castShadow = skin.receiveShadow = true; all.add(skin);
  const button = fuse([piece(lathe([[0, -0.30], [0.80, -0.30], [1, -0.10], [1.0, 0.14], [0.90, 0.27], [0.78, 0.26], [0.66, 0.20], [0, 0.17]], small ? 24 : 36), '#0c0b10', { turn: [Math.PI / 2, 0, 0] }, 0.90), ...[-1, 1].map(s => piece(stitch([-0.27, 0, 0.21], [0.27, 0, 0.21], 0.062, 0.05), '#f6e6cd', { turn: [0, 0, (s * Math.PI) / 4] }, 0.2))]);
  const eyes = [-1, 1].map(() => { const eye = new Group(), seen = shadowed(button, looks.bead); eye.add(seen); all.add(eye); return eye; });
  // 耳：関節 6 つの、たれた帯。前と後ろの 2 枚を合わせて、ふくらんだ袋にする
  const ears = [-1, 1].map(side => {
    const rows = small ? 36 : 56, faces = [strip(rows, 11), strip(rows, 11)], group = faces.map((face, i) => { const seen = new Mesh(face.shape, i ? looks.lining : looks.ear); seen.frustumCulled = false; seen.castShadow = i === 0; seen.receiveShadow = true; all.add(seen); return seen; });
    return { side, faces, group, at: Array.from({ length: JOINTS }, () => new Vector3()), was: Array.from({ length: JOINTS }, () => new Vector3()), born: false };
  });
  const [p, n, up, q, m, right, pull, a, b] = [new Vector3(), new Vector3(), new Vector3(0, 1, 0), new Quaternion(), new Matrix4(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const [c, g, back] = [new Vector3(), new Vector3(), new Matrix4()], fields = new Map<Shape, ReturnType<typeof distance>>();
  /** 耳が、体や含んだ物にめりこまないように、外へ押し出す。正面では、口（絵の映る所）にも掛けない。wide は、耳の幅 */
  function clear(v: Vector3, shape: Shape, to: Matrix4, wide: number) {
    let far = fields.get(shape); if (!far) fields.set(shape, far = distance(shape.wrap)); c.copy(v).applyMatrix4(back); const gap = wide * 0.26, d = far(c.x, c.y, c.z), e = 0.01, { mouth, open } = shape.wrap;
    if (d < gap) { g.set(far(c.x + e, c.y, c.z) - d, far(c.x, c.y + e, c.z) - d, far(c.x, c.y, c.z + e) - d).normalize(); c.addScaledVector(g, gap - d); }
    if (open === 'front' && c.z > 0 && c.y < mouth.at[1] + mouth.half[1] + wide * 0.5) { const side = c.x - mouth.at[0], need = mouth.half[0] + wide * 0.62; if (Math.abs(side) < need) c.x = mix(c.x, mouth.at[0] + (Math.sign(side) || 1) * need, 0.4); }
    v.copy(c).applyMatrix4(to);
  }
  /** 耳の節を、おもりのように動かす。根もとから少し外へ出て、重さで垂れ、体や物に沿う */
  function hang(ear: (typeof ears)[number], root: Vector3, size: number, rush: Vector3, time: number, dt: number, shape: Shape, to: Matrix4, laid?: V3[], hold = 0) {
    const by = laid ? hold : 0, rest = (i: number) => { const l = laid?.[i] ?? REST[i]; return a.set(ear.side * mix(REST[i][0] * size, l[0], by), mix(REST[i][1] * size, l[1], by), mix(REST[i][2] * size, l[2], by)); }, span = laid ? mix(LONG * size, laid.slice(1).reduce((sum, v, i) => sum + Math.hypot(v[0] - laid[i][0], v[1] - laid[i][1], v[2] - laid[i][2]), 0), by) : LONG * size, long = span / (JOINTS - 1); let calm = dt <= 0; back.copy(to).invert();
    if (!ear.born || calm || ear.at[0].distanceTo(root) > 1.6) { ear.at.forEach((v, i) => v.copy(root).add(rest(i))); ear.was.forEach((v, i) => v.copy(ear.at[i])); ear.born = calm = true; }
    if (!calm) for (let i = 1; i < JOINTS; i++) { const v = ear.at[i], w = ear.was[i]; a.copy(v); const keep = Math.exp(-dt * 7.5); v.addScaledVector(b.subVectors(v, w), keep); v.y -= 9 * dt * dt * (0.4 + i * 0.12); v.addScaledVector(rush, -dt * 0.05 * i); v.x += Math.sin(time * 1.7 + i * 0.8 + ear.side) * 0.0006 * i; w.copy(a); }
    // 垂れた形へ、ゆるく引きもどしながら、節の長さを守る。はじめて置くときは、落ち着くまで回す
    for (let k = 0; k < (calm ? 26 : 4); k++) { ear.at[0].copy(root); for (let i = 1; i < JOINTS; i++) { const [v, w] = [ear.at[i], ear.at[i - 1]]; b.copy(root).add(rest(i)); v.lerp(b, i < 2 ? 0.5 : 0.075); if (i > 1) clear(v, shape, to, size * 0.28); a.subVectors(v, w); v.copy(w).addScaledVector(a, long / Math.max(a.length(), 1e-4)); } }
    // 節のあいだを、なめらかな曲線でつなぐ（折れ線のままだと、角が見える）
    const joint = (i: number) => ear.at[clamp(i, 0, JOINTS - 1)], point = (t: number, to: Vector3) => { const f = Math.min(JOINTS - 1.001, clamp(t) * (JOINTS - 1)), i = Math.floor(f), k = f - i, [p0, p1, p2, p3] = [joint(i - 1), joint(i), joint(i + 1), joint(i + 2)], w0 = -1.5 * k * k + 2 * k - 0.5, w1 = 4.5 * k * k - 5 * k, w2 = -4.5 * k * k + 4 * k + 0.5, w3 = 1.5 * k * k - k; return to.set(p0.x * w0 + p1.x * w1 + p2.x * w2 + p3.x * w3, p0.y * w0 + p1.y * w1 + p2.y * w2 + p3.y * w3, p0.z * w0 + p1.z * w1 + p2.z * w2 + p3.z * w3); };
    const tip = Math.min(0.22, (0.20 * size) / span), wide = (t: number) => size * (0.150 + 0.140 * ease(clamp((t - 0.12) / 0.55))) * Math.sqrt(clamp(1 - ((t - 1 + tip) / tip) ** 2 * +(t > 1 - tip))), across = (t: number, to: Vector3) => { point(t, a); return to.set(-a.y, a.x, 0.10 * ear.side); };
    ear.faces.forEach((face, i) => face.bend(root.toArray(), span, point, across, wide, t => (i ? -1 : 1) * size * 0.040 * Math.sqrt(clamp((1 - t) * 4.5)) * (0.7 + 0.3 * clamp(t * 4))));
  }
  return {
    all, one, eyes,
    set(mood: Mood) {
      const { grip, thing, shut, look, rush, time, dt } = mood, hold = clamp((grip - 0.35) / 0.65), part = (from: V3, to: V3) => from.map((v, i) => mix(v, to[i], hold)) as V3, rest = (name: 'eyes' | 'ears') => ball[name].map((v, i) => mix(v, gape[name][i], mood.open)) as V3, [ei, ea, es] = part(rest('eyes'), thing.eyes), [ri, ra, rs] = part(rest('ears'), thing.ears);
      one.fit({ ...mood, ball, gape }); looks.own.under.value.copy(one.under);
      eyes.forEach((eye, i) => { if (hold > 0 && hold < 1) one.seat({ ...mood, ball, gape }, i ? 1 : -1, hold, p, n); else one.spot(ei, (i ? 1 : -1) * ea, p, n); n.x += look[0] * 0.16; n.y += look[1] * 0.16; n.normalize(); right.crossVectors(up, n).normalize(); pull.crossVectors(n, right); m.makeBasis(right, pull, n); eye.quaternion.setFromRotationMatrix(m); eye.position.copy(p).addScaledVector(right, look[0] * es * 0.24).addScaledVector(pull, look[1] * es * 0.24).addScaledVector(n, es * 0.05); looks.own[i ? 'right' : 'left'].value.copy(p).addScaledVector(right, (i ? 1 : -1) * es * 1.75).addScaledVector(pull, -es * 1.75); eye.scale.set(es * (1 + shut * 0.12), es * 1.16 * Math.max(0.10, 1 - shut * 0.9), es * Math.max(0.35, 1 - shut * 0.5)); });
      looks.own.puff.value = es * 1.5; ears.forEach(ear => { one.spot(ri, ear.side * ra, p, n); n.y += 0.55; n.normalize(); p.addScaledVector(n, -0.03 * rs); hang(ear, p, rs, rush, time, dt, hold > 0.5 ? thing : mood.open > 0.5 ? gape : ball, hold > 0.5 ? mood.on : mood.at, thing.wrap.drape, hold); });
    },
    drop() { one.shape.dispose(); button.dispose(); ears.forEach(ear => ear.faces.forEach(face => face.shape.dispose())); },
    q,
  };
}
export type Mochi = ReturnType<typeof mochi>;
