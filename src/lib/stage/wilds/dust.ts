import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import { dice } from '../maths';
import { AIR, LIT, light } from './look';

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
/** 煙の色：砂ぼこり・救難信号の赤・湯気・焦げた黒・火の粉 */
export type Tone = 0 | 1 | 2 | 3 | 4;
interface Puff { at: Vector3; go: Vector3; size: number; grow: number; age: number; life: number; dense: number; tone: Tone; seed: number; rise: number }

/** もこもこした煙。ふちのやわらかい玉を、少しずつ大きくしながら、風に流す */
export function smoke(many: number) {
  const one = new InstancedBufferGeometry(), spot = new InstancedBufferAttribute(new Float32Array(many * 4), 4).setUsage(DynamicDrawUsage), look = new InstancedBufferAttribute(new Float32Array(many * 3), 3).setUsage(DynamicDrawUsage), all: Puff[] = []; let count = 0;
  one.setAttribute('position', new BufferAttribute(QUAD, 3)); one.setIndex([0, 1, 2, 2, 1, 3]); one.setAttribute('spot', spot); one.setAttribute('look', look);
  const mesh = new Mesh(one, new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...light },
    vertexShader: 'attribute vec4 spot; attribute vec3 look; varying vec2 vQ; varying vec3 vAt, vLook; void main() { vec4 v = viewMatrix * vec4(spot.xyz, 1.0); float a = look.z * 6.283, s = sin(a), c = cos(a); vQ = position.xy; v.xy += mat2(c, s, -s, c) * position.xy * spot.w; vAt = spot.xyz; vLook = look; gl_Position = projectionMatrix * v; }',
    fragmentShader: `${AIR}${LIT} varying vec2 vQ; varying vec3 vAt, vLook;
      void main() {
        float r = length(vQ); if (r > 1.0) discard; float n = soft(vec3(vQ * 0.075 + vLook.z * 3.7, vLook.z + time * 0.006)) * 0.6 + soft(vec3(vQ * 0.17 + vLook.z * 9.1, vLook.z * 2.0)) * 0.4, k = smoothstep(0.98, vLook.y > 0.5 && vLook.y < 1.5 ? 0.42 : 0.12, r + (n - 0.5) * 1.1) * vLook.x; vec3 v = normalize(vAt - cameraPosition);
        float fore = pow(max(0.0, dot(v, sunWay)), 4.0); vec3 body = vLook.y < 0.5 ? mix(hazeTone, hazeSun, 0.35 + 0.65 * fore) * 0.92 : vLook.y < 1.5 ? mix(vec3(0.30, 0.012, 0.022), vec3(0.98, 0.17, 0.11), smoothstep(-0.15, 1.05, 0.5 + 0.5 * vQ.y + (n - 0.5) * 2.4)) : vLook.y < 2.5 ? vec3(0.86, 0.84, 0.80) : vLook.y < 3.5 ? vec3(0.045, 0.04, 0.045) : vec3(3.2, 1.1, 0.25);
        vec3 c = body; if (vLook.y > 0.5 && vLook.y < 3.5) { float top = 0.5 + 0.5 * vQ.y + (n - 0.5) * 2.4; c = body * (skyTone * 0.9 + sunTone * (0.16 + 0.55 * clamp(top, 0.0, 1.0) + 0.5 * fore)); for (int i = 0; i < 2; i++) { vec3 to = lamps[i].xyz - vAt; c += body * lampTones[i] * lamps[i].w * 0.6 / (0.5 + dot(to, to)); } }
        gl_FragColor = show(air(c, vAt)); gl_FragColor.a = k;
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 6;
  return {
    mesh,
    puff(at: Vector3, { go = [0, 0, 0], size = 0.6, grow = 0.6, life = 2, dense = 0.5, tone = 0, rise = 0 }: { go?: [number, number, number]; size?: number; grow?: number; life?: number; dense?: number; tone?: Tone; rise?: number } = {}) { const puff = { at: at.clone(), go: new Vector3(...go), size, grow, age: 0, life, dense, tone, seed: dice(count++, 7, 3), rise }; if (all.length < many) all.push(puff); else all[count % many] = puff; },
    /** air は、横の風の強さ */
    tick(dt: number, air: number) {
      let n = 0; all.sort((a, b) => b.at.distanceToSquared(eye) - a.at.distanceToSquared(eye));
      for (let i = all.length - 1; i >= 0; i--) { const one = all[i]; one.age += dt; if (one.age >= one.life) all.splice(i, 1); }
      for (const one of all) { const t = one.age / one.life; one.go.multiplyScalar(Math.exp(-dt * 1.1)); one.go.y += one.rise * dt; one.at.addScaledVector(one.go, dt); one.at.x += air * dt * 1.6 * Math.min(1, t * 2.5); spot.setXYZW(n, one.at.x, one.at.y, one.at.z, one.size + one.grow * Math.sqrt(t) * one.life ** 0.5); look.setXYZ(n, one.dense * Math.min(1, t * 9) * (1 - t) ** 1.4, one.tone, one.seed); n++; }
      one.instanceCount = n; spot.needsUpdate = look.needsUpdate = true; mesh.visible = n > 0;
    },
    clear() { all.length = 0; },
    face(at: Vector3) { eye.copy(at); },
  };
}
const eye = new Vector3();
export type Smoke = ReturnType<typeof smoke>;

/** 風に飛ばされる、わらと草の切れはし。風が強いほど、たくさん見える */
export function straws(many: number) {
  const one = new InstancedBufferGeometry(), seat = new Float32Array(many * 4), own = { strength: { value: 0 }, mid: { value: new Vector3() } }; for (let i = 0; i < many; i++) seat.set([dice(i, 1, 57), dice(i, 2, 57), dice(i, 3, 57), dice(i, 4, 57)], i * 4);
  one.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 0, 1, 0, 0, -1, 0, 1, 0, 0]), 3)); one.setIndex([0, 2, 1, 1, 2, 3]); one.setAttribute('seat', new InstancedBufferAttribute(seat, 4)); one.instanceCount = many;
  const mesh = new Mesh(one, new ShaderMaterial({
    side: 2, uniforms: { ...light, ...own },
    vertexShader: `attribute vec4 seat; uniform vec3 mid; uniform float strength; varying vec3 vC; ${AIR}
      void main() {
        const vec3 span = vec3(26.0, 9.0, 22.0); vec3 q = seat.xyz * span; q.x += wind.z * (0.7 + 0.6 * seat.w); q.y += 0.5 * sin(wind.z * 0.35 + seat.w * 40.0) - time * 0.08; q.z += 0.8 * sin(wind.z * 0.21 + seat.x * 30.0); vec3 w = q + floor((mid - q) / span + 0.5) * span;
        float spin = wind.z * (0.6 + seat.y) + seat.w * 20.0, big = step(seat.w, strength) * (0.6 + 0.8 * seat.y), far = distance(w, cameraPosition); vec3 a = normalize(vec3(cos(spin * 0.4), 0.35 * sin(spin), 0.4 * sin(spin * 0.7))), b = normalize(cross(a, vec3(0.2, 1.0, sin(spin))));
        vec3 p = w + (a * position.x * 0.066 + b * position.y * 0.008) * big; vC = air(mix(vec3(0.80, 0.55, 0.22), vec3(0.96, 0.80, 0.46), seat.y) * (sunTone * 0.42 + skyTone * 0.6), p) ; gl_Position = far < 3.4 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `varying vec3 vC; uniform float glare; void main() { vec3 c = vC * glare; gl_FragColor = vec4(clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  mesh.frustumCulled = false;
  return { mesh, set(strength: number, at: Vector3) { own.strength.value = strength; own.mid.value.copy(at); mesh.visible = strength > 0.01; } };
}
