import { Group, Mesh, Vector3 } from 'three';
import { strip } from '../strip';
import { mix, ramp } from './land';
import { OWN, toon } from './look';
import type { Pieces } from './pieces';
import { canvas, GRAINED, HEWN } from './surface';
import { forged, leather, linen, plain, yarn } from './wear';

export interface Pose {
  /** 飛ぶ・すわる・腕を伸ばす・高くかかげる（どれも 0〜1） */
  fly: number; sit: number; hold: number; raise: number;
  /** 首の向き（右が正）と、上を見る角度、曲がるときの傾き */
  look: number; up: number; bank: number;
  /** 倒れる（0〜1） */
  drop: number;
}
export const still = (): Pose => ({ fly: 0, sit: 0, hold: 0, raise: 0, look: 0, up: 0, bank: 0, drop: 0 });

const [ROWS, COLS] = [20, 9];

/** 耳の布：裏地は、緑と生成りのぎざぎざ。広げると、滑空の布の模様になる。縁は折り返して、糸で縫ってある */
const wing = () => toon({ soft: 0.2, glow: OWN, uniforms: { hewnArt: canvas }, lib: HEWN + GRAINED, paint: `
  vec3 way = n; vec2 art = grained(vUv * vec2(0.62, 2.25), at, way, 0.3); n = way;
  float v = abs(vUv.x - 0.5) * 2.0, zig = abs(fract(vUv.y * 5.0) * 2.0 - 1.0), px = fwidth(v) * 0.8 + 0.002;
  vec3 leaf = vec3(0.115, 0.205, 0.035), cream = vec3(0.80, 0.71, 0.45), hem = vec3(0.70, 0.52, 0.26);
  base = mix(cream, leaf, smoothstep(-px, px, zig * 0.78 - v * 0.86 + 0.03)); base = mix(base, cream, smoothstep(px, -px, abs(v - 0.06) - 0.035) * step(0.12, zig));
  base = mix(base, hem, smoothstep(0.80 - px, 0.80 + px, v)); base = mix(base, hem, smoothstep(0.94, 0.96, vUv.y));
  base = mix(base, vec3(0.245, 0.150, 0.055), smoothstep(px, -px, abs(v - 0.885) - 0.020) * smoothstep(0.17, 0.25, abs(fract(vUv.y * 21.0) - 0.5)) * step(vUv.y, 0.93));
  base *= (0.60 + 0.80 * art.x) * mix(0.55, 1.0, smoothstep(0.02, 0.13, vUv.y));` });

/** 標志と同じ、布のうさぎ（形は scripts/scenes/make_hare.py）。前は -z、足もとが原点。長い両耳をつかんで広げると、滑空の布になる */
export function hare(body: Pieces, size = 1) {
  const all = new Group(), lean = new Group(), torso = new Group(), head = new Group(), arms = [new Group(), new Group()], legs = [new Group(), new Group()];
  const cloth = linen([['#a98c58', '#ead2a0'], ['#c4ac78', '#f6e8c2'], ['#33501a', '#7c9c3e']]), wool = yarn(['#145259', '#3ea3a2']), boots = leather(['#4a321d', '#8f6b46'], ['#6b4a2c', '#b08a5e']), thread = plain(['#6e5230', '#8a6a3e'], ['#d8c692', '#f3e7c2']);
  const put = (to: Group, looks: Record<string, Mesh['material']>, side = 1) => Object.entries(looks).forEach(([name, look]) => { const one = new Mesh(body[name], look); one.scale.x = side; to.add(one); });
  put(torso, { bodycloth: cloth, bodywool: wool, bodyhide: boots, bodyiron: forged(['#23262e', '#5b606d'], ['#7d5a24', '#dcb868'], 0.2, true), bodythread: thread, bodyscreen: toon({ glow: 'c = mix(vec3(0.20, 0.78, 0.92), vec3(0.62, 0.97, 1.0), smoothstep(0.02, 0.0, abs(fract(vSpot.y * 46.0) - 0.5) - 0.44)) * (1.0 - veil);' }) });
  put(head, { headcloth: cloth, headthread: thread, headbutton: plain(['#17180f', '#2a2b20'], ['#6e5236', '#8b6a48'], 0.5) });
  // 腕と足は、右の 1 本ずつだけが作ってある。左は、裏返して使う
  arms.forEach((arm, i) => { const s = i ? 1 : -1; arm.position.set(s * 0.118, 0.345, 0); put(arm, { armcloth: cloth, armwool: wool }, s); });
  legs.forEach((leg, i) => { const s = i ? 1 : -1; leg.position.set(s * 0.088, 0.32, 0); put(leg, { legcloth: cloth, leghide: boots }, s); });
  const ears = [strip(ROWS, COLS, 0.016), strip(ROWS, COLS, 0.016)], tail = strip(14, 7, 0.016), lining = wing();
  ears.forEach(ear => { const one = new Mesh(ear.shape, lining); one.frustumCulled = false; head.add(one); });
  // 首巻きの垂れ：先に濃い色の帯が入り、その先は、房になっている
  const flow = new Mesh(tail.shape, yarn(['#145259', '#3ea3a2'], 'if (vUv.y > 0.90 && abs(fract(vUv.x * 4.0) - 0.5) > 0.36) discard; base = mix(base, base * vec3(0.38, 0.42, 0.52), step(abs(vUv.y - 0.80), 0.045));')); flow.frustumCulled = false; torso.add(flow);
  head.position.y = 0.60; torso.position.y = 0.27; torso.add(...arms, head); lean.add(torso, ...legs); all.add(lean); all.scale.setScalar(size);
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
