import { Euler, Group, MathUtils, Mesh, Quaternion, ShaderMaterial, Vector3, type PerspectiveCamera, type Vector3Tuple } from 'three';
import puffed from '../../../assets/models/outer/mallow.pack?url';
import twig from '../../../assets/models/outer/twig.pack?url';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked } from '../egg';
import { flame } from '../flame';
import { wind } from '../leaves';
import { isMesh, model, solid } from '../load';
import { cloudy } from '../noise';
import { basked, glow } from './hearth';
import type { Course } from './voyage';

const { clamp, damp, lerp, smoothstep } = MathUtils;
/** 目からの奥行きと、マシュマロの大きさ（高さ 1.3 の形に掛ける） */
const [FAR, BIG] = [2.1, 0.165];
/** 焼けていく速さ（1 で火がつく）と、火がついてから炭になりきるまで（秒） */
const [TOAST, BURN_S] = [1 / 17, 7];

/** 焼き色の付くマシュマロ。目のばつは、こげ目として浮かんでくる */
const skin = (uniforms: Record<string, { value: unknown }>) => new ShaderMaterial({
  uniforms: { ...uniforms, clock: wind, grain: { value: cloudy() } }, fog: false,
  vertexShader: 'varying vec3 n, v, p; void main() { p = position; vec4 w = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-w.xyz); gl_Position = projectionMatrix * w; }',
  fragmentShader: `varying vec3 n, v, p; uniform float toast, burn, clock, hover; uniform mediump sampler3D grain;
float g(vec3 q) { return texture(grain, q).r; }
void main() {
  vec3 m = normalize(n), e = normalize(v);
  // 火のある下のほうと、耳の先から、むらに焼ける
  float spots = g(p * 0.16 + 0.2) * 0.6 + g(p * 0.42) * 0.4;
  float heat = toast * 1.12 + (spots - 0.5) * 0.42 * smoothstep(0.05, 0.5, toast) + 0.10 * smoothstep(0.1, -0.45, p.y) * toast + 0.10 * smoothstep(0.55, 0.85, p.y) * toast;
  vec3 c = mix(vec3(0.90, 0.85, 0.77), vec3(0.78, 0.44, 0.14), smoothstep(0.26, 0.56, heat));
  c = mix(c, vec3(0.27, 0.105, 0.035), smoothstep(0.60, 0.90, heat));
  c = mix(c, vec3(0.018, 0.013, 0.012), smoothstep(0.94, 1.16, heat + burn * 0.4));
  // 左右の目の、ばつの形のこげ目
  vec2 q = vec2(abs(p.x) - 0.150, p.y - 0.155);
  float cross = min(abs(q.x - q.y), abs(q.x + q.y)) * 0.707, eye = smoothstep(0.024, 0.010, cross) * smoothstep(0.098, 0.082, max(abs(q.x), abs(q.y))) * step(0.0, p.z);
  c = mix(c, vec3(0.055, 0.022, 0.012), eye * smoothstep(0.16, 0.40, toast));
  // 下からの火と、上からの夜空。中まで少し光が通る
  float fire = 0.90 + 0.06 * sin(clock * 7.3) + 0.06 * sin(clock * 11.9), low = dot(m, normalize(vec3(-0.25, -0.80, 0.30))) * 0.5 + 0.5;
  vec3 lit = vec3(1.0, 0.47, 0.17) * fire * (1.65 * low * low + 0.16) + vec3(0.13, 0.19, 0.34) * (0.55 + 0.45 * m.y);
  float rim = pow(1.0 - clamp(dot(m, e), 0.0, 1.0), 2.5);
  lit += vec3(1.0, 0.55, 0.24) * rim * 0.55 * (1.0 - smoothstep(0.7, 1.0, toast)) + 0.10 * hover;
  // こげたひびの奥が、赤く残る
  float ember = smoothstep(0.60, 0.74, g(p * 0.55 + vec3(0.0, -clock * 0.02, 0.0))) * smoothstep(0.95, 1.1, toast) * (0.6 + 0.4 * sin(clock * 3.0 + p.y * 9.0));
  gl_FragColor = vec4(c * lit + vec3(1.0, 0.16, 0.02) * ember * 0.9, 1.0);
}`,
});

/**
 * 表紙のたき火を押すと、手もとから、うさぎの形のマシュマロを刺した枝が出てくる。火にかざしている間に焼けていき、
 * 押すと食べる。ほうっておくと火がつき、押せば吹き消せるが、炭になっている
 */
