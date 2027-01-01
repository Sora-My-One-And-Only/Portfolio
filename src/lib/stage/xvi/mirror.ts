import { SceneTextureLoader } from '../scene-textures';
import { LinearFilter, Mesh, NoColorSpace, ShaderMaterial, Texture, Vector3 } from 'three';
import { dice } from '../maths';
import { weld } from './crystal';
import { FILM, light, SKY } from './light';
import { onto } from '../sheet';
import { block, cleave, type Solid } from './solid';

/** 記事の絵の大きさ（m。1920×620 と同じ比） */
const SIZE = [11.6, 3.746, 0.34] as const, AT = new Vector3(3.4, 23.15, 9);

/** 割れたかけらが集まって、記事の絵になる板。絵を替えるときは、いったん離れて、次の絵で、また合わさる */
export function mirror() {
  const [w, h, d] = SIZE, slab: Solid = block(1, 0, 1).map(face => ({ ...face, spots: face.spots.map(one => new Vector3(one.x * w / 2, (one.y - 0.5) * h, one.z * d / 2)) }));
  const pieces = cleave(slab, mid => 1.9 + 0.12 * Math.abs(mid.x), (a, b) => dice(a, b, 171)), blank = new Texture();
  const own = { join: { value: 0 }, now: { value: blank }, next: { value: blank }, swap: { value: 0 }, tall: { value: 0 } };
  const skin = new ShaderMaterial({ uniforms: { ...light, ...own }, transparent: false,
    vertexShader: `attribute vec3 heart; attribute vec4 lot, rim; uniform float join, time; varying vec3 vN, vAt, vRest; varying vec4 vRim; varying float vOff;
      mat3 spin(vec3 a, float t) { float c = cos(t), s = sin(t), k = 1.0 - c; return mat3(a.x * a.x * k + c, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s, a.x * a.y * k - a.z * s, a.y * a.y * k + c, a.y * a.z * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, a.z * a.z * k + c); }
      void main() {
        // 真ん中から先に合わさる
        float go = clamp((join * 1.5 - length(heart.xy) * 0.05 - lot.x * 0.16) / 0.98, 0.0, 1.0), k = 1.0 - go * go * (3.0 - 2.0 * go); vOff = k;
        vec3 off = vec3(heart.x * 0.42 + (lot.x - 0.5) * 2.2, heart.y * 0.9 + (lot.y - 0.5) * 2.4 + 0.12 * sin(time * 0.6 + lot.z * 6.3), (lot.z - 0.55) * 4.5) * k; mat3 turn = spin(normalize(lot.xyz - 0.5 + 0.001), k * (0.5 + 1.6 * lot.y));
        vec3 p = heart + turn * (position - heart) * (1.0 - 0.10 * k) + off; vec4 at = modelMatrix * vec4(p, 1.0); vAt = at.xyz; vN = mat3(modelMatrix) * turn * normal; vRest = position; vRim = rim; gl_Position = projectionMatrix * viewMatrix * at; }`,
    fragmentShader: `${SKY} ${FILM} uniform sampler2D now, next; uniform float swap, tall; varying vec3 vN, vAt, vRest; varying vec4 vRim; varying float vOff;
      void main() {
        vec3 n = normalize(vN), v = normalize(vAt - cameraPosition), c; if (dot(n, v) > 0.0) n = -n; float f = 0.045 + 0.955 * pow(clamp(1.0 + dot(v, n), 0.0, 1.0), 5.0), px = fwidth(vRim.x) + 1e-4;
        vec3 glass = studio(reflect(v, n)) * f + studio(refract(v, n, 0.7)) * vec3(0.10, 0.20, 0.30) + vec3(0.004, 0.010, 0.020);
        if (vRim.z < 0.5 && vRest.z > 0.0) { vec2 q = vRest.xy / vec2(${w.toFixed(3)}, ${h.toFixed(3)}) + 0.5; vec3 shot = plain(mix(texture2D(now, q), texture2D(next, q), swap).rgb); c = mix(glass, unfilm(shot * 0.95), tall * (1.0 - 0.72 * vOff)) + studio(reflect(v, n)) * f * 0.4; }
        else c = glass;
        // 割れ目：合わさると、火が引いて、細い線だけが残る
        float line = vRim.y > 0.5 ? 1.0 : 0.8, thin = max(0.010, px * 0.7); c += fire * line * hot * (0.055 + 1.2 * smoothstep(0.0, 0.25, vOff)) * (2.4 * 0.010 / thin * exp(-vRim.x / thin) + 0.22 * vOff * exp(-vRim.x * 7.0)); if (vRim.z > 0.5) c += fire * 0.10 * hot * vOff;
        gl_FragColor = vec4(mist(c, vAt, 0.5), 1.0);
      }` });
  const board = new Mesh(weld(pieces.map(solid => ({ solid, row: 0, whole: 1 }))), skin); board.position.copy(AT); board.frustumCulled = false; board.updateMatrixWorld();
  const loader = new SceneTextureLoader(), kept = new Map<string, Texture>(); let [shown, want, part] = ['', '', 1];
  const get = (url: string) => { let one = kept.get(url); if (!one) { one = loader.load(url, made => { made.userData.ready = true; }); one.colorSpace = NoColorSpace; one.minFilter = LinearFilter; one.generateMipmaps = false; kept.set(url, one); } return one; };
  return {
    board, sheet: onto(board, w, h, [0, 0, d / 2]),
    /** near：章にどれだけ近いか（0〜1）。cover：いま見せたい絵 */
    tick(near: number, cover: string, dt: number, calm: boolean) {
      board.visible = near > 0.01;
      if (!cover || !board.visible) return;
      if (cover !== want) { want = cover; get(cover); }
      const ready = !!get(want).userData.ready, go = calm ? 1 : dt;
      if (want !== shown && ready) {
        // 離れる → 絵を替える → 合わさる
        if (!shown) { shown = want; own.now.value = own.next.value = get(want); own.tall.value = 1; } else { part = calm ? 0 : Math.max(0, part - go * 3.4); own.next.value = get(want); own.swap.value = 1 - part; if (part === 0) { shown = want; own.now.value = get(want); own.swap.value = 0; } }
      } else part = Math.min(1, part + go * 1.5);
      own.join.value = near * (0.30 + 0.70 * part * part * (3 - 2 * part));
    },
    drop() { kept.forEach(one => one.dispose()); blank.dispose(); },
  };
}
