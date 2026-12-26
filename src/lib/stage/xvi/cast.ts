import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, type BufferGeometry as Shape, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clay } from '../clay';
import { light } from './light';
import { skin } from './look';

const NEAR = { rim: 5, fill: 1 };
const [LINEN, PALE, RED, WINE, LEATHER, IRON] = ['#b8a88c', '#d6c9ad', '#7a1f1a', '#4a1413', '#2b2320', '#6c7582'];
/** 体の割れ目からもれる火（うさぎが炎をまとうとき） */
const EMBER = 'vec3 e = vRest * 15.0; float crack = abs(sin(e.x + 1.8 * sin(e.y * 0.9 + e.z)) + sin(e.y * 1.3 + 1.6 * sin(e.z * 1.1 - e.x))); add += vec3(1.0, 0.36, 0.08) * prime * (2.6 * smoothstep(0.20, 0.02, crack) + 0.10);';

/** 燃え上がる炎 1 つ。いつもカメラのほうを向く板に、ゆれる形を描く */
export function blaze(wide: number, high: number, seed: number) {
  const own = { on: { value: 0 }, seed: { value: seed } };
  const one = new Mesh(new PlaneGeometry(wide, high).translate(0, high * 0.42, 0), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { ...light, ...own }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 k = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec3 up = normalize((viewMatrix * vec4(modelMatrix[1].xyz, 0.0)).xyz); at.xy += vec2(up.y, -up.x) * position.x * k.x + up.xy * position.y * k.y; gl_Position = projectionMatrix * at; }',
    fragmentShader: 'uniform float time, on, seed; varying vec2 vUv; void main() { vec2 q = vec2(vUv.x * 2.0 - 1.0, vUv.y); float t = time * 2.6 + seed * 9.0; q.x += q.y * (0.24 * sin(q.y * 5.0 - t * 1.7) + 0.13 * sin(q.y * 11.0 - t * 2.9 + 1.0)); float top = 0.86 + 0.10 * sin(t * 1.3) + 0.12 * sin(q.x * 7.0 + t * 2.1), body = pow(max(0.0, 1.0 - q.y / (top * max(0.05, on))), 0.75) * smoothstep(0.0, 0.16, q.y) * 0.78, d = body - abs(q.x) * (0.9 + 0.25 * sin(q.y * 9.0 - t * 2.3)); float a = smoothstep(0.0, 0.20, d), hot = smoothstep(0.10, 0.52, d); gl_FragColor = vec4(mix(vec3(1.0, 0.16, 0.02), vec3(1.0, 0.70, 0.26), hot) * a * (1.1 + 2.2 * hot) * min(1.0, on * 1.6), 1.0); }' }));
  one.renderOrder = 5; one.frustumCulled = false;
  return { one, own };
}

/** 風にあおられる外とう。首から広がり、すそは破れている */
function cloak() {
  const [cols, rows] = [26, 18], spot: number[] = [], tint: number[] = [], uv: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const u = i / cols, v = j / rows, a = (u - 0.5) * 4.1, r = 0.125 + 0.19 * Math.pow(v, 0.8) + 0.016 * Math.sin(u * 34) * v, torn = v > 0.99 ? 0.055 * Math.abs(Math.sin(i * 2.7)) + 0.045 * (i % 3 === 0 ? 1 : 0) : 0;
    spot.push(Math.sin(a) * r, 0.505 - 0.445 * v + torn, Math.cos(a) * r * 0.92 + 0.012); uv.push(u, v);
    const k = 0.75 + 0.25 * Math.sin(u * 34); tint.push(0.195 * k * (1 - 0.35 * v), 0.0145 * k, 0.0125 * k);
    if (i < cols && j < rows) { const p = j * (cols + 1) + i; index.push(p, p + cols + 1, p + 1, p + 1, p + cols + 1, p + cols + 2); }
  }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setIndex(index); one.computeVertexNormals();
  return new Mesh(one, skin({ ...NEAR, side: DoubleSide, thick: 0.4, move: 'float w1 = sin(time * 2.1 - uv.y * 4.2 + uv.x * 3.0), w2 = sin(time * 3.3 - uv.y * 6.0 + uv.x * 7.0), k = uv.y * uv.y; p += vec3(0.20 + 0.055 * w1 + 0.020 * w2, 0.035 + 0.030 * w2, 0.075 * w1 + 0.05) * k * vec3(1.0, 1.0, 1.0); n = normalize(n + vec3(0.35 * w1, 0.0, 0.25 * w2) * k);' }));
}
const uvOf = (shape: Shape) => { if (!shape.getAttribute('uv')) shape.setAttribute('uv', new BufferAttribute(new Float32Array(shape.getAttribute('position').count * 2), 2)); return shape; };

