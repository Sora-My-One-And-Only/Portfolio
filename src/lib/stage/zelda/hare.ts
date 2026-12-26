import { CapsuleGeometry, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, BoxGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { part, weld } from '../forge';
import { strip } from '../strip';
import { clamp, mix, ramp } from './land';
import { OWN, toon } from './look';

const [SAND, PALE, INK, TEAL, DEEP, CREAM] = ['#d9c08c', '#efdfb4', '#2a2b20', '#2f8c8d', '#1c5a62', '#f3e9c4'];
const [ROWS, COLS] = [18, 5];

export interface Pose {
  /** 飛ぶ・すわる・腕を伸ばす・高くかかげる（どれも 0〜1） */
  fly: number; sit: number; hold: number; raise: number;
  /** 首の向き（右が正）と、上を見る角度、曲がるときの傾き */
  look: number; up: number; bank: number;
  /** 倒れる（0〜1） */
  drop: number;
}
export const still = (): Pose => ({ fly: 0, sit: 0, hold: 0, raise: 0, look: 0, up: 0, bank: 0, drop: 0 });

/** 標志と同じ、布のうさぎ。前は -z、足もとが原点。長い両耳をつかんで広げると、滑空の布になる */
export function hare(size = 1) {
  const all = new Group(), lean = new Group(), torso = new Group(), head = new Group(), arms = [new Group(), new Group()], legs = [new Group(), new Group()], cloth = toon({ soft: 0.12, glow: OWN });
  const ball = (r: number) => new SphereGeometry(r, 22, 16);
  const profile = [[0, 0], [0.11, 0.004], [0.175, 0.05], [0.19, 0.12], [0.17, 0.22], [0.135, 0.32], [0.105, 0.40], [0, 0.43]].map(([x, y]) => new Vector2(x, y));
  torso.add(new Mesh(weld([
    part(new LatheGeometry(profile, 22), (_, y) => new Color(SAND).lerp(new Color('#b99c68'), clamp((0.12 - y) * 5) * 0.5)),
    part(ball(0.066), PALE, { at: [0, 0.08, 0.185] }),
    part(new TorusGeometry(0.118, 0.045, 10, 24).rotateX(Math.PI / 2), TEAL, { at: [0, 0.385, 0], size: [1, 0.9, 1] }), part(new SphereGeometry(0.05, 10, 8), DEEP, { at: [-0.07, 0.36, 0.115] }),
    // 帯と、腰にさげた石板
    part(new TorusGeometry(0.186, 0.014, 6, 26).rotateX(Math.PI / 2 - 0.12), '#5a4630', { at: [0, 0.13, 0] }), part(new BoxGeometry(0.105, 0.15, 0.022), '#2c2f36', { at: [0.155, 0.11, 0.105], turn: [0.1, 0.95, 0.12] }), part(new BoxGeometry(0.07, 0.10, 0.026), '#7fe0ee', { at: [0.157, 0.11, 0.107], turn: [0.1, 0.95, 0.12] }),
  ]), cloth));
  head.add(new Mesh(weld([
    part(ball(0.245), SAND, { size: [1.04, 0.96, 0.98] }), part(ball(0.03), '#8b6a48', { at: [0, -0.035, -0.236], size: [1.3, 0.8, 0.7] }),
    ...[-1, 1].flatMap(s => [part(new CylinderGeometry(0.056, 0.056, 0.022, 18).rotateX(Math.PI / 2), INK, { at: [s * 0.098, 0.028, -0.214], turn: [0, s * -0.42, 0] }), ...[-1, 1].map(k => part(new BoxGeometry(0.074, 0.013, 0.012), CREAM, { at: [s * 0.103, 0.028, -0.227], turn: [0, s * -0.42, k * 0.785] }))]),
    // うしろの縫い目
    ...Array.from({ length: 9 }, (_, i) => { const a = 0.35 + i * 0.26; return part(new BoxGeometry(0.052, 0.009, 0.012), '#8a6c40', { at: [0, Math.cos(a) * 0.236, Math.sin(a) * 0.241], turn: [a - Math.PI / 2, 0, (i % 2 ? 1 : -1) * 0.5] }); }),
  ]), cloth));
  arms.forEach((arm, i) => { const s = i ? 1 : -1; arm.position.set(s * 0.118, 0.345, 0); arm.add(new Mesh(weld([part(new CapsuleGeometry(0.044, 0.17, 6, 12), SAND, { at: [0, -0.12, 0] }), part(ball(0.056), PALE, { at: [0, -0.245, 0] }), part(new TorusGeometry(0.046, 0.013, 6, 14).rotateX(Math.PI / 2), TEAL, { at: [0, -0.20, 0] })]), cloth)); });
  legs.forEach((leg, i) => { const s = i ? 1 : -1; leg.position.set(s * 0.088, 0.32, 0); leg.add(new Mesh(weld([part(new CapsuleGeometry(0.056, 0.16, 6, 12), SAND, { at: [0, -0.13, 0] }), part(ball(0.066), '#7b5b3a', { at: [0, -0.262, -0.026], size: [0.95, 0.85, 1.4] }), part(new CylinderGeometry(0.066, 0.061, 0.07, 14), '#8d6b45', { at: [0, -0.205, 0] })]), cloth)); });
  // 耳：裏地は、緑と生成りのぎざぎざ。広げると、滑空の布の模様になる
  const wing = toon({ side: DoubleSide, soft: 0.2, glow: OWN, paint: `
    float v = abs(vUv.x - 0.5) * 2.0, zig = abs(fract(vUv.y * 5.0) * 2.0 - 1.0), px = fwidth(v) * 0.8 + 0.002;
    vec3 leaf = vec3(0.115, 0.205, 0.035), cream = vec3(0.88, 0.80, 0.52), hem = vec3(0.70, 0.52, 0.26);
    base = mix(cream, leaf, smoothstep(-px, px, zig * 0.78 - v * 0.86 + 0.03)); base = mix(base, cream, smoothstep(px, -px, abs(v - 0.06) - 0.035) * step(0.12, zig));
    base = mix(base, hem, smoothstep(0.80 - px, 0.80 + px, v)); base = mix(base, hem, smoothstep(0.94, 0.96, vUv.y));` });
  const ears = [strip(ROWS, COLS), strip(ROWS, COLS)], tail = strip(12, 3), scarf = toon({ side: DoubleSide, soft: 0.2, glow: OWN, paint: `base = mix(vec3(0.028, 0.26, 0.265), vec3(0.010, 0.10, 0.125), step(0.86, vUv.y) + 0.35 * step(0.80, abs(vUv.x - 0.5) * 2.0));` });
  ears.forEach(ear => { const one = new Mesh(ear.shape, wing); one.frustumCulled = false; head.add(one); });
  const flow = new Mesh(tail.shape, scarf); flow.frustumCulled = false; torso.add(flow);
  head.position.y = 0.60; torso.position.y = 0.27; torso.add(...arms); torso.add(head); lean.add(torso, ...legs); all.add(lean); all.scale.setScalar(size);
  all.traverse(one => one.layers.enable(1));

  const [wind, tmp] = [new Vector3(), new Vector3()];
  return {
    all, head, hand: arms[1],
    /** 姿勢を決める。breeze は、体から見た風の向き（世界の向きで渡す） */
    pose(p: Pose, time: number, breeze: [number, number]) {
      const { fly, sit, hold, raise } = p, breath = Math.sin(time * 1.7) * (1 - fly);
      const turn = all.rotation.y;
      // 世界の風を、体の向きから見た風に直す
      wind.set(Math.cos(turn) * breeze[0] - Math.sin(turn) * breeze[1], 0, Math.sin(turn) * breeze[0] + Math.cos(turn) * breeze[1]).normalize();
      lean.rotation.set(-0.42 * fly + 1.5 * p.drop, 0, -p.bank * fly + 0.012 * breath); lean.position.y = -0.235 * sit + 0.09 * p.drop;
      torso.rotation.x = -0.10 * sit + 0.05 * hold; torso.scale.y = 1 + 0.012 * breath;
      head.rotation.set(0.10 * breath * 0.3 + p.up + 0.34 * fly - 0.10 * raise, -p.look, 0.05 * Math.sin(time * 0.9) * (1 - fly));
      legs.forEach((leg, i) => { const s = i ? 1 : -1, kick = Math.sin(time * 2.1 + i * 1.8) * 0.10 * fly; leg.rotation.set(1.42 * sit - 0.32 * fly + kick, 0, s * (0.05 + 0.22 * sit + 0.03 * fly)); });
      arms.forEach((arm, i) => { const s = i ? 1 : -1, reach = i ? 1 : 0.86; arm.rotation.set(mix(mix(mix(0.06 + 0.02 * breath, 0.72, sit), 1.52 * reach, hold), Math.PI, Math.max(fly, raise)), 0, s * mix(mix(0.24, 0.10, Math.max(sit, hold)), fly > raise ? 0.86 : 0.20, Math.max(fly, raise))); });
      ears.forEach((ear, i) => {
        const s = i ? 1 : -1, wave = (t: number) => Math.sin(time * (2.6 + fly * 5) - t * 4.6 + i * 0.7);
        ear.bend([s * 0.115, 0.195, 0.01], mix(0.88, 1.12, fly), (t, out) => {
          // ふだん：少し持ち上がってから、風のほうへ流れて垂れる
          const k = ramp(0, 0.46, t); tmp.set(s * 0.62, 1, 0.12).lerp(tmp.clone().set(wind.x * 1.05 + s * 0.16, -0.62 + 0.20 * wave(t), wind.z * 1.05), k);
          // 滑空：両側へ張って、先が少し下がる
          out.copy(tmp).lerp(tmp.set(s, 0.30 - t * 0.62 + 0.035 * wave(t), 0.10 - t * 0.10), fly);
        }, (_, out) => { out.set(0, 1, -0.25).lerp(tmp.set(0, 0.10, 1), fly); }, t => {
          const round = t > 0.86 ? Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.142) ** 2)) : 1;
          return round * mix(0.10 + 0.15 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62), 0.13 + 0.33 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5) - 0.07 * t, fly);
        }, t => (0.012 + 0.085 * fly * Math.sin(Math.min(1, t * 2) * 1.57)) * (t > 0.95 ? 0.2 : 1));
      });
      tail.bend([-0.075, 0.375, 0.125], 0.52, (t, out) => { out.set(wind.x * 1.1 - 0.1, -0.55 + 0.16 * Math.sin(time * 4.2 - t * 5), wind.z * 1.1 + 0.25).lerp(tmp.set(0.08 * Math.sin(time * 6 - t * 6), -0.10 + 0.14 * Math.sin(time * 7 - t * 7), 1), fly); if (t < 0.14) out.y = Math.min(out.y, -0.2); }, (_, out) => { out.set(wind.z, 0.25, -wind.x).lerp(tmp.set(1, 0.2, 0), fly); }, t => 0.075 + 0.035 * t, () => 0.006);
    },
  };
}
export type Hare = ReturnType<typeof hare>;
