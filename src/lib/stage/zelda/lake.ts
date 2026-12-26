import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { AIR, light, SUNLIT } from './look';
import { heaven } from './sky';
import { GROUND, WATER } from './land';

/** 池と川。浅い所は底が透け、深い所は青緑。空の色を映し、岸に、細い白い線が寄せる */
export function lake(ground: Record<string, { value: unknown }>) {
  const water = new Mesh(new PlaneGeometry(800, 1200).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...light, ...heaven, ...ground, ring: { value: Array.from({ length: 6 }, () => [0, 0, -9]).flat() } },
    vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${AIR}${SUNLIT}${GROUND} uniform vec3 top, mid, low; uniform float ring[18]; varying vec3 vAt;
      float ripple(vec2 p) { return sin(p.x * 1.3 + time * 0.9 + sin(p.y * 0.9 - time * 0.5) * 1.4) * sin(p.y * 1.7 - time * 0.7 + sin(p.x * 0.7 + time * 0.3) * 1.2); }
      void main() {
        vec2 p = vAt.xz, e = vec2(0.12, 0.0); float deep = max(0.0, vAt.y - groundAt(p).x);
        vec2 lean = vec2(ripple(p + e) - ripple(p - e), ripple(p + e.yx) - ripple(p - e.yx)) * 0.10; float crest = 0.0;
        // 物が落ちた所から広がる輪
        for (int i = 0; i < 6; i++) { float age = time - ring[i * 3 + 2]; if (age > 5.0) continue; vec2 d = p - vec2(ring[i * 3], ring[i * 3 + 1]); float r = length(d), w = exp(-pow((r - age * 2.2) * 2.4, 2.0)) * exp(-age * 0.8); crest += w; lean += d / max(r, 0.1) * w * 0.5; }
        vec3 v = normalize(vAt - cameraPosition), n = normalize(vec3(-lean.x, 1.0, -lean.y)), r = reflect(v, n); float y = max(0.0, r.y);
        vec3 sky = mix(mix(low, mid, smoothstep(0.0, 0.22, y)), top, smoothstep(0.15, 0.7, y));
        vec3 body = mix(vec3(0.20, 0.42, 0.38), vec3(0.035, 0.17, 0.20), smoothstep(0.0, 1.5, deep)) * (shadeTone * 0.6 + sunTone * 0.5 * sunlit(vAt));
        float glance = 0.06 + 0.94 * pow(1.0 - max(0.0, dot(-v, n)), 4.0);
        vec3 c = mix(body, sky, glance * 0.85) + sunTone * smoothstep(0.985, 0.998, dot(r, sunWay)) * 0.8;
        float shore = smoothstep(0.30, 0.0, abs(deep - 0.10 - 0.05 * sin(time * 0.8 + p.x * 0.3 + p.y * 0.2)) * 5.0) * smoothstep(0.0, 0.04, deep);
        c += (skyTone + sunTone * 0.4) * (shore * 0.5 + crest * 0.5);
        gl_FragColor = vec4(air(c, vAt), clamp(smoothstep(0.0, 0.7, deep) * 0.62 + glance * 0.6 + shore * 0.3 + crest * 0.3 + 0.12, 0.0, 0.97) * smoothstep(0.0, 0.05, deep));
        #include <colorspace_fragment>
      }` }));
  water.position.set(0, WATER, -460); water.renderOrder = 3;
  let next = 0;
  return { water, drop(x: number, z: number) { const ring = (water.material as ShaderMaterial).uniforms.ring.value as number[]; ring.splice(next * 3, 3, x, z, light.time.value); next = (next + 1) % 6; } };
}
