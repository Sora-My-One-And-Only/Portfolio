import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial, type Vector3 } from 'three';
import { AIR, light } from './look';

/** 焚き火の炎。いつも、こちらを向く 1 枚の中で、もやが、上へ流れながら、先細りに燃える */
export function flames(wide: number, high: number) {
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3)); one.setIndex([0, 1, 2, 2, 1, 3]);
  const own = { size: { value: [wide, high] }, heat: { value: 1 } }, all = new Group(), mesh = new Mesh(one, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...light, ...own },
    vertexShader: 'uniform vec2 size; uniform vec3 wind; varying vec2 q; varying vec3 vAt; void main() { q = position.xy; vec3 o = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 p = o + r * position.x * size.x + vec3(wind.x * 0.22 * position.y * position.y, position.y * size.y, 0.0); vAt = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: `${AIR} uniform mediump sampler3D grain; uniform float heat; varying vec2 q; varying vec3 vAt;
      float cloud(vec2 p, float z) { return texture(grain, vec3(p, z)).r * 0.6 + texture(grain, vec3(p * 2.3, z + 0.4)).r * 0.4; }
      void main() {
        float y = q.y, n = cloud(vec2(q.x * 0.045, y * 0.075 - time * 0.085), time * 0.012), m = cloud(vec2(q.x * 0.10 + 0.5, y * 0.13 - time * 0.15), time * 0.02 + 0.3);
        float x = q.x + (n - 0.5) * 1.7 * y, body = 1.0 - abs(x) / (0.62 * (1.0 - 0.75 * y) + 0.02), k = smoothstep(0.0, 0.55, body + (m - 0.5) * 1.5 * (0.35 + y)) * smoothstep(1.0, 0.55, y + (n - 0.5) * 0.6) * smoothstep(0.0, 0.08, y);
        vec3 c = mix(vec3(1.05, 0.13, 0.010), vec3(2.5, 0.92, 0.13), smoothstep(0.30, 1.05, k * (1.20 - y * 0.95) * (0.55 + 0.9 * m))); gl_FragColor = show(c * heat); gl_FragColor.rgb *= smoothstep(0.02, 0.7, k) * heat;
        #include <colorspace_fragment>
      }`,
  })); mesh.frustumCulled = false; mesh.renderOrder = 7; all.add(mesh);
  return { all, set(at: Vector3, heat: number) { all.position.copy(at); own.heat.value = heat; mesh.visible = heat > 0.01; } };
}
