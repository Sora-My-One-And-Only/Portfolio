import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector2, Vector4 } from 'three';
import { dice } from '../maths';
import { GROUND } from './land';
import { AIR, LIT, light, SUNLIT, WIND } from './look';
import { crop } from './season';

type Kind = 'blade' | 'tuft' | 'ear' | 'flower';
const SHAPES: Record<Kind, { p: number[]; index?: number[] }> = {
  blade: { p: [-0.5, 0, 0, 0.5, 0, 0, -0.42, 0.36, 0, 0.42, 0.36, 0, -0.24, 0.72, 0, 0.24, 0.72, 0, 0, 1, 0], index: [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6] },
  // 遠くの草：1 株に、細い葉を 5 本
  tuft: { p: [[-0.9, -1.5, 0.80], [-0.45, -0.55, 0.96], [0, 0.15, 1], [0.45, 0.75, 0.92], [0.9, 1.7, 0.76]].flatMap(([x, lean, y]) => [x - 0.17, 0, 0, x + 0.17, 0, 0, x + lean, y, 0]) },
  // 穂：細い茎と、両側へ互い違いに付いた、とがった粒
  ear: { p: [-0.07, 0, 0, 0.07, 0, 0, 0, 0.74, 0, ...Array.from({ length: 16 }, (_, i) => { const y = 0.58 + i * 0.026, s = i % 2 ? 1 : -1, w = 0.72 * Math.sin(Math.min(1, (i + 2) / 8) * 1.57) * (1 - i / 19); return [0, y, 0, s * w, y + 0.075, 0, 0, y + 0.062, 0]; }).flat(), -0.05, 0.98, 0, 0.05, 0.98, 0, 0, 1.12, 0] },
  flower: { p: [-0.05, 0, 0, 0.05, 0, 0, 0, 0.9, 0, ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283, at = (b: number, r: number, y: number) => [Math.cos(b) * r, y, Math.sin(b) * r]; return [...at(a, 0.02, 0.92), ...at(a - 0.40, 0.62, 0.98), ...at(a, 1, 0.99), ...at(a, 0.02, 0.92), ...at(a, 1, 0.99), ...at(a + 0.40, 0.62, 0.98)]; }).flat()] },
};
interface Crop { many: number; span: number; tall: number; wide: number; kind: Kind; /** これより近くには生やさない（m） */ from?: number }

