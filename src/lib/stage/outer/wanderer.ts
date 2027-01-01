import { Group, MathUtils, Mesh, MeshStandardMaterial, ShaderMaterial, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../egg';
import { seeded, wind } from '../leaves';
import { cloudy } from '../noise';
import type { Traveller } from './crew';
import { pebble } from './planet';
import { pass, type Course, type Seat } from './voyage';

const { damp, lerp, smoothstep } = MathUtils;
/** 章ごとの居場所（voyage.ts の Seat と同じ書き方）。roomy は、正体を現しても、文章に重ならない所 */
const SPOTS: (Seat & { roomy?: boolean })[] = [
  { at: [0.74, 0.34, 0.052], slim: [0.66, 0.74, 0.036], when: 0 },
  { at: [0.24, -0.76, 0.048], slim: [-0.70, -0.72, 0.034], when: 1, roomy: true },
  { at: [0.30, 0.70, 0.046], slim: [-0.66, 0.72, 0.034], when: 2 },
  { at: [0.40, 0.68, 0.046], slim: [0.78, 0.71, 0.034], when: 3 },
  { at: [-0.46, -0.66, 0.050], slim: [-0.66, -0.04, 0.034], when: 4.05, roomy: true },
];
const R = 2;
/** 何度目に見つけたら、とどまるか */
const CAUGHT = 3;
/** 正体を現したときの、大きさの倍率 */
const NEAR = 2.9;

/** 別のタブを見ている間も、目を離したことになる */
let looked = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) looked++; });

/**
 * さまよう月：5 つの章のどこか 1 つにだけいて、目を離すたびに、別の章へ移っている。押しても、まばたきの間に消える。
 * 3 度見つけると逃げるのをやめ、雲が晴れて、ピアノを弾くうさぎが現れる
 */
