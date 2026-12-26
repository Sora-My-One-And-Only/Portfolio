import { MathUtils, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, type Vector3Tuple } from 'three';
import moonhare from '../../../assets/models/portal/moonhare.pack?url';
import mochi from '../../../assets/models/portal/mochi.pack?url';
import { calm } from '../egg';
import { ground, surface } from '../ground';
import { wind } from '../leaves';
import { isMesh, model, solid } from '../load';
import { cloudy } from '../noise';
import { put } from '../put';
import type { Room } from '../room';
import { heavens } from '../stars';
import { bake, serve } from './cake';
import { AT, DOOR, TRIP } from './moonshot';

const { clamp, damp, lerp, smoothstep } = MathUtils;
/** 戸の下の端が、ちょうど地面に来る */
const LOW = DOOR.size[1] / 2;
const SIZE = 0.85;
/** うさぎの場所（x, z）：臼の前と、ケーキを受け止める所 */
const [WORKS, WAITS] = [[-0.34, -3.05], [-0.15, -3.0]];

/** 月のくぼみ（x, z, 半径）。縁が少し盛り上がる */
const CRATERS: Vector3Tuple[] = [[-1.7, -4.9, 0.95], [1.7, -2.0, 0.62], [0.4, -6.8, 1.6], [2.9, -5.0, 1.0], [-2.5, -2.4, 0.7], [-0.78, -1.35, 0.42], [0.62, -1.25, 0.27], [-0.2, -4.6, 0.36], [1.15, -4.3, 0.42], [-3.6, -7.2, 1.3], [3.4, -8.4, 1.5], [0.18, -0.75, 0.2]];
const height = (x: number, z: number) => {
  const out = Math.hypot(x, z + 2.4);
  // 小さな星なので、地面は、すぐ先でまるく下がる
  let high = -0.016 * Math.max(0, out - 2.6) ** 2 + 0.035 * Math.sin(x * 1.3 + 0.6) * Math.sin(z * 1.1);
  for (const [a, b, r] of CRATERS) {
    const d = Math.hypot(x - a, z - b) / r;
    if (d < 2) high += r * ((d < 1 ? -0.24 * (1 - d * d) : 0) + 0.075 * Math.exp(-(((d - 1) / 0.22) ** 2)));
  }
  return high;
};

/** 空に浮かぶ、青い地球。way は、戸の前に立つ人から見た向き */
function earth(way: Vector3, wide: number) {
  const far = 300, size = Math.tan(wide / 2) * far * 1.5;
  const globe = new Mesh(new PlaneGeometry(2 * size, 2 * size), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { clock: wind, grain: { value: cloudy() } },
    vertexShader: 'varying vec2 q; void main() { q = (uv * 2.0 - 1.0) * 1.5; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * (modelMatrix * vec4(position, 1.0)).xyz, 1.0); }',
    fragmentShader: `varying vec2 q; uniform float clock; uniform mediump sampler3D grain;
float n(vec3 p) { return texture(grain, p).r; }
float f(vec3 p) { return 0.52 * n(p) + 0.28 * n(p * 2.1 + 0.3) + 0.20 * n(p * 4.2 + 0.7); }
void main() {
  float r = length(q); vec3 up = vec3(q, sqrt(max(0.0, 1.0 - r * r)));
  float lit = smoothstep(-0.10, 0.55, dot(up, normalize(vec3(-0.70, 0.40, 0.45)))), a = clock * 0.012 + 1.1;
  vec3 p = vec3(cos(a) * up.x + sin(a) * up.z, up.y, cos(a) * up.z - sin(a) * up.x);
  float land = smoothstep(0.50, 0.55, f(p * 0.062 + 0.31)), ice = smoothstep(0.80, 0.90, abs(p.y) + 0.10 * n(p * 0.2)), cloud = smoothstep(0.50, 0.70, f(vec3(p.x, p.y * 2.2, p.z) * 0.075 + 0.8 + 0.05 * n(p * 0.11)));
  vec3 c = mix(mix(vec3(0.02, 0.10, 0.36), vec3(0.03, 0.22, 0.48), up.z), mix(vec3(0.07, 0.17, 0.04), vec3(0.34, 0.24, 0.10), n(p * 0.09 + 0.6)), land);
  c = mix(mix(c, vec3(0.85), ice), vec3(0.95), cloud * 0.88) * (0.012 + 1.5 * lit) + vec3(0.10, 0.34, 0.95) * pow(1.0 - up.z, 3.0) * lit;
  float body = smoothstep(1.0, 0.975, r), air = exp(-max(0.0, r - 0.98) * 15.0) * smoothstep(-0.5, 0.6, dot(q / max(r, 0.01), vec2(-0.87, 0.5))) * smoothstep(1.5, 1.2, r);
  gl_FragColor = vec4(mix(vec3(0.10, 0.36, 1.0) * 1.1, c, body), max(body, air * 0.6));
}`,
  }));
  globe.frustumCulled = false;
  globe.position.copy(way).normalize().multiplyScalar(far);
  globe.lookAt(0, 0, 0);
  globe.renderOrder = -5;
  return globe;
}

