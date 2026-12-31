import { Color, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { NOISE } from '../finale/gl';

/** 1 つの煙の玉：場所・大きさ・濃さ（0〜1）・色合い（0 が土ぼこり、1 がもう 1 つの色） */
export interface Puff { at: [number, number, number]; size: number; dense: number; soot?: number }
/** 日の当たる、もくもくした煙。玉を 1 つずつ、形の決まった所へ置く（粒のまま散らさない）。色は、own で、場所ごとに替えられる */
export function puffs(many: number) {
  const shape = new PlaneGeometry(2, 2), info = new InstancedBufferAttribute(new Float32Array(many * 4), 4), own = { sun: { value: new Vector3() }, tint: { value: new Color('#fff0d8') }, /** 土ぼこりの色と、もう 1 つの色（ふだんは、油の煙） */ dust: { value: new Color().setRGB(0.52, 0.42, 0.30) }, soot: { value: new Color().setRGB(0.17, 0.155, 0.14) } }; shape.setAttribute('info', info);
  const look = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: own, vertexShader: 'attribute vec4 info; varying vec2 q; varying vec4 kind; varying vec3 up, right; void main() { q = position.xy; kind = info; vec4 seen = viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); seen.xy += position.xy * info.x; gl_Position = projectionMatrix * seen; }',
    fragmentShader: `varying vec2 q; varying vec4 kind; uniform vec3 sun, tint, dust, soot; ${NOISE} void main() { vec2 p = q * 2.1 + kind.z * 17.0; float n = noise(p) * 0.6 + noise(p * 2.3 + 4.0) * 0.4, d = length(q) + (n - 0.5) * 0.62, a = smoothstep(0.86, 0.42, d) * kind.y; if (a < 0.004) discard; vec3 f = normalize(vec3(q + (vec2(noise(p + 9.0), noise(p + 23.0)) - 0.5) * 0.9, sqrt(max(0.05, 1.0 - dot(q, q))))); float lit = clamp(dot(f, sun) * 0.62 + 0.42, 0.0, 1.0); gl_FragColor = vec4(mix(dust, soot, kind.w) * tint * mix(vec3(0.42, 0.46, 0.56), vec3(1.55, 1.38, 1.10), lit), a); }` });
  const one = new InstancedMesh(shape, look, many), m = new Matrix4(); one.frustumCulled = false; one.renderOrder = 5; one.count = 0; one.visible = false;
  return { one, own, sun: own.sun, set(list: Puff[]) { one.visible = list.length > 0; one.count = Math.min(many, list.length); list.slice(0, many).forEach(({ at, size, dense, soot = 0 }, i) => { one.setMatrixAt(i, m.makeTranslation(...at)); info.setXYZW(i, size, dense, (i * 0.618) % 1, soot); }); one.instanceMatrix.needsUpdate = info.needsUpdate = true; }, drop() { shape.dispose(); look.dispose(); one.dispose(); } };
}