export function wanderer(player: Traveller & { hit: () => number; awake: boolean }, pins: Record<string, Vector3Tuple>) {
  const random = Math.random, moon = new Group(), whole = new Group().add(moon);
  const ground = new Mesh(pebble(seeded(31), 3), new MeshStandardMaterial({ color: '#c8cede', roughness: 1, flatShading: true }));
  const veil = { much: { value: 1 }, hover: { value: 0 }, clock: wind, grain: { value: cloudy() } };
  const cloud = new Mesh(new SphereGeometry(1.13, 48, 32), new ShaderMaterial({
    transparent: true, fog: false, uniforms: veil,
    vertexShader: 'varying vec3 n, v, p; void main() { p = position; vec4 w = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-w.xyz); gl_Position = projectionMatrix * w; }',
    fragmentShader: `varying vec3 n, v, p; uniform float much, clock, hover; uniform mediump sampler3D grain;
float f(vec3 q) { return 0.55 * texture(grain, q).r + 0.29 * texture(grain, q * 2.1 + 0.3).r + 0.16 * texture(grain, q * 4.3 + 0.6).r; }
void main() {
  float a = clock * 0.10, h = p.y * 1.4; vec3 q = p; q.xz = mat2(cos(a + h), -sin(a + h), sin(a + h), cos(a + h)) * q.xz;
  float w = f(q * vec3(0.07, 0.15, 0.07) + clock * 0.004), k = clamp((w - 0.5) * 3.2 + 0.5, 0.0, 1.0), front = clamp(dot(normalize(n), normalize(v)), 0.0, 1.0);
  vec3 c = mix(vec3(0.030, 0.036, 0.060), vec3(0.42, 0.47, 0.60), k) * (0.30 + 0.70 * front);
  c += vec3(0.30, 0.42, 0.75) * pow(1.0 - front, 2.2) * (0.35 + 0.5 * hover);
  float gone = 1.0 - much, hole = smoothstep(gone * 1.25 - 0.22, gone * 1.25, k * 0.7 + 0.3 * front);
  gl_FragColor = vec4(c, hole * smoothstep(0.0, 0.05, much));
}`,
  }));
  cloud.renderOrder = 9;
  moon.add(ground, cloud);
  const chair = new Group();
  chair.position.y = 0.93;
  chair.scale.setScalar(0.62);
  chair.rotation.y = -2.0;
  moon.add(chair);
  chair.add(player.body);

  const hit = poked('moon', 'shift'), at = new Vector3();
  let [where, found, seen, blink, clear, big, quick] = [Math.floor(random() * SPOTS.length), 0, false, 0, 0, 0, 0];
  const show = () => tell('outer-moon', String(where));
  /** 見ていない間に、ほかの章へ移る。最後の 1 回は、正体を現しても文章に重ならない所へ */
  const move = (but: number) => {
    const open = SPOTS.map((_, i) => i).filter(i => i !== where && i !== but && (found < CAUGHT - 1 || SPOTS[i].roomy));
    if (open.length) where = open[Math.floor(random() * open.length)];
    seen = false;
    show();
  };
  let was = looked;
  tell('outer-moon-caught', '');
  show();

  return {
    whole, chair,
    get when() { return SPOTS[where].when; },
    get caught() { return found >= CAUGHT; },
    act(now: Course, seconds: number) {
      const here = Math.floor(now.chapter + 0.02), caught = found >= CAUGHT;
      if (hit() && !caught && blink <= 0) {
        found++;
        soundFX.playEgg('shift', { level: 0.9, rate: 0.94 + found * 0.06 });
        if (found < CAUGHT) blink = 1;
        else { player.awake = true; tell('outer-moon-caught', 'yes'); }
      }
      if (was !== looked) { was = looked; if (!caught && seen) move(-1); }
      // 押された月は、形がぶれて、ふっと消える
      if (blink > 0) {
        keepDrawing();
        blink -= seconds / 0.55;
        if (blink <= 0) move(here);
      }
      const seat = SPOTS[where], near = pass(seat, R, now, at);
      const inside = near > 0.45 && near < 2.2 && here === Math.round(seat.when);
      if (inside && !caught) seen = true; else if (seen && !inside && !caught && blink <= 0) move(here);
      clear = damp(clear, caught ? 1 : 0, 0.9, seconds);
      big = damp(big, caught ? 1 : 0, 1.7, seconds);
      if (caught && clear < 0.99) keepDrawing();
      quick = damp(quick, isPointed('moon') ? 1 : 0, 8, seconds);

      whole.position.copy(at);
      const shown = near > 0.05 && near < 9 && now.chapter < 4.62 && blink !== 0;
      const fade = blink > 0 ? smoothstep(blink, 0.45, 0.95) : 1;
      whole.visible = near > 0.05 && near < 9 && now.chapter < 4.62 && (fade > 0.01 || shown);
      const jitter = blink > 0 && !calm ? (1 - fade) * 0.35 : 0;
      moon.position.set(jitter * Math.sin(blink * 61), jitter * Math.cos(blink * 47), 0);
      moon.scale.setScalar(R * lerp(1, NEAR, big) * (0.35 + 0.65 * fade) * (1 + 0.10 * quick * (1 - big)) + 1e-4);
      if (blink > 0 && fade <= 0.01) whole.visible = false;
      moon.rotation.set(0.16, 0.06 * Math.sin(wind.value * 0.3), 0.10 * Math.sin(wind.value * 0.21));
      veil.much.value = 1 - smoothstep(clear, 0.05, 0.9);
      veil.hover.value = quick;
      cloud.visible = veil.much.value > 0.004;
      chair.visible = clear > 0.25;
      if (here === Math.round(seat.when) || pins.moon) {
        const pin = pins.moon ??= [0, 0, 0];
        at.toArray(pin);
        if (caught) (pins.piano ??= [0, 0, 0]).splice(0, 3, at.x, at.y + R * NEAR * 1.35, at.z);
      }
      if (caught) player.fire.at.value.set(at.x - 3, at.y + R * NEAR * 1.6, at.z + 5);
    },
  };
}
