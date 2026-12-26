import { Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial } from 'three';
import { type Air, BRUSH } from './gouache';

/** 本を置いた、木の机。横に渡した板を、水粉の 4 色で塗る */
export function desk(sky: Air) {
  const m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: sky, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: `uniform vec4 pane; ${BRUSH}
    float cut(float at, float x, float w) { return smoothstep(at - w, at + w, x); }
    void main() {
      vec2 q = (gl_FragCoord.xy - pane.xy) / pane.w, w = vec2(q.x, q.y * 5.4 + 0.3); float row = floor(w.y), v = fract(w.y), id = h31(vec3(row, 3.0, 7.0)), x = q.x * 1.0 + id * 9.0;
      float hair = n3(vec3(x * 1.3, v * 16.0 + row * 9.0, 1.0)) * 0.6 + n3(vec3(x * 3.6, v * 44.0 + row * 9.0, 4.0)) * 0.4, knot = length(vec2((fract(x * 0.42) - 0.5) * 3.2, v - 0.35 - 0.3 * id)); hair += 0.25 * sin(knot * 34.0) * exp(-knot * 5.0);
      float light = 0.60 * smoothstep(1.5, -0.1, q.x * 0.55 + (1.0 - q.y) * 0.75), t = id * 0.34 + (hair - 0.5) * 0.95 + light * 0.62 + 0.10; vec3 c = mix(vec3(0.475, 0.290, 0.180), vec3(0.610, 0.400, 0.240), cut(0.26, t, 0.02)); c = mix(c, vec3(0.725, 0.500, 0.305), cut(0.52, t, 0.02)); c = mix(c, vec3(0.835, 0.620, 0.390), cut(0.82, t, 0.02));
      float gap = min(v, 1.0 - v), wob = 0.012 + 0.016 * n3(vec3(q.x * 7.0, row, 2.0)); c = mix(vec3(0.235, 0.135, 0.120), c, cut(wob, gap, 0.006)); c = mix(c, vec3(0.900, 0.700, 0.460), (1.0 - cut(0.030, abs(v - 0.945), 0.008)) * cut(0.55, hair + light * 0.3, 0.02) * 0.7); gl_FragColor = vec4(c, 1.0);
    }` });
  const one = new Mesh(new PlaneGeometry(1, 1), m); one.frustumCulled = false; const scene = new Scene(); scene.add(one); return { scene, camera: new PerspectiveCamera() };
}