/** 月の裏庭：臼で餅をついているうさぎ。昼の月（moonshot.ts）から開いた戸の向こうに見える */
export const MOON: Room = {
  entry: { at: [0, LOW, 0], turn: Math.PI, size: DOOR.size, color: '#18a0f5' },
  shadow: { around: [0, 0.4, -2.8], reach: 4 },
  async build({ scene, each, reshade }) {
    const [soil, doll, usu, sweets] = await Promise.all([surface('sand_02', { tint: '#a9bfe8', bump: 1.3 }), model(moonhare), model(mochi), bake()] as const);
    soil.color.multiplyScalar(5);
    const land = ground(soil, { at: [0, 0, -5], size: [22, 22], cells: 190, tile: 1.7, height });
    scene.add(land, heavens({ count: 1500, axis: [0.5, 0.75, 0.2], deep: '#000001', band: '#1c2030', cloud: '#050810', power: 1.3 }).sky, earth(new Vector3(0.375, -0.17, -5.05), 0.066), put(usu, [0.60, height(0.6, -3.1) - 0.01, -3.1], -1.25, SIZE));

    // からだは 1 つの形なので、首から上のうなずき（x）・かしげ（y）と、耳のなびき（z）は、頂点を動かして付ける
    const pose = new Vector4();
    doll.traverse(one => {
      if (!isMesh(one)) return;
      one.geometry = solid(one);
      one.position.set(0, 0, 0); one.quaternion.identity(); one.scale.setScalar(1);
      one.material.onBeforeCompile = shader => {
        shader.uniforms.pose = { value: pose };
        shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
uniform vec4 pose;
vec3 nod(vec3 p, float much) { vec2 s = sin(pose.xy * much), c = cos(pose.xy * much); p = vec3(p.x, p.y * c.x - p.z * s.x, p.y * s.x + p.z * c.x); return vec3(p.x * c.y - p.y * s.y, p.x * s.y + p.y * c.y, p.z); }`)
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat neck = smoothstep(1.0, 1.16, position.y); objectNormal = nod(objectNormal, neck);')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
  float ear = smoothstep(1.52, 2.2, position.y); transformed.z -= pose.z * ear * ear * 0.62; transformed.y -= abs(pose.z) * ear * 0.12;
  transformed = nod(transformed - vec3(0.0, 1.0, 0.0), smoothstep(1.0, 1.16, position.y)) + vec3(0.0, 1.0, 0.0);`);
      };
      one.material.customProgramCacheKey = () => 'moonhare';
    });
    const hare = put(doll, [0, 0, 0], 0, SIZE), cake = serve(sweets, true);
    hare.rotation.order = 'YXZ';
    cake.body.scale.setScalar(2);
    scene.add(hare, cake.body);

    const [paws, foot] = [new Vector3(), height(WAITS[0], WAITS[1])];
    each((_, seconds) => {
      const time = calm ? AT.caught + 2 : TRIP.time, { caught } = AT;
      /** at 秒から long 秒かけて、0 → 1 */
      const go = (at: number, long: number) => clamp((time - at) / long, 0, 1);
      /** ふわりと跳ねる高さ */
      const leap = (at: number, long: number, high: number) => high * 4 * go(at, long) * (1 - go(at, long));
      const sees = go(3.3, 0.45), turned = smoothstep(sees, 0, 1), wind_ = go(AT.opens, 0.6) * (1 - go(AT.shuts, 0.4));
      const spin = smoothstep(go(5.35, 1.0), 0, 1), after = Math.max(0, time - caught), knock = after ? Math.exp(-after * 5) * Math.sin(Math.min(after * 9, Math.PI)) : 0;
      // 餅をつく → 風に気づいて、戸のほうへ跳ねて向きなおる → 受け止めて、うしろへ少し滑る → 抱えたまま、ゆっくりひと回り跳ぶ → おじぎ
      const pound = (1 - turned) * Math.max(0, Math.sin(time * 8.5)) ** 2, bow = smoothstep(go(6.4, 0.22), 0, 1) * (1 - smoothstep(go(6.72, 0.25), 0, 1));
      const up = leap(3.3, 0.45, 0.20) + leap(4.52, 0.62, 0.16) + leap(5.35, 1.0, 0.42);
      const squash = 1 - 0.10 * pound - 0.12 * knock - 0.07 * (leap(3.72, 0.16, 1) + leap(6.33, 0.18, 1));
      hare.position.set(lerp(WORKS[0], WAITS[0], turned), foot + up, lerp(WORKS[1], WAITS[1], turned) - 0.16 * smoothstep(after, 0, 0.35));
      hare.rotation.set(0.16 * pound * (1 - turned) - 0.10 * knock - 0.05 * turned * (1 - bow) + 0.20 * bow, lerp(1.2, 0.03, turned) + spin * Math.PI * 2, 0);
      hare.scale.set(SIZE * (1 + (1 - squash) * 0.5), SIZE * squash, SIZE * (1 + (1 - squash) * 0.5));
      pose.x = calm ? 0 : damp(pose.x, 0.12 * pound + 0.22 * bow - 0.10 * turned * (1 - bow), 14, seconds);
      pose.y = calm ? 0.06 : damp(pose.y, after && time < 5.3 ? 0.10 * Math.sin(after * 16) * Math.exp(-after * 4) : 0, 14, seconds);
      pose.z = calm ? 0 : damp(pose.z, 0.10 + 0.75 * wind_ * turned * (0.85 + 0.15 * Math.sin(time * 23)) - 0.35 * bow, 10, seconds);

      cake.show(TRIP.left);
      cake.body.visible = time > AT.enters - 0.1 && time < AT.shuts + 0.4;
      if (after) {
        hare.updateMatrixWorld(true);
        // 両手の上に載せる。受け止めたときの、からだの傾きと回転に、そのまま付いてくる
        cake.body.position.copy(hare.localToWorld(paws.set(0, 0.978, 0.635)));
        cake.body.quaternion.copy(hare.quaternion);
        cake.body.rotateY(TRIP.spin);
      } else {
        cake.body.position.copy(TRIP.cake).y += LOW;
        cake.body.rotation.set(TRIP.tilt, TRIP.spin, 0);
      }
      reshade();
    });
  },
};