export interface Hero { /** 右手を高く上げる・炎をまとう・頭を垂れる・犬のほうへかがむ（0〜1） */ raise: number; prime: number; bow: number; bend: number; look: number }
export const calmHero = (): Hero => ({ raise: 0, prime: 0, bow: 0, bend: 0, look: 0 });

/** 崖の上のうさぎ：赤い外とうと、背中の大きな剣。前は -z、足もとが原点 */
export async function hero(rest: () => Promise<void>) {
  const prime = { value: 0 }, cloth = skin({ ...NEAR, thick: 0.4, head: 'uniform float prime;', uniforms: { prime }, paint: EMBER }), metal = skin({ ...NEAR, thick: 0.4, paint: 'float s = pow(max(0.0, dot(reflect(-v, n), normalize(glowAt - vAt))), 12.0); add += mix(vec3(0.3, 0.55, 0.9), fire, hot * 0.6) * s * 0.7 * glow;' });
  const all = new Group(), lean = new Group(), head = new Group(), arms = [new Group(), new Group()], ears = [new Group(), new Group()];
  const body = await clay([{ a: [0, 0.30, 0], r: 0.165, size: [1, 1.28, 0.92], color: LEATHER }, { a: [0.078, 0.24, 0], b: [0.088, 0.06, 0.005], r: 0.066, r2: 0.056, color: '#3a3230', twin: true }, { a: [0.09, 0.038, -0.03], r: 0.062, size: [0.95, 0.72, 1.45], color: LEATHER, twin: true, k: 0.03 }, { a: [0, 0.20, 0.165], r: 0.058, color: PALE, k: 0.02 }], 0.016, rest);
  const skull = await clay([{ a: [0, 0.14, 0], r: 0.208, size: [1.07, 0.95, 1], color: LINEN }, { a: [0.085, 0.085, -0.10], r: 0.095, color: LINEN, twin: true, k: 0.08 }, { a: [0, 0.10, -0.205], r: 0.022, color: '#5a4236', k: 0.01 }], 0.016, rest);
  const ear = await clay([{ a: [0, 0.27, 0], r: 0.27, size: [0.25, 1, 0.13], color: LINEN }, { a: [0, 0.03, 0], r: 0.05, color: LINEN }, { a: [0, 0.27, -0.045], r: 0.21, size: [0.17, 1, 0.10], color: '#8d6a5c', k: 0.01 }], 0.013, rest);
  const limb = await clay([{ a: [0, 0, 0], b: [0, -0.165, -0.01], r: 0.052, r2: 0.044, color: LEATHER }, { a: [0, -0.205, -0.012], r: 0.056, color: LINEN, k: 0.02 }], 0.013, rest);
  const scruff = await clay([{ a: [0, 0.505, 0], r: 0.175, size: [1, 0.36, 0.95], color: RED }, { a: [0.05, 0.53, 0.10], r: 0.10, size: [1.2, 0.6, 0.8], color: WINE, twin: true, k: 0.06 }], 0.016, rest);
  head.add(new Mesh(uvOf(skull), cloth), new Mesh(uvOf(weld([-1, 1].map(s => part(new CylinderGeometry(0.042, 0.042, 0.02, 16).rotateX(Math.PI / 2), '#17130f', { at: [s * 0.088, 0.155, -0.19], turn: [0, s * -0.42, 0] })))), cloth));
  ears.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.085, 0.30, 0.02); one.rotation.set(0.10, 0, s * -0.26); one.add(new Mesh(uvOf(ear), cloth)); head.add(one); });
  arms.forEach((one, i) => { one.position.set((i ? 1 : -1) * 0.155, 0.435, -0.01); one.add(new Mesh(uvOf(limb), cloth)); });
  // 背中の大剣：右の肩から、左の腰へ
  const sword = new Mesh(uvOf(weld([part(new BoxGeometry(0.125, 0.78, 0.022), IRON, { at: [0, -0.36, 0] }), part(new CylinderGeometry(0.0885, 0.0, 0.14, 4, 1).rotateY(Math.PI / 4), IRON, { at: [0, -0.82, 0], size: [1, 1, 0.18] }), part(new BoxGeometry(0.030, 0.72, 0.030), '#2f343d', { at: [0, -0.34, 0] }), part(new BoxGeometry(0.27, 0.036, 0.046), '#8a7a4e', { at: [0, 0.045, 0] }), part(new CylinderGeometry(0.017, 0.017, 0.21, 10), '#3c211c', { at: [0, 0.16, 0] }), part(new SphereGeometry(0.030, 10, 8), '#8a7a4e', { at: [0, 0.275, 0] })])), metal);
  sword.position.set(0.10, 0.50, 0.235); sword.rotation.set(0.10, 0.05, -0.56);
  const flames = [blaze(0.42, 0.86, 1), blaze(0.42, 0.86, 2), blaze(0.50, 0.72, 3)]; ears.forEach((one, i) => { flames[i].one.position.set(0, 0.10, 0); one.add(flames[i].one); }); flames[2].one.position.set(0, -0.26, -0.01); flames[2].one.rotation.x = Math.PI; arms[1].add(flames[2].one);
  head.position.y = 0.50; lean.add(new Mesh(uvOf(body), cloth), new Mesh(uvOf(scruff), cloth), cloak(), sword, ...arms, head); all.add(lean);
  const palm = new Vector3();
  return {
    all, head,
    pose({ raise, prime: burn, bow, bend, look }: Hero, time: number) {
      const breath = Math.sin(time * 1.5), gust = Math.sin(time * 0.7) * 0.5 + Math.sin(time * 1.63 + 1) * 0.3; prime.value = burn;
      lean.rotation.set(0, 0, -0.21 * bend); lean.scale.y = 1 + 0.010 * breath;
      head.rotation.set(0.10 - 0.42 * bow + 0.012 * breath + 0.14 * raise, look, 0.02 * gust - 0.20 * bend);
      ears.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(0.18 + 0.05 * gust - 0.5 * bow, 0, s * -0.27 - 0.17 - 0.05 * gust + s * 0.10 * burn); });
      arms[0].rotation.set(0.12 + 0.9 * bow, 0, -0.22 + 0.55 * bow); arms[1].rotation.set(0.10 + 2.85 * raise + 0.9 * bow, 0, 0.22 - 0.30 * raise - 0.55 * bow + 1.75 * bend);
      flames.forEach(({ own }, i) => { own.on.value = i < 2 ? burn : Math.min(1, raise * 1.2) * Math.min(1, burn * 2 + raise * 0.6); });
      // まわりを照らすのは、手の火
      light.torchOn.value = Math.max(flames[2].own.on.value, burn) * (0.85 + 0.10 * Math.sin(time * 11) + 0.05 * Math.sin(time * 17.3)); light.torch.value.copy(arms[1].localToWorld(palm.set(0, -0.5, 0)));
    },
  };
}