/** カメラの前の、決まった広さだけに生える草。カメラが進むと、うしろの草が前へ回る（どこまで行っても、同じ本数で済む） */
function field({ many, span, tall, wide, kind, from = 0 }: Crop, ground: Record<string, { value: unknown }>) {
  const one = new InstancedBufferGeometry(), seat = new Float32Array(many * 4), { p, index } = SHAPES[kind];
  one.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); if (index) one.setIndex(index);
  for (let i = 0; i < many; i++) seat.set([dice(i, 1, 71), dice(i, 2, 71), dice(i, 3, 71), dice(i, 4, 71)], i * 4);
  one.setAttribute('seat', new InstancedBufferAttribute(seat, 4)); one.instanceCount = many;
  const mesh = new Mesh(one, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...light, ...crop, ...ground, span: { value: span }, tall: { value: tall }, wide: { value: wide }, mid: { value: new Vector2() }, feet: { value: Array.from({ length: 3 }, () => new Vector4(0, 0, 1, 0)) } },
    vertexShader: `${GROUND} attribute vec4 seat; uniform float span, tall, wide, tallness, bloom; uniform vec2 mid; uniform vec4 feet[3]; uniform vec3 rootTone, tipTone, earTone; varying vec3 vC; ${AIR}${WIND}${SUNLIT}${LIT}
      void main() {
        vec2 q = seat.xy * span, w = q + floor((mid - q) / span + 0.5) * span, g = groundAt(w); float far = distance(w, mid) / (span * 0.5), near = distance(w, cameraPosition.xz), patchy = n3(vec3(w * 0.11, 5.0)), y = position.y;
        float keep = smoothstep(0.30, 0.70, g.y - seat.z * 0.25) * (1.0 - smoothstep(0.74, 1.0, far)) ${from ? `* smoothstep(${from.toFixed(1)}, ${(from * 2.2).toFixed(1)}, near)` : ''} ${kind === 'flower' ? '* step(1.0 - bloom, seat.z * 0.999) * smoothstep(0.34, 0.50, patchy)' : kind === 'ear' ? '* (1.0 - 0.75 * bloom)' : ''};
        float h = tall * tallness * (0.55 + 0.85 * seat.z) * (0.72 + 0.62 * patchy) * keep, turn = seat.w * 6.283; vec2 side = vec2(cos(turn), sin(turn)), lean = gust(w) * (0.8 + 0.5 * seat.z) + side.yx * vec2(-1.0, 1.0) * 0.14;
        // 足もとの草は、踏まれて寝る。吹きおろす風（feet の w）でも、外へなびく
        float tread = 0.0; for (int i = 0; i < 3; i++) { vec2 d = w - feet[i].xy; float k = feet[i].w * exp(-dot(d, d) / (feet[i].z * feet[i].z)); tread = max(tread, k); lean += normalize(d + 1e-4) * k * 1.5; } h *= 1.0 - tread * 0.62;
        float bent = 1.0 / sqrt(1.0 + 0.9 * dot(lean, lean)); vec3 p = vec3(w.x, g.x - 0.02, w.y);
        ${kind === 'flower' ? 'p.xz += (side * position.x + side.yx * vec2(-1.0, 1.0) * position.z) * wide * keep;' : 'vec2 face = normalize(cameraPosition.xz - w).yx * vec2(1.0, -1.0); side = normalize(mix(side, face * sign(dot(side, face) + 1e-4), 0.55)); p.xz += side * position.x * wide * keep * (1.0 + near * 0.012);'}
        p.y += y * h * bent; p.xz += lean * y * y * h * bent;
        float s = sunlit(vec3(w.x, g.x + 0.35, w.y)), wave = swell(w); vec3 v = normalize(p - cameraPosition), tip = ${kind === 'ear' ? 'mix(tipTone, earTone, smoothstep(0.5, 0.75, y))' : 'mix(tipTone, earTone, 0.35 * y * y)'};
        vec3 base = mix(rootTone * 0.75, tip, smoothstep(0.0, 0.85, y)) * (0.78 + 0.34 * seat.w + 0.30 * (patchy - 0.5));
        ${kind === 'flower' ? 'if (y > 0.90) base = seat.w < 0.42 ? vec3(0.95, 0.93, 0.88) : seat.w < 0.72 ? vec3(0.93, 0.35, 0.10) : vec3(0.42, 0.26, 0.86);' : ''}
        float open_ = ${kind === 'tuft' ? '(0.58 + 0.42 * y)' : '(0.34 + 0.66 * y)'} * blot(w); vec3 c = base * open_ * (sunTone * s * (0.46 + 0.30 * wave * y) + mix(floorTone, skyTone, 0.35 + 0.5 * y) + vec3(0.60, 0.58, 1.0) * bolt.w * 0.6);
        // 逆光のとき、葉先が光を通す
        c += sunTone * base * pow(max(0.0, dot(v, sunWay)), 4.0) * y * y * 0.95 * s * open_;
        for (int i = 0; i < 2; i++) { vec3 to = lamps[i].xyz - p; c += base * lampTones[i] * lamps[i].w * 0.6 * open_ / (0.5 + dot(to, to)); }
        vC = air(c, p); gl_Position = keep < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `varying vec3 vC; uniform float glare, veil; uniform vec3 hazeSun; void main() { vec3 c = max(mix(vC, hazeSun * 0.8, veil) * glare, 0.0); gl_FragColor = vec4(clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  mesh.frustumCulled = false;
  return mesh;
}

export function grass(ground: Record<string, { value: unknown }>, small: boolean, lite: boolean) {
  const many = (n: number) => Math.round(n * (lite ? 0.095 : small ? 0.28 : 1)), all = [
    field({ many: many(62000), span: 34, tall: 0.62, wide: 0.036, kind: 'blade' }, ground), field({ many: many(60000), span: 150, tall: 0.80, wide: 0.17, kind: 'tuft', from: 6 }, ground),
    field({ many: many(9000), span: 38, tall: 0.92, wide: 0.050, kind: 'ear', from: 2.6 }, ground), field({ many: many(15000), span: 52, tall: 1.12, wide: 0.115, kind: 'flower', from: 2.4 }, ground),
  ];
  return {
    all,
    /** カメラの向いているほうへ、生える所を寄せる。feet は、踏んでいるものの場所（x・z・半径・強さ） */
    follow(x: number, z: number, ahead: { x: number; z: number }, feet: Vector4[]) {
      for (const one of all) { const { uniforms } = one.material as ShaderMaterial, reach = uniforms.span.value * 0.40; uniforms.mid.value.set(x + ahead.x * reach, z + ahead.z * reach); feet.forEach((foot, i) => { if (i < 3) uniforms.feet.value[i].copy(foot); }); }
    },
  };
}