export async function mallow(camera: PerspectiveCamera, pins: Record<string, Vector3Tuple>) {
  const [soft, stick] = await Promise.all([model(puffed), model(twig)]);
  const uniforms = { toast: { value: 0 }, burn: { value: 0 }, hover: { value: 0 } }, warm = glow(1.1);
  const sweet = new Group(), hand = new Group(), whole = new Group().add(hand);
  soft.traverse(one => { if (isMesh(one)) { const puff = new Mesh(solid(one), skin(uniforms)); puff.renderOrder = 25; sweet.add(puff); } });
  stick.traverse(one => { if (isMesh(one)) one.material = basked(one.material, warm, 'ring'); });
  const { fire } = flame({ at: [0, 0, 0], size: [0.19, 0.36], core: '#ffe2a0', edge: '#ff5a12', sparks: 6 });
  fire.traverse(one => { one.renderOrder = 34; });
  hand.add(sweet, stick);
  hand.scale.setScalar(BIG);
  whole.add(fire);

  const pressed = poked('fire', 'munch', 'crunch', 'puff', 'ignite', 'sizzle'), [tip, root, way, spot] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], facing = new Quaternion(), lean = new Euler();
  let [out, on, bite, burnt, since, hiss] = [0, false, 1, false, 0, 0];
  const away = () => { on = false; };
  const fresh = () => { [on, bite, burnt, since, hiss] = [true, 1, false, 0, 1.2]; uniforms.toast.value = uniforms.burn.value = 0; };

  return {
    whole,
    act({ chapter, tan, aspect, narrow }: Course, seconds: number, blaze: Vector3) {
      const here = chapter < 0.45, { toast, burn } = uniforms;
      if (pressed() && here) {
        if (!on && out < 0.5) fresh();
        else if (on && bite === 1) {
          if (burnt && burn.value > 0.02 && burn.value < 1) { burn.value = 1.02; soundFX.playEgg('puff', { level: 1.2 }); } else {
            // 食べた。黒こげなら、かみくだく音のあとに、せきが出る
            bite = 0.999;
            const charred = toast.value > 0.97;
            soundFX.playEgg(charred ? 'crunch' : 'munch', { level: charred ? 0.9 : 1, rate: lerp(1.12, 0.98, toast.value) });
          }
        }
      }
      if (!here && on) away();
      if (on || out > 0.01) keepDrawing();
      out = damp(out, on ? 1 : 0, on ? 3.6 : 4.5, seconds);
      if (calm) out = on ? 1 : 0;
      whole.visible = out > 0.004;
      if (!whole.visible) return;

      // 食べているところ：2 口でなくなり、枝を引っこめる
      if (bite < 1) {
        bite = Math.max(0, bite - seconds * 1.5);
        if (bite < 0.02 && on) away();
      } else if (on && out > 0.8) {
        since += seconds;
        if (!burnt) toast.value = Math.min(1, toast.value + seconds * TOAST);
        if (toast.value >= 1 && !burnt) { burnt = true; burn.value = 0.03; soundFX.playEgg('ignite', { level: 0.8 }); }
        else if (burnt && burn.value < 1) burn.value = Math.min(1, burn.value + seconds / BURN_S);
        if (since > hiss && !burnt) { hiss = since + 2.6 + Math.random() * 1.6; soundFX.playEgg('sizzle', { level: 0.25 + 0.5 * toast.value, vary: 0.1 }); }
      }
      uniforms.hover.value = damp(uniforms.hover.value, isPointed('fire') ? 1 : 0, 8, seconds);

      // 炎の少し上に、先をかざす。枝は、画面の右下の外からのびる
      whole.position.copy(camera.position);
      whole.quaternion.copy(camera.quaternion);
      way.copy(blaze).sub(camera.position).applyQuaternion(facing.copy(camera.quaternion).invert());
      const [x, y] = [way.x / -way.z / tan, way.y / -way.z / tan], wide = Math.min(aspect, 1.9);
      tip.set((x + 0.01) * tan * FAR, (y + lerp(0.33, 0.21, narrow) + 0.012 * Math.sin(wind.value * 1.3)) * tan * FAR, -FAR);
      root.set((x + 0.20 * Math.min(1, wide)) * tan * FAR * 0.80, -1.25 * tan * FAR * 0.80, -FAR * 0.80);
      const hidden = 1 - smoothstep(out, 0, 1);
      hand.position.copy(tip).addScaledVector(way.subVectors(root, tip), hidden * 1.25);
      way.normalize();
      // 枝の向き（形の中では、下）に合わせてから、枝を軸に、ゆっくり回す
      hand.quaternion.setFromUnitVectors(spot.set(0, -1, 0), way);
      // マシュマロのほうは、枝が傾いていても、顔をこちらへ向けて立てる
      sweet.quaternion.copy(hand.quaternion).invert().multiply(facing.setFromEuler(lean.set(0.10, -0.12 + 0.34 * Math.sin(wind.value * 0.7) + (1 - bite) * 0.6, 0.10)));
      const chew = bite < 1 ? smoothstep(bite, 0.0, 1) * (0.86 + 0.14 * Math.abs(Math.sin(bite * 9))) : 1;
      sweet.scale.set(chew, chew * (1 - 0.05 * toast.value), chew).multiplyScalar(1 + 0.06 * uniforms.hover.value + 0.07 * smoothstep(toast.value, 0.2, 0.9));
      sweet.visible = chew > 0.03;

      const flaming = burnt && burn.value < 1 ? smoothstep(burn.value, 0, 0.12) * (1 - 0.55 * burn.value) : 0;
      fire.visible = flaming > 0.01 && sweet.visible;
      fire.scale.setScalar(Math.max(1e-3, flaming));
      // 炎は、マシュマロのうしろから立ちのぼる（前に置くと、顔が隠れる）
      fire.position.copy(hand.position).add(spot.set(-0.01, -0.075, -0.05));
      whole.updateMatrixWorld();
      warm.at.value.copy(hand.position).setY(hand.position.y - 0.20).applyMatrix4(whole.matrixWorld);
      warm.power.value = 0.5 + 0.8 * flaming;
      // 出ている間は、押す所も、マシュマロへ移る
      const pin = pins.fire;
      if (pin) hand.getWorldPosition(spot).toArray(pin).forEach((v, i) => { pin[i] = lerp(blaze.getComponent(i), v, clamp(out * 1.4 - 0.4, 0, 1)); });
    },
  };
}