export interface Hound { /** 立ち上がる・しっぽを振る・首をかしげる（0〜1） */ up: number; wag: number; tilt: number; look: number }
/** 大きな猟犬。うさぎのとなりに、すわっている。前は -z */
export async function hound(rest: () => Promise<void>) {
  const [FUR, LIGHT, DARK] = ['#7d8794', '#b5bcc4', '#4a525e'], coat = skin({ ...NEAR, thick: 0.4 }), all = new Group(), trunk = new Group(), head = new Group(), tail = new Group();
  const body = await clay([
    { a: [0, 0.245, 0.17], r: 0.215, size: [0.98, 0.98, 1.05], color: FUR }, { a: [0, 0.34, 0.08], b: [0, 0.66, -0.12], r: 0.195, r2: 0.150, color: FUR, k: 0.10 }, { a: [0, 0.52, -0.17], r: 0.135, size: [0.95, 1.25, 0.9], color: LIGHT, k: 0.06 }, { a: [0, 0.68, -0.12], b: [0, 0.85, -0.17], r: 0.130, r2: 0.105, color: FUR, k: 0.08 }, { a: [0, 0.60, 0.02], r: 0.15, size: [0.9, 1.1, 0.8], color: DARK, k: 0.05 },
    { a: [0.088, 0.48, -0.19], b: [0.092, 0.05, -0.235], r: 0.062, r2: 0.044, color: FUR, twin: true, k: 0.05 }, { a: [0.092, 0.034, -0.265], r: 0.048, size: [1, 0.7, 1.4], color: LIGHT, twin: true, k: 0.03 }, { a: [0.165, 0.20, 0.09], r: 0.135, size: [0.68, 1, 1.25], color: FUR, twin: true, k: 0.05 }, { a: [0.185, 0.04, 0.04], b: [0.185, 0.036, -0.12], r: 0.044, r2: 0.040, color: LIGHT, twin: true, k: 0.04 }], 0.019, rest);
  const skull = await clay([{ a: [0, 0.03, -0.02], r: 0.112, size: [1, 0.92, 1.12], color: FUR }, { a: [0, 0.005, -0.10], b: [0, -0.022, -0.245], r: 0.066, r2: 0.041, color: LIGHT, k: 0.05 }, { a: [0, -0.008, -0.280], r: 0.021, color: '#15161a', k: 0.01 }, { a: [0.075, -0.02, 0.0], r: 0.062, size: [0.8, 1.1, 0.9], color: LIGHT, twin: true, k: 0.05 }, { a: [0.062, 0.10, 0.015], b: [0.088, 0.228, 0.030], r: 0.044, r2: 0.009, color: DARK, twin: true, k: 0.03 }, { a: [0, 0.075, -0.07], r: 0.045, size: [0.7, 0.7, 1.3], color: DARK, k: 0.03 }], 0.013, rest);
  const brush = await clay([{ a: [0, 0, 0], b: [0.05, -0.03, 0.17], r: 0.040, r2: 0.066, color: FUR }, { a: [0.05, -0.03, 0.17], b: [0.17, -0.03, 0.31], r: 0.066, r2: 0.026, color: FUR }, { a: [0.17, -0.03, 0.31], r: 0.030, color: LIGHT, k: 0.04 }], 0.016, rest);
  head.position.set(0, 0.90, -0.18); tail.position.set(0, 0.11, 0.36); head.add(new Mesh(uvOf(skull), coat), new Mesh(uvOf(weld([-1, 1].map(s => part(new SphereGeometry(0.0155, 10, 8), '#0d0e12', { at: [s * 0.052, 0.045, -0.118] })))), coat)); tail.add(new Mesh(uvOf(brush), coat)); trunk.add(new Mesh(uvOf(body), coat), head, tail); all.add(trunk);
  return { all, head, pose({ up, wag, tilt, look }: Hound, time: number) { const breath = Math.sin(time * 2.1); trunk.scale.set(1 + 0.006 * breath, 1 + 0.05 * up, 1); trunk.rotation.x = -0.10 * up; trunk.position.y = 0.03 * up; head.rotation.set(0.05 + 0.03 * breath + 0.24 * up, look, 0.34 * tilt); tail.rotation.set(0.35 * up, 0.3 * Math.sin(time * (1.1 + 13 * wag)) * (0.25 + 1.5 * wag), 0); } };
}

