import { BackSide, Color, DirectionalLight, HemisphereLight, Mesh, Scene, ShaderMaterial, SphereGeometry, type Texture, Vector3, type WebGLRenderer } from 'three';
import { reflected } from '../practice';
import { SUN } from './print';

/** 空の色の組。昼（表紙）と、夕暮れ（最後の章） */
export interface Weather { /** 空の絵の明るさ・回す向き */ power: number; turn: number; /** 地平のかすみの色と、濃さ */ haze: string; much: number; /** 太陽のまわりの色 */ glow: string; sun: [hex: string, power: number, way: Vector3]; dome: [sky: string, ground: string, power: number]; fog: [near: number, far: number]; expo: number }
export const NOON: Weather = { power: 1.05, turn: 2.2, haze: '#cfc9b4', much: 0.92, glow: '#fff0cf', sun: ['#ffe9c4', 3.5, SUN], dome: ['#a9c6d6', '#8d7756', 1.15], fog: [16, 190], expo: 0.92 };
export const DUSK: Weather = { power: 0.95, turn: 0.4, haze: '#e09a72', much: 0.62, glow: '#ffbe72', sun: ['#ffa45a', 2.3, new Vector3(-0.62, 0.20, -0.42).normalize()], dome: ['#7d86b8', '#6b4a3c', 0.85], fog: [14, 260], expo: 0.95 };

/** 空の丸天井 */
export function heaven(art: Texture) {
  const look = new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { art: { value: art }, power: { value: 1 }, turn: { value: 0 }, haze: { value: new Color() }, much: { value: 1 }, glow: { value: new Color() }, sun: { value: new Vector3() }, floor_: { value: new Color('#6d5a41') } }, vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 way; uniform sampler2D art; uniform float power, turn, much; uniform vec3 haze, glow, sun, floor_; void main() { vec3 d = normalize(way); float s = sin(turn), k = cos(turn); vec3 e = vec3(k * d.x - s * d.z, d.y, s * d.x + k * d.z); vec2 q = vec2(atan(e.z, e.x) / 6.2831853 + 0.5, (0.5 - asin(clamp(e.y, -1.0, 1.0)) / 3.14159265) / 0.56); vec3 c = pow(textureLod(art, vec2(q.x, min(q.y, 0.99)), 0.0).rgb, vec3(2.2)) * 1.6 * power; float near = max(dot(d, sun), 0.0); c = mix(c, haze, much * exp(-max(d.y, 0.0) * 4.6)); c += glow * (0.28 * pow(near, 10.0) + 0.8 * pow(near, 90.0)); if (d.y < 0.0) c = mix(c, floor_, smoothstep(0.0, -0.12, d.y)); gl_FragColor = vec4(c, 1.0); }` }), one = new Mesh(new SphereGeometry(1, 40, 24), look); one.frustumCulled = false; one.renderOrder = -10;
  return { one, set({ power, turn, haze, much, glow, sun }: Weather) { const u = look.uniforms; u.power.value = power; u.turn.value = turn; (u.haze.value as Color).set(haze); u.much.value = much; (u.glow.value as Color).set(glow); (u.sun.value as Vector3).copy(sun[2]); }, drop() { one.geometry.dispose(); look.dispose(); } };
}
/** 空を、物に映りこませるための絵にする */
export async function mirrored(renderer: WebGLRenderer, dome: ReturnType<typeof heaven>, weather: Weather) { const room = new Scene(); dome.set(weather); room.add(dome.one); const made = await reflected(renderer, room, 0.03); room.remove(dome.one); return made; }
/** 太陽と、空からの明かり */
export function daylight(size: number, reach: number) {
  const sun = new DirectionalLight(), sky = new HemisphereLight(); sun.castShadow = true; sun.shadow.mapSize.setScalar(size); Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 70 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
  return { sun, sky, set({ sun: [hex, power, way], dome: [up, down, much] }: Weather, at: Vector3) { sun.color.set(hex); sun.intensity = power; sun.position.copy(at).addScaledVector(way, 34); sun.target.position.copy(at); sun.target.updateMatrixWorld(); sky.color.set(up); sky.groundColor.set(down); sky.intensity = much; } };
}
export type Daylight = ReturnType<typeof daylight>;
