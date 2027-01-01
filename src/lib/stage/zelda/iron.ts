import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineSegments, Mesh, ShaderMaterial, type Vector3 } from 'three';
import { onto } from '../sheet';
import { clamp, mix, ramp, WATER } from './land';
import { light } from './look';
import { forged } from './wear';

/** 作品の絵の大きさ（16:9）。鉄の板（scripts/scenes/make_gear.py の plate）の枠は、この外側にある */
export const [PLATE_W, PLATE_H] = [5.3, 2.981];

/** 池に沈んだ 5 枚の鉄の板。いまの 1 枚だけが、磁力で持ち上がって、こちらを向く。となりへ移ると、大きく振れながら、水へ帰る */
export function plates(many: number, mid: Vector3, face: number, splash: (x: number, z: number) => void, shape: BufferGeometry) {
  const all = new Group(), look = forged(['#33343a', '#8b8d97'], ['#33343a', '#8b8d97'], 0.7);
  all.position.copy(mid); all.rotation.y = face;
  const list = Array.from({ length: many }, () => { const seat = new Group(); seat.add(new Mesh(shape, look)); seat.traverse(one => one.layers.enable(1)); all.add(seat); return { seat, wet: true }; });
  return {
    all, sheet: onto(list[0].seat, PLATE_W, PLATE_H, [0, 0, 0.15]), sheets: list.map(one => onto(one.seat, PLATE_W, PLATE_H, [0, 0, 0.15])),
    /** at は、いまの位置（小数）。up は、磁力の強さ（章に着くと 1） */
    tick(at: number, up: number, time: number) {
      list.forEach(({ seat }, i) => {
        const off = i - at, far = Math.abs(off), k = ramp(0, 1, clamp(1 - far)) * up, low = WATER - mid.y, away = clamp(off, -1, 1), rest = (far > 1 ? off - away : 0) * 3.4;
        // 沈んでいる間は、水から角だけを出して、寝ている
        const y = mix(low - 0.22 - 0.10 * (i % 2), 0.02 + 0.05 * Math.sin(time * 1.1), k) + Math.sin(clamp(1 - far) * Math.PI) * 0.35 * up;
        seat.position.set(away * 6.7 + rest, y, mix(-3.4 - (i % 3) * 1.5, 0, k));
        seat.rotation.set(mix(-1.36 + 0.10 * (i % 3), 0.006 * Math.sin(time * 0.8), k), mix(0.5 * (i - 2) * 0.6, 0, k), mix(0.22 * (i % 2 ? 1 : -1), 0, k) - Math.sin(clamp(1 - far) * Math.PI) * 0.20 * Math.sign(off || 1) + 0.008 * Math.sin(time * 0.9 + 1) * k);
        const wet = seat.position.y - PLATE_H * 0.5 * Math.cos(seat.rotation.x) < low;
        if (wet !== list[i].wet) { list[i].wet = wet; const c = Math.cos(face), s = Math.sin(face), { x, z } = seat.position; for (const dx of [-1.8, 0.2, 1.9]) splash(mid.x + (x + dx) * c + z * s, mid.z - (x + dx) * s + z * c); }
      });
    },
  };
}

/** 手から鉄へのびる、磁力の光。何本もの細い線が、ゆるく絡みながら流れる */
export function beam() {
  const [strands, steps] = [7, 44], spot = new Float32Array(strands * (steps - 1) * 6);
  let n = 0;
  for (let i = 0; i < strands; i++) for (let j = 0; j < steps - 1; j++) { spot.set([j / (steps - 1), i / strands, 0, (j + 1) / (steps - 1), i / strands, 0], n); n += 6; }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3));
  const uniforms = { ...light, from: { value: null as unknown as Vector3 }, to: { value: null as unknown as Vector3 }, power: { value: 0 }, wide: { value: 1 }, tone: { value: new Color('#ff5a6a') }, tone2: { value: new Color('#ffd27a') } };
  const mesh = new LineSegments(shape, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms,
    vertexShader: `uniform vec3 from, to; uniform float time, wide; varying float vK, vT;
      void main() { float t = position.x, k = position.y * 6.283, puff = sin(t * 3.1416) * (0.10 + 0.05 * sin(k * 3.0)) + t * t * wide * 0.35 * (0.6 + 0.4 * sin(k * 2.0)); float a = k + t * 5.0 - time * (2.2 + position.y);
        vec3 p = mix(from, to, t), d = normalize(to - from), s = normalize(cross(d, vec3(0.0, 1.0, 0.0))), u = cross(s, d); p += (s * cos(a) + u * sin(a)) * puff; vK = position.y; vT = t; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform float time, power, veil; uniform vec3 tone, tone2; varying float vK, vT; void main() { float run = 0.45 + 0.55 * smoothstep(0.55, 1.0, fract(vT * 1.6 - time * 1.1 + vK * 3.0)); gl_FragColor = vec4(mix(tone, tone2, fract(vK * 3.7)) * run * power * smoothstep(0.0, 0.05, vT) * smoothstep(1.0, 0.86, vT) * (1.0 - veil), 1.0); }',
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.visible = false;
  return { mesh, set(from: Vector3, to: Vector3, power: number, wide: number) { mesh.visible = power > 0.01; uniforms.from.value = from; uniforms.to.value = to; uniforms.power.value = power; uniforms.wide.value = wide; } };
}
