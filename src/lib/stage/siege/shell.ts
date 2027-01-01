import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type Vector3Tuple } from 'three';
import { fuse } from '../parts';
import { AIR, type Den, light, stuff } from './look';
import { HALF, HIGH } from './plan';
import type { Skins } from './walls';

type Look = Parameters<typeof stuff>[1];
/** 平らな面 1 枚。4 つの角を、表から見て左回りに渡す */
export function quad([a, b, c, d]: Vector3Tuple[], tint = '#ffffff', gloss = 0.2, metal = 0) {
  const one = new BufferGeometry(), out = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(), c1 = new Color(tint), four = (v: number[]) => new Float32Array([...v, ...v, ...v, ...v]);
  one.setAttribute('position', new BufferAttribute(new Float32Array([...a, ...b, ...c, ...d]), 3)); one.setAttribute('normal', new BufferAttribute(four(out.toArray()), 3)); one.setAttribute('color', new BufferAttribute(four(c1.toArray()), 3)); one.setAttribute('uv', new BufferAttribute(four([gloss, metal]), 2)); one.setIndex([0, 1, 2, 0, 2, 3]); return one;
}
/** 左の壁（右を向く）・右の壁（左を向く）・床・天井・手前を向く壁・奥を向く壁 */
export const side = {
  left: (x: number, z0: number, z1: number, y0 = 0, y1 = HIGH, tint?: string, gloss?: number) => quad([[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]], tint, gloss),
  right: (x: number, z0: number, z1: number, y0 = 0, y1 = HIGH, tint?: string, gloss?: number) => quad([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], tint, gloss),
  floor: (x0: number, x1: number, z0: number, z1: number, y = 0, tint?: string, gloss?: number) => quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], tint, gloss),
  roof: (x0: number, x1: number, z0: number, z1: number, y = HIGH, tint?: string) => quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], tint, 0.1),
  near: (x0: number, x1: number, y0: number, y1: number, z: number, tint?: string, gloss?: number) => quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], tint, gloss),
  away: (x0: number, x1: number, y0: number, y1: number, z: number, tint?: string, gloss?: number) => quad([[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], tint, gloss),
};
/** 床・天井・左右の壁。hole は、左の壁の窓（y と z の範囲） */
export function shell(room: Den, skins: Skins, z0: number, z1: number, { floor, wall, tint, ground, hole }: { floor: keyof Skins; wall: keyof Skins; tint: string; ground: string; hole?: [number, number, number, number] }, more: Look = {}) {
  room.box.value.set(HALF, HIGH, z0, z1); const lefts = hole ? [side.left(-HALF, z0, hole[2], 0, HIGH, tint), side.left(-HALF, hole[3], z1, 0, HIGH, tint), side.left(-HALF, hole[2], hole[3], 0, hole[0], tint), side.left(-HALF, hole[2], hole[3], hole[1], HIGH, tint)] : [side.left(-HALF, z0, z1, 0, HIGH, tint)];
  const make = (parts: BufferGeometry[], look: Look) => { const one = new Mesh(fuse(parts), stuff(room, look)); one.layers.enable(1); return one; };
  return [
    make([...lefts, side.right(HALF, z0, z1, 0, HIGH, tint), side.roof(-HALF, HALF, z0, z1, HIGH, '#6f7f8c')], { skin: skins[wall], size: 2.6, bump: 0.5, ...more }),
    make([side.floor(-HALF, HALF, z0, z1, 0, ground, floor === 'wood' ? 0.62 : 0.52)], { skin: skins[floor], size: floor === 'wood' ? 1.9 : 2.8, bump: 0.45 }),
    // 巾木
    make([side.left(-HALF + 0.02, z0, z1, 0, 0.13, '#26323c', 0.4), side.right(HALF - 0.02, z0, z1, 0, 0.13, '#26323c', 0.4)], { dirt: 0.3 }),
  ];
}
/** 開いた所の向こうの、まぶしい明るさ。近づくと、目が慣れるように薄れて、次の部屋が見えてくる */
export function sheet(z: number, wide: number, high: number, tone: Vector3Tuple, deep: Vector3Tuple) {
  const own = { thin: { value: 1 }, tone: { value: new Vector3(...tone) }, deep: { value: new Vector3(...deep) } }, one = new Mesh(new PlaneGeometry(wide, high).translate(0, high / 2, z), new ShaderMaterial({ uniforms: { ...light, ...own }, transparent: true, depthWrite: false, side: 2, vertexShader: 'varying vec3 vSpot; void main() { vSpot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${AIR} uniform vec3 tone, deep; uniform float thin; varying vec3 vSpot;
    void main() { vec3 c = mix(deep, tone, smoothstep(0.0, ${high.toFixed(1)}, vSpot.y)) ; gl_FragColor = vec4(show(c).rgb, thin);
      #include <colorspace_fragment>
    }` })); one.renderOrder = -2;
  return { mesh: one, set(thin: number) { own.thin.value = thin; one.visible = thin > 0.004; }, own };
}
/** 開いた所から、こちらへにじむ光。開口の絵の、うんとぼかした段を、壁の手前に重ねる。plate（半分の幅・半分の高さ・濃さ）には重ねない（作品の絵が、茶色くかすむため） */
export function halo(room: Den, z: number, [wide, high]: [number, number], y: number, strength = 0.20) {
  const own = { strength: { value: strength }, plate: { value: new Vector3() } }, one = new Mesh(new PlaneGeometry(wide * 1.9, high * 1.7).translate(0, y, z), new ShaderMaterial({ uniforms: { ...light, ...room, ...own, sizes: { value: new Vector3(wide, high, y) } }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: 'varying vec3 vSpot; void main() { vSpot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${AIR} uniform float strength; uniform vec3 sizes, plate; varying vec3 vSpot;
    void main() { vec2 uv = vec2(vSpot.x / sizes.x, (vSpot.y - sizes.z) / sizes.y) + 0.5; vec2 e = max(abs(uv - 0.5) - 0.5, 0.0); float k = 0.0; for (int i = 4; i < 9; i++) k += textureLod(mask, clamp(uv, 0.002, 0.998), float(i)).r * 0.2; k = max(k, textureLod(mask, vec2(0.5), 9.0).r * 0.55 * exp(-dot(e, e) * 14.0)); vec2 q = vec2(vSpot.x / (sizes.x * 0.95), (vSpot.y - sizes.z) / (sizes.y * 0.85)); k *= smoothstep(1.0, 0.15, length(q)) * smoothstep(3.0, 2.3, vSpot.y); vec2 b = abs(vec2(vSpot.x, vSpot.y - sizes.z)) - plate.xy; k *= 1.0 - plate.z * smoothstep(0.05, -0.04, max(b.x, b.y)); gl_FragColor = vec4(sunTone * k * strength * (1.0 - veil), 1.0);
      #include <colorspace_fragment>
    }` })); one.renderOrder = 4; return { mesh: one, own };
}
