import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector2, type Vector3 } from 'three';
import { AIR, light, SHADE, SUNLIT } from './look';
import { dice, GROUND } from './land';

/** 草原を渡る風。草も木も、同じ波で揺れる */
export const WIND = `
float gust(vec2 p) { float a = dot(p, vec2(0.93, 0.36)); return 0.5 + 0.5 * sin(a * 0.16 - time * 1.35 + 1.7 * sin(p.y * 0.071 + time * 0.13) + 0.8 * sin(a * 0.05)); }`;

export interface Ground { map: { value: unknown }; tone: { value: unknown }; frame: Vector3; size: Vector2 }

/** カメラの前の、決まった広さだけに生える草。カメラが進むと、うしろの草が前へ回る（どこまで行っても、同じ本数で済む） */
function blades(many: number, span: number, tall: number, wide: number, ground: Record<string, { value: unknown }>, flower: boolean) {
  const one = new InstancedBufferGeometry(), seat = new Float32Array(many * 4);
  if (flower) {
    // 花：茎と、5 枚の花びら
    const p: number[] = [-0.10, 0, 0, 0.10, 0, 0, 0, 0.9, 0];
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; p.push(0, 0.95, 0, Math.cos(a - 0.42) * 0.62, 0.99, Math.sin(a - 0.42) * 0.62, Math.cos(a) * 1.05, 0.97, Math.sin(a) * 1.05, 0, 0.95, 0, Math.cos(a) * 1.05, 0.97, Math.sin(a) * 1.05, Math.cos(a + 0.42) * 0.62, 0.99, Math.sin(a + 0.42) * 0.62); }
    one.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
  } else { one.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.36, 0.42, 0, 0.36, 0.42, 0, -0.18, 0.78, 0, 0.18, 0.78, 0, 0, 1, 0]), 3)); one.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]); }
  for (let i = 0; i < many; i++) seat.set([dice(i, 1, 71), dice(i, 2, 71), dice(i, 3, 71), dice(i, 4, 71)], i * 4);
  one.setAttribute('seat', new InstancedBufferAttribute(seat, 4));
  one.instanceCount = many;
  const mesh = new Mesh(one, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...light, ...ground, span: { value: span }, tall: { value: tall }, wide: { value: wide }, mid: { value: new Vector2() }, push: { value: new Vector2(1e5, 1e5) } },
    vertexShader: `${GROUND} attribute vec4 seat; uniform float time, span, tall, wide; uniform vec2 mid, push; varying vec3 vAt; varying vec4 vTip; ${WIND} ${SUNLIT}
      void main() {
        vec2 q = seat.xy * span, w = q + floor((mid - q) / span + 0.5) * span; vec4 g = groundAt(w);
        float far = distance(w, mid) / (span * 0.5), patchy = ${flower ? 'smoothstep(0.60, 0.74, 0.5 + 0.28 * sin(w.x * 0.21 + 2.0 * sin(w.y * 0.13)) + 0.24 * sin(w.y * 0.17 + w.x * 0.06))' : '1.0'};
        float keep = smoothstep(0.35, 0.75, g.y - seat.z * 0.2) * (1.0 - smoothstep(0.72, 1.0, far)) * patchy * ${tall > 0.45 ? 'smoothstep(7.0, 17.0, distance(w, cameraPosition.xz))' : '1.0'};
        float h = tall * (${flower ? '0.8 + 0.5' : '0.55 + 0.9'} * seat.z) * keep, turn = seat.w * 6.283, wave = gust(w), y = position.y;
        vec2 side = vec2(cos(turn), sin(turn)), lean = vec2(0.93, 0.36) * (0.10 + 0.55 * wave * wave) + side.yx * 0.16;
        // 足もとの草は、踏まれて寝る
        vec2 away = w - push; float tread = exp(-dot(away, away) * 2.2); lean += normalize(away + 1e-4) * tread * 1.2; h *= 1.0 - tread * 0.55;
        vec3 p = vec3(w.x, g.x, w.y);
        ${flower ? 'p.xz += (side * position.x + side.yx * vec2(-1.0, 1.0) * position.z) * wide * keep; p.y += y * h;' : 'p.xz += side * position.x * wide * keep; p.y += y * h * (1.0 - 0.22 * dot(lean, lean));'}
        p.xz += lean * y * y * h;
        vAt = p; vTip = vec4(y, wave, sunlit(vec3(w.x, g.x + 0.12, w.y)), g.z);
        gl_Position = keep < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `${AIR}${SUNLIT}${SHADE}${GROUND} varying vec3 vAt; varying vec4 vTip;
      void main() {
        float y = vTip.x; vec3 v = normalize(vAt - cameraPosition), base = toneAt(vAt.xz);
        ${flower ? 'base = y > 0.88 ? vec3(0.93, 0.96, 1.0) : base * 0.8;' : 'base *= mix(0.80, 1.34 + 0.24 * vTip.y, y * y) * mix(vec3(1.0), vec3(1.08, 1.06, 0.80), y);'}
        vec3 c = shaded(base, normalize(vec3(0.0, 1.0, 0.0) + sunWay * 0.35), vAt, 0.2, vTip.z);
        // 逆光のとき、葉先が光を通す
        c += sunTone * base * pow(max(0.0, dot(v, sunWay)), 5.0) * y * 0.45 * vTip.z;
        gl_FragColor = vec4(air(c, vAt), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false;
  return mesh;
}

export function meadow(ground: Record<string, { value: unknown }>, light_: boolean, lite = false) {
  const all = [blades(lite ? 6600 : light_ ? 15000 : 56000, 34, 0.30, 0.030, ground, false), blades(lite ? 3900 : light_ ? 9000 : 36000, 130, 0.50, 0.12, ground, false), blades(lite ? 660 : light_ ? 1200 : 4200, 54, 0.40, 0.055, ground, true)];
  return {
    all,
    /** カメラの向いているほうへ、生える所を寄せる */
    follow(x: number, z: number, ahead: { x: number; z: number }, foot: { x: number; z: number }) {
      for (const one of all) { const { uniforms } = one.material as ShaderMaterial, reach = uniforms.span.value * 0.40; uniforms.mid.value.set(x + ahead.x * reach, z + ahead.z * reach); uniforms.push.value.set(foot.x, foot.z); }
    },
  };
}
