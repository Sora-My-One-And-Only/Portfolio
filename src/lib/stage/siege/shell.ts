import { AdditiveBlending, type BufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type Vector3Tuple } from 'three';
import { fuse } from '../parts';
import { AIR, coat, type Den, light, type Look, stuff } from './look';
import { HALF, HIGH } from './plan';
import { quad } from './quad';
import type { Skins } from './surfaces';
import { CORNICE, moulding, SKIRTING } from './trims';

/** 左の壁（右を向く）・右の壁（左を向く）・床・天井・手前を向く壁・奥を向く壁 */
export const side = {
  left: (x: number, z0: number, z1: number, y0 = 0, y1 = HIGH, tint?: string, gloss?: number) => quad([[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]], tint, gloss),
  right: (x: number, z0: number, z1: number, y0 = 0, y1 = HIGH, tint?: string, gloss?: number) => quad([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], tint, gloss),
  floor: (x0: number, x1: number, z0: number, z1: number, y = 0, tint?: string, gloss?: number) => quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], tint, gloss),
  roof: (x0: number, x1: number, z0: number, z1: number, y = HIGH, tint?: string) => quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], tint, 0.1),
  near: (x0: number, x1: number, y0: number, y1: number, z: number, tint?: string, gloss?: number) => quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], tint, gloss),
  away: (x0: number, x1: number, y0: number, y1: number, z: number, tint?: string, gloss?: number) => quad([[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], tint, gloss),
};
/** 部屋 1 つの内装。tint・low は、壁の上と下の色、ground は床の色、hole は、左の壁の窓（y と z の範囲）。far・near は、奥と手前の壁の、巾木を切る幅の半分（戸口や、倒れる壁の所）。null なら、その壁には飾りを付けない */
export interface Finish { floor: 'wood' | 'cement'; tint: string; low: string; ground: string; hole?: [number, number, number, number]; far?: number | null; near?: number | null }
const TRIM = '#8d9496', UP: Vector3Tuple = [0, 1, 0];
/** 床・天井・左右の壁と、巾木・回り縁 */
export function shell(room: Den, skins: Skins, z0: number, z1: number, { floor, tint, low, ground, hole, far = 0, near = 0 }: Finish) {
  room.box.value.set(HALF, HIGH, z0, z1); const lefts = hole ? [side.left(-HALF, z0, hole[2], 0, HIGH, tint), side.left(-HALF, hole[3], z1, 0, HIGH, tint), side.left(-HALF, hole[2], hole[3], 0, hole[0], tint), side.left(-HALF, hole[2], hole[3], hole[1], HIGH, tint)] : [side.left(-HALF, z0, z1, 0, HIGH, tint)];
  const make = (parts: BufferGeometry[], look: Look) => { const one = new Mesh(fuse(parts), stuff(room, look)); one.layers.enable(1); return one; };
  // 左右の壁と、奥・手前の壁に、ぐるりと回す
  const round = (profile: typeof SKIRTING, y: number, cut: boolean) => [...moulding(profile, [-HALF, y, z1], [-HALF, y, z0], [1, 0, 0], UP, TRIM), ...moulding(profile, [HALF, y, z0], [HALF, y, z1], [-1, 0, 0], UP, TRIM), ...([[far, z0 + 0.06, 1], [near, z1 - 0.06, -1]] as const).flatMap(([gap, z, out]) => (gap === null ? [] : (cut && gap ? [[-HALF, -gap], [gap, HALF]] : [[-HALF, HALF]]).flatMap(([a, b]) => moulding(profile, [a, y, z], [b, y, z], [0, 0, out], UP, TRIM))))];
  return [
    make([...lefts, side.right(HALF, z0, z1, 0, HIGH, tint), side.roof(-HALF, HALF, z0, z1, HIGH, '#8b9295')], { skin: skins.plaster, size: 1.93, bump: 0.5, dirt: 0.08, paint: `if (abs(rest.y) < 0.5) ${coat(tint, low)}` }),
    make([side.floor(-HALF, HALF, z0, z1, 0, ground, floor === 'wood' ? 0.62 : 0.38)], { dirt: 0.08, skin: skins[floor], size: floor === 'wood' ? 1.05 : 2.8, bump: 0.45 }),
    make([...round(SKIRTING, 0, true), ...round(CORNICE, HIGH, false)], { dirt: 0.10 }),
  ];
}
/** 開いた所の向こうの、まぶしい明るさ。日の来るほう（右の上）がいちばん明るく、ほこりが、ゆっくり流れる。近づくと、目が慣れるように薄れて、次の部屋が見えてくる */
export function sheet(z: number, wide: number, high: number, tone: Vector3Tuple, deep: Vector3Tuple) {
  const own = { thin: { value: 1 }, tone: { value: new Vector3(...tone) }, deep: { value: new Vector3(...deep) } }, one = new Mesh(new PlaneGeometry(wide, high).translate(0, high / 2, z), new ShaderMaterial({ uniforms: { ...light, ...own }, transparent: true, depthWrite: false, side: 2, vertexShader: 'varying vec3 vSpot; void main() { vSpot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${AIR} uniform vec3 tone, deep; uniform float thin; uniform mediump sampler3D grain; varying vec3 vSpot;
    float dust(vec3 p) { p = p * 32.0 - 0.5; vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return textureLod(grain, (i + f + 0.5) / 32.0, 0.0).r; }
    void main() { vec2 q = (vSpot.xy - vec2(0.9, 2.35)) * vec2(0.50, 0.85); float sun = exp(-dot(q, q)), k = 0.30 * vSpot.y / ${high.toFixed(1)} + 0.85 * sun + 0.55 * (dust(vec3(vSpot.xy * vec2(0.030, 0.045) + time * vec2(0.0009, 0.0), time * 0.0007)) - 0.5); vec3 c = mix(deep, tone, clamp(k, 0.0, 1.0)) * (0.8 + 0.7 * sun * sun); gl_FragColor = vec4(show(c).rgb, thin);
      #include <colorspace_fragment>
    }` })); one.renderOrder = -2;
  return { mesh: one, set(thin: number) { own.thin.value = thin; one.visible = thin > 0.004; }, own };
}
/** 開いた所から、こちらへにじむ光。開口の絵の、うんとぼかした段を、壁の手前に重ねる。開いている所そのものには、あまり重ねない（明るさがあふれると、だいだい色が、黄緑へ転ぶ）。plate（半分の幅・半分の高さ・濃さ）には重ねない（作品の絵が、茶色くかすむため） */
export function halo(room: Den, z: number, [wide, high]: [number, number], y: number, strength = 0.20) {
  const own = { strength: { value: strength }, plate: { value: new Vector3() } }, one = new Mesh(new PlaneGeometry(wide * 1.9, high * 1.7).translate(0, y, z), new ShaderMaterial({ uniforms: { ...light, ...room, ...own, sizes: { value: new Vector3(wide, high, y) } }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: 'varying vec3 vSpot; void main() { vSpot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${AIR} uniform float strength; uniform vec3 sizes, plate; varying vec3 vSpot;
    void main() { vec2 uv = vec2(vSpot.x / sizes.x, (vSpot.y - sizes.z) / sizes.y) + 0.5; vec2 e = max(abs(uv - 0.5) - 0.5, 0.0); float k = 0.0; for (int i = 4; i < 9; i++) k += textureLod(mask, clamp(uv, 0.002, 0.998), float(i)).r * 0.2; k = max(k, textureLod(mask, vec2(0.5), 9.0).r * 0.55 * exp(-dot(e, e) * 14.0)); vec2 q = vec2(vSpot.x / (sizes.x * 0.95), (vSpot.y - sizes.z) / (sizes.y * 0.85)); k *= smoothstep(1.0, 0.15, length(q)) * smoothstep(3.0, 2.3, vSpot.y) * (1.0 - 0.75 * textureLod(mask, uv, 1.0).r * step(max(e.x, e.y), 0.0)); vec2 b = abs(vec2(vSpot.x, vSpot.y - sizes.z)) - plate.xy; k *= 1.0 - plate.z * smoothstep(0.05, -0.04, max(b.x, b.y)); gl_FragColor = vec4(sunTone * k * strength * (1.0 - veil), 1.0);
      #include <colorspace_fragment>
    }` })); one.renderOrder = 4; return { mesh: one, own };
}
