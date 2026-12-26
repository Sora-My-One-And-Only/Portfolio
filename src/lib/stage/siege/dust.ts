import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import { dice } from '../maths';
import { AIR, type Den, light, LIT } from './look';
import { SUNLIT } from '../sunlit';

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), eye = new Vector3();
/** 粉の色：石こう・れんが・鉄（湯気のような煙）・木・コンクリート */
export type Tone = 0 | 1 | 2 | 3 | 4;
interface Puff { at: Vector3; go: Vector3; size: number; grow: number; age: number; life: number; dense: number; tone: Tone; seed: number }
const quads = (many: number) => { const one = new InstancedBufferGeometry(), spot = new InstancedBufferAttribute(new Float32Array(many * 4), 4).setUsage(DynamicDrawUsage), look = new InstancedBufferAttribute(new Float32Array(many * 3), 3).setUsage(DynamicDrawUsage); one.setAttribute('position', new BufferAttribute(QUAD, 3)); one.setIndex([0, 1, 2, 2, 1, 3]); one.setAttribute('spot', spot); one.setAttribute('look', look); one.instanceCount = 0; return { one, spot, look }; };

/** 壁が破れたときの粉。日の筋の中に入った所だけ、明るく光る */
export function smoke(room: Den, many: number) {
  const { one, spot, look } = quads(many), all: Puff[] = []; let count = 0;
  const mesh = new Mesh(one, new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...light, ...room },
    vertexShader: 'attribute vec4 spot; attribute vec3 look; varying vec2 vQ; varying vec3 vAt, vLook; void main() { vec4 v = viewMatrix * vec4(spot.xyz, 1.0); float a = look.z * 6.283, s = sin(a), c = cos(a); vQ = position.xy; v.xy += mat2(c, s, -s, c) * position.xy * spot.w; vAt = (inverse(viewMatrix) * v).xyz; vLook = look; gl_Position = projectionMatrix * v; }',
    fragmentShader: `${AIR}${SUNLIT}${LIT} varying vec2 vQ; varying vec3 vAt, vLook;
      void main() {
        float r = length(vQ); if (r > 1.0) discard; float n = soft(vec3(vQ * 0.075 + vLook.z * 3.7, vLook.z + time * 0.006)) * 0.6 + soft(vec3(vQ * 0.17 + vLook.z * 9.1, vLook.z * 2.0)) * 0.4, k = smoothstep(0.98, 0.10, r + (n - 0.5) * 1.1) * vLook.x * smoothstep(0.25, 1.1, distance(vAt, cameraPosition));
        vec3 body = vLook.y < 0.5 ? vec3(0.62, 0.60, 0.56) : vLook.y < 1.5 ? vec3(0.50, 0.33, 0.26) : vLook.y < 2.5 ? vec3(0.45, 0.47, 0.50) : vLook.y < 3.5 ? vec3(0.55, 0.42, 0.29) : vec3(0.48, 0.47, 0.45);
        vec3 c = body * (cool * 1.7 + sunTone * (0.030 * open + 0.34 * through(vAt)) + lampTones[0] * lamps[0].w * 0.10 / (0.6 + dot(lamps[0].xyz - vAt, lamps[0].xyz - vAt))); gl_FragColor = show(air(c, vAt)); gl_FragColor.a = k;
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 6;
  return {
    mesh,
    puff(at: Vector3, { go = [0, 0, 0], size = 0.3, grow = 0.6, life = 2, dense = 0.5, tone = 0 }: { go?: [number, number, number]; size?: number; grow?: number; life?: number; dense?: number; tone?: Tone } = {}) { const puff = { at: at.clone(), go: new Vector3(...go), size, grow, age: 0, life, dense, tone, seed: dice(count++, 7, 3) }; if (all.length < many) all.push(puff); else all[count % many] = puff; },
    tick(dt: number, from: Vector3) {
      eye.copy(from); let n = 0; for (let i = all.length - 1; i >= 0; i--) { const puff = all[i]; puff.age += dt; if (puff.age >= puff.life) all.splice(i, 1); } all.sort((a, b) => b.at.distanceToSquared(eye) - a.at.distanceToSquared(eye));
      for (const puff of all) { const t = puff.age / puff.life; puff.go.multiplyScalar(Math.exp(-dt * 1.9)); puff.go.y -= dt * 0.05; puff.at.addScaledVector(puff.go, dt); puff.at.y = Math.max(0.08, puff.at.y); spot.setXYZW(n, puff.at.x, puff.at.y, puff.at.z, puff.size + puff.grow * Math.sqrt(t)); look.setXYZ(n, puff.dense * Math.min(1, t * 12) * (1 - t) ** 1.5, puff.tone, puff.seed); n++; }
      one.instanceCount = n; spot.needsUpdate = look.needsUpdate = true; mesh.visible = n > 0;
    },
    clear() { all.length = 0; },
  };
}
export type Smoke = ReturnType<typeof smoke>;

/** 部屋に浮いている、細かなちり。日の筋の中に入ったものだけが、きらりと見える */
export function motes(room: Den, many: number) {
  const one = new InstancedBufferGeometry(), seat = new Float32Array(many * 4), own = { mid: { value: new Vector3() }, high: { value: 900 } }; for (let i = 0; i < many; i++) seat.set([dice(i, 1, 57), dice(i, 2, 57), dice(i, 3, 57), dice(i, 4, 57)], i * 4);
  one.setAttribute('position', new BufferAttribute(QUAD, 3)); one.setIndex([0, 1, 2, 2, 1, 3]); one.setAttribute('seat', new InstancedBufferAttribute(seat, 4)); one.instanceCount = many;
  const mesh = new Mesh(one, new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...light, ...room, ...own },
    vertexShader: `attribute vec4 seat; uniform vec3 mid; uniform float high; varying vec2 vQ; varying vec4 vC; ${AIR}
      void main() {
        const vec3 span = vec3(6.0, 3.0, 7.0); vec3 q = seat.xyz * span; q += vec3(0.22 * sin(time * 0.21 + seat.w * 40.0), -time * 0.018 * (0.5 + seat.w) + 0.10 * sin(time * 0.33 + seat.x * 30.0), 0.18 * sin(time * 0.17 + seat.y * 30.0)); vec3 w = q + floor((mid - q) / span + 0.5) * span;
        vec4 v = viewMatrix * vec4(w, 1.0); float far = -v.z, lit = through(w), px = 1.1 + 1.7 * seat.w * seat.w; vQ = position.xy; v.xy += position.xy * px * far * 1.3 / high; gl_Position = lit < 0.02 || far < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; vC = vec4(clamp(show(sunTone * 0.55).rgb, 0.0, 1.0), lit * smoothstep(0.5, 1.4, far) * smoothstep(6.5, 4.0, far) * (0.35 + 0.6 * seat.w));
      }`,
    fragmentShader: 'varying vec2 vQ; varying vec4 vC; void main() { gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(1.0, 0.1, length(vQ)));\n#include <colorspace_fragment>\n}',
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 5;
  return { mesh, set(at: Vector3, high: number, on: boolean) { own.mid.value.copy(at); own.high.value = high; mesh.visible = on; } };
}
