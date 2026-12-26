import { BufferAttribute, BufferGeometry, CircleGeometry, DoubleSide, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3, type Vector3Tuple } from 'three';
import { clamp, dice, mix, noise, ramp } from '../maths';
import { raw } from '../raw';
import { type Air, BRUSH } from './gouache';

/** 丘の高さ。手前（釜とうさぎのいる所）は、平ら */
export const rise = (x: number, z: number) => ramp(-3.2, -15, z) * (2.0 * noise(x * 0.085 + 4.3, z * 0.085, 3) + 0.8 * noise(x * 0.21, z * 0.21, 5) - 0.5) + ramp(-30, -46, z) * 1.4 * noise(x * 0.06 + 9, 1, 8);

/** 草の地面：3 色の絵の具を、横長の筆で重ねる。遠くでも、筆の太さが、画面の上でそろうようにする */
export function ground(sky: Air) {
  const shape = new PlaneGeometry(1, 1, 90, 70), at = shape.getAttribute('position'); shape.rotateX(-Math.PI / 2);
  for (let i = 0; i < at.count; i++) { const v = at.getZ(i) + 0.5, z = mix(-56, 9, Math.pow(v, 0.42)), x = at.getX(i) * mix(110, 22, Math.pow(v, 0.42)); at.setXYZ(i, x, rise(x, z), z); }
  shape.computeVertexNormals();
  const m = new ShaderMaterial({ uniforms: { ...sky, path: { value: raw('#f6e2b0') } }, vertexShader: 'varying vec3 vN, vW; varying float vFar; void main() { vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 v = viewMatrix * w; vFar = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: `uniform vec3 grass[3], mist, sun, warm, path; uniform vec2 fog; uniform float time; varying vec3 vN, vW; varying float vFar; ${BRUSH}
    float cut(float at, float x, float w) { return smoothstep(at - w, at + w, x); }
    void main() {
      float lod = log2(max(1.0, vFar / 4.0)), a = floor(lod), f = fract(lod); vec3 q = vec3(vW.x * 1.5, vW.z * 0.42, 2.0); float d = mix(dry(q / exp2(a)), dry(q / exp2(a + 1.0)), f) - 0.5;
      float shade = n3(vec3(vW.x * 0.11 - time * 0.02, vW.z * 0.075, 4.0)), l = dot(normalize(vN), sun) * 0.5 + 0.5, t = l * 0.62 + (shade - 0.5) * 0.62 + d * 0.62, w = fwidth(t) * 0.7 + 0.012;
      vec3 c = mix(grass[0], grass[1], cut(0.40, t, w)); c = mix(c, grass[2], cut(0.66, t, w));
      // 家まで続く、細い道
      float way = abs(vW.x - (0.9 + 1.5 * sin(vW.z * 0.21 + 0.4)) - (vW.z + 20.0) * 0.05) + d * 0.7; c = mix(c, path, (1.0 - cut(0.34, way, 0.05)) * step(vW.z, -4.0) * step(-20.0, vW.z) * 0.85);
      gl_FragColor = vec4(mix(c, mist, smoothstep(fog.x, fog.y, vFar)), 1.0);
    }` });
  const one = new Mesh(shape, m); one.frustumCulled = false; return one;
}

/** 草の束。風で、根もとから揺れる */
export function tufts(sky: Air, spots: { at: Vector3Tuple; size: number; tone: number }[]) {
  const [pos, idx]: number[][] = [[], []];
  for (let b = 0; b < 9; b++) { const lean = (b - 4) / 4, w = 0.026 + 0.010 * dice(b, 1), h = 0.62 + 0.38 * dice(b, 2) - Math.abs(lean) * 0.18, base = pos.length / 3; for (let i = 0; i <= 4; i++) { const v = i / 4, x = lean * (0.07 + 0.42 * v * v), y = h * v * (1 - 0.18 * v * Math.abs(lean)), half = w * (1 - v) * (1 + v * 1.6); pos.push(x - half, y, (b % 3 - 1) * 0.05, x + half, y, (b % 3 - 1) * 0.05); if (i) { const k = base + i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); shape.setIndex(idx); shape.setAttribute('tone', new InstancedBufferAttribute(new Float32Array(spots.map(one => one.tone)), 1));
  const m = new ShaderMaterial({ side: DoubleSide, uniforms: sky, vertexShader: 'attribute float tone; uniform float time; varying float vUp, vTone, vFar; void main() { vUp = position.y; vTone = tone; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); float k = position.y * position.y; w.x += k * (0.10 * sin(time * 1.1 + w.x * 0.8 + w.z * 0.5) + 0.04 * sin(time * 2.7 + w.x * 3.0)); vec4 v = viewMatrix * w; vFar = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 grass[3], mist, warm; uniform vec2 fog; varying float vUp, vTone, vFar; void main() { float t = vTone + vUp * 1.25; vec3 c = t < 0.62 ? grass[0] : t < 1.30 ? grass[1] : grass[2]; if (t > 1.92) c = mix(c, warm, 0.5); gl_FragColor = vec4(mix(c, mist, smoothstep(fog.x, fog.y, vFar)), 1.0); }' });
  const all = new InstancedMesh(shape, m, spots.length), [o, q, s, up] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3(0, 1, 0)]; spots.forEach(({ at, size }, i) => all.setMatrixAt(i, o.compose(new Vector3(...at), q.setFromAxisAngle(up, (dice(i, 4) - 0.5) * 1.1), s.set(size * (dice(i, 5) > 0.5 ? 1 : -1), size, size)))); all.frustumCulled = false; return all;
}

/** 釜から空へのぼる、絵の具の流れ。標志の下を走る、藍と水色とクリーム色の筆あとと同じもの。path は、t（0〜1）から、場所と幅を決める */
export function stream(sky: Air, path: (t: number) => [Vector3, number], eye: Vector3, seed = 0) {
  const many = 190, [pos, uv, idx]: number[][] = [[], [], []], [d, side, to] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i <= many; i++) { const t = i / many, [p, w] = path(t), [a0, b0] = [path(Math.max(0, t - 0.004))[0], path(Math.min(1, t + 0.004))[0]]; to.copy(eye).sub(p).normalize(); d.copy(b0.sub(eye).normalize()).sub(a0.sub(eye).normalize()); side.crossVectors(d, to).normalize(); for (let j = 0; j <= 6; j++) { const v = j / 6; pos.push(p.x + side.x * (v - 0.5) * w, p.y + side.y * (v - 0.5) * w, p.z + side.z * (v - 0.5) * w); uv.push(t, v); } if (i) for (let j = 0; j < 6; j++) { const a = (i - 1) * 7 + j, b = a + 7; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setIndex(idx);
  const m = new ShaderMaterial({ side: DoubleSide, uniforms: { ...sky, tones: { value: ['#fff7e2', '#8ec5ee', '#2f6fd0', '#1b2a78', '#e8b04a'].map(raw) }, seed: { value: seed }, grow: { value: 1 }, sour: { value: 0 } }, vertexShader: 'varying vec2 vUv; varying float vFar; void main() { vUv = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); vFar = -v.z; gl_Position = projectionMatrix * v; }', fragmentShader: `uniform vec3 tones[5], mist, cloud[4]; uniform vec2 fog; uniform float time, seed, grow, sour; varying vec2 vUv; varying float vFar; ${BRUSH}
    void main() {
      float u = vUv.x, v = vUv.y, go = u * 9.0 - time * 0.55, e = abs(v - 0.5) * 2.0;
      float hair = n3(vec3(go * 0.55, v * 42.0, seed)), wide = n3(vec3(go * 0.30, v * 7.0, seed + 5.0)), tear = n3(vec3(go * 1.3, v * 26.0, seed + 9.0));
      float skin = 1.0 - e + (hair - 0.5) * 0.62 + (wide - 0.5) * 0.30, tail = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.80, 1.0, u + (hair - 0.5) * 0.36));
      if (skin < 0.13 || tail < 0.42 || u > grow + (hair - 0.5) * 0.14 || (tear > 0.76 && e > 0.42)) discard;
      float band = v + (wide - 0.5) * 0.34 + 0.10 * sin(go * 0.8 + seed); vec3 c = tones[0];
      c = mix(c, tones[1], step(0.52, band)); c = mix(c, tones[2], step(0.69, band + (hair - 0.5) * 0.16)); c = mix(c, tones[3], step(0.86, band + (hair - 0.5) * 0.12)); c = mix(c, tones[1], step(band, 0.24)); c = mix(c, tones[4], step(abs(band - 0.335), 0.018)); c = mix(c, tones[0], step(0.72, hair) * step(0.40, band));
      c = mix(c, vec3(0.42, 0.30, 0.52) * (0.7 + 0.5 * band), sour); gl_FragColor = vec4(mix(c, mist, smoothstep(fog.x, fog.y, vFar) * 0.55), 1.0);
    }` });
  const one = new Mesh(shape, m); one.frustumCulled = false; return one;
}

/** 釜の中身：渦を巻く、光る水。hue は、いまの色（濃い・薄い） */
export function brew(sky: Air, r = 0.54) {
  const tone = { deep: { value: raw('#0f7f94') }, pale: { value: raw('#8fe9e2') }, spin: { value: 0 }, wake: { value: 0 } };
  const m = new ShaderMaterial({ uniforms: { ...sky, ...tone }, vertexShader: 'varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform vec3 deep, pale, warm; uniform float time, spin, wake; varying vec2 vAt; ${BRUSH}
    void main() {
      float r = length(vAt), a = atan(vAt.y, vAt.x), s = a + log(r + 0.12) * 2.6 + spin; vec2 q = vec2(cos(s), sin(s)); float b = n3(vec3(q * 2.1, r * 5.0)) * 0.6 + n3(vec3(q * 5.0, r * 13.0 + 3.0)) * 0.4;
      float arm = sin(s * 3.0) * 0.5 + 0.5, t = arm * 0.55 + b * 0.55 - r * 0.22 + wake * 0.35; vec3 c = mix(deep * 0.62, deep, smoothstep(0.30, 0.33, t)); c = mix(c, mix(deep, pale, 0.62), smoothstep(0.48, 0.51, t)); c = mix(c, pale, smoothstep(0.64, 0.67, t)); c = mix(c, warm, smoothstep(0.80, 0.83, t));
      c = mix(c, mix(pale, warm, 0.5), smoothstep(0.90, 0.93, r + (b - 0.5) * 0.10)); gl_FragColor = vec4(c, 1.0);
    }` });
  const one = new Mesh(new CircleGeometry(r, 56).rotateX(-Math.PI / 2), m); return Object.assign(one, { tone });
}
/** 場所の列を、扇の形に散らす（手前の草や花の置き場所） */
export const strew = (many: number, seed: number, [x0, x1]: [number, number], [z0, z1]: [number, number], keep: (x: number, z: number) => boolean) => Array.from({ length: many * 3 }, (_, i): Vector3Tuple => { const z = mix(z0, z1, Math.pow(dice(i, 1, seed), 1.6)), x = mix(x0, x1, dice(i, 0, seed)) * clamp(1 + (z1 - z) * 0.04, 1, 3); return [x, rise(x, z) - 0.03, z]; }).filter(([x, , z]) => keep(x, z)).slice(0, many);