/** 耳の長いふくろう。声を運ぶ。前は +z */
export async function owl(rest: () => Promise<void>) {
  const [DOWN, BACK, FACE] = ['#8a8f9c', '#4b5262', '#c9ccd2'], eyes = { value: 0 }, coat = skin({ ...NEAR, thick: 0.5 }), eye = skin({ ...NEAR, thick: 0.5, head: 'uniform float eyes;', uniforms: { eyes }, paint: 'add += mix(vec3(0.9, 0.55, 0.12) * 0.55, vec3(0.45, 0.85, 1.0) * 3.4, eyes);' }), all = new Group(), head = new Group();
  const body = await clay([{ a: [0, 0.27, 0], r: 0.205, size: [1, 1.32, 0.92], color: BACK }, { a: [0, 0.25, 0.075], r: 0.165, size: [0.92, 1.3, 0.8], color: FACE, k: 0.02 }, { a: [0.185, 0.27, -0.01], r: 0.19, size: [0.30, 1.25, 0.82], turn: [0.1, 0, 0.10], color: DOWN, twin: true, k: 0.02 }, { a: [0.075, 0.015, 0.06], r: 0.045, size: [1, 0.6, 1.4], color: '#6b5a3a', twin: true, k: 0.02 }, { a: [0, 0.10, -0.17], r: 0.11, size: [0.9, 1.4, 0.4], turn: [0.5, 0, 0], color: BACK, k: 0.05 }], 0.017, rest);
  const skull = await clay([{ a: [0, 0.10, 0], r: 0.178, size: [1.08, 0.94, 0.96], color: BACK }, { a: [0.074, 0.095, 0.105], r: 0.092, size: [1, 1.1, 0.7], color: FACE, twin: true, k: 0.02 }, { a: [0, 0.055, 0.190], r: 0.028, size: [0.8, 1.6, 1], color: '#b98a34', k: 0.01 }, { a: [0.085, 0.36, -0.01], r: 0.20, size: [0.22, 1, 0.13], turn: [0, 0, -0.24], color: DOWN, twin: true, k: 0.05 }], 0.014, rest);
  head.position.y = 0.47; head.add(new Mesh(uvOf(skull), coat), new Mesh(uvOf(weld([-1, 1].flatMap(s => [part(new CylinderGeometry(0.046, 0.046, 0.02, 20).rotateX(Math.PI / 2), '#e0a53a', { at: [s * 0.076, 0.105, 0.168], turn: [0, s * 0.30, 0] })]))), eye), new Mesh(uvOf(weld([-1, 1].map(s => part(new CylinderGeometry(0.020, 0.020, 0.012, 14).rotateX(Math.PI / 2), '#0a0b0e', { at: [s * 0.079, 0.105, 0.181], turn: [0, s * 0.30, 0] })))), coat)); all.add(new Mesh(uvOf(body), coat), head);
  return { all, head, eyes };
}
