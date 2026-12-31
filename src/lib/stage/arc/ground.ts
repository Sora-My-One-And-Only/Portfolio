import { BufferAttribute, BufferGeometry, Mesh, Scene, ShaderMaterial, Vector3 } from 'three';
import type { Plan } from './survey';

/** ページの座標。どの絵も、これで、いまどの章の上にいるかを知る。leaf：窓の幅・いま下りた長さ・描く画素の幅と高さ */
export const page = { leaf: { value: new Vector3(16, 0, 1) }, tops: { value: new Float32Array(6) }, sun: { value: new Vector3(0, 0, 1) }, ring: { value: new Vector3(0, -55, 1) }, time: { value: 0 } };
export const PAGE = `uniform vec3 leaf, sun, ring; uniform float tops[6], time;
/** 画素から、ページの上の場所へ */
vec2 paper() { return vec2(gl_FragCoord.x / leaf.z * leaf.x - leaf.x * 0.5, gl_FragCoord.y / leaf.z * leaf.x - 10.0 - leaf.y); }
/** 章の境目は、大きな円の一部。明るい章は下からふくらみ、暗い章は上から沈む */
float brim(int i, float x) { float k = x / (leaf.x * 0.5), swell = i == 1 || i == 3 ? 0.62 : i == 5 ? 0.55 : -0.50; return tops[i] + swell * (1.0 - k * k); }`;
const FRAGMENT = `${PAGE}
vec3 night(vec2 p, vec2 heart, vec3 warm) { float d = length(p - heart); return mix(vec3(0.052, 0.027, 0.090), warm, exp(-d * d * 0.030)); }
vec3 tone(int i, vec2 p, float soft) {
  float v = (tops[i] - p.y) / 10.0;
  if (i == 0) { vec3 c = night(p, sun.xy, vec3(0.125, 0.055, 0.215)); float d = length(p - sun.xy) - sun.z, in1 = smoothstep(soft, -soft, d); vec3 disc = mix(vec3(0.070, 0.034, 0.150), vec3(0.235, 0.098, 0.390), smoothstep(-1.1, 1.0, (p.y - sun.y) / sun.z)); c = mix(c, disc, in1); return mix(c, vec3(0.47, 0.32, 0.70), 0.75 * smoothstep(0.022 + soft, 0.022 - soft, abs(d))); }
  if (i == 1 || i == 3) return mix(vec3(0.925, 0.882, 0.808), vec3(0.890, 0.832, 0.736), clamp(v, 0.0, 1.0) * 0.8);
  if (i == 2) return mix(vec3(0.088, 0.046, 0.150), vec3(0.120, 0.060, 0.205), clamp(v, 0.0, 1.0));
  if (i == 4) { vec3 c = mix(mix(mix(vec3(0.090, 0.040, 0.165), vec3(0.330, 0.090, 0.250), smoothstep(0.02, 0.36, v)), vec3(0.800, 0.250, 0.170), smoothstep(0.30, 0.58, v)), vec3(1.0, 0.600, 0.220), smoothstep(0.52, 0.72, v));
    // 沈んだ日の、にじんだ光
    vec2 d = vec2((p.x + leaf.x * 0.10) * 0.12, (v - 0.70) * 2.6); return c + vec3(0.30, 0.24, 0.10) * exp(-dot(d, d) * 2.2) * smoothstep(0.30, 0.70, v); }
  return night(p, ring.xy, vec3(0.260, 0.095, 0.150));
}
void main() {
  vec2 p = paper(); float soft = leaf.x / leaf.z; vec3 c = tone(0, p, soft);
  for (int i = 1; i < 6; i++) { float d = brim(i, p.x) - p.y; if (d > -soft) c = mix(c, tone(i, p, soft), smoothstep(-soft, soft, d)); }
  gl_FragColor = vec4(c, 1.0);
}`;

/** 6 つの章の地の色。章と章は、大きな円弧で分かれる */
export function ground() {
  const shape = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), one = new Mesh(shape, new ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: FRAGMENT, uniforms: page, depthTest: false, depthWrite: false })), scene = new Scene();
  one.frustumCulled = false; scene.add(one);
  return {
    scene,
    set({ tops, at }: Plan) { page.tops.value.set(tops); if (at.sun) page.sun.value.set(at.sun.x, at.sun.y, at.sun.w / 2); if (at.ring) page.ring.value.set(at.ring.x, at.ring.y, at.ring.w / 2); },
    /** 専用ページのうしろ：暗い章の地だけにする */
    alone() { page.tops.value.set([1e3, 1e3, 1e3, -1e3, -1e3, -1e3]); },
    drop() { shape.dispose(); one.material.dispose(); },
  };
}
