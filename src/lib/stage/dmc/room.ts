import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, Fog, HemisphereLight, Mesh, type Object3D, type PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Scene, ShaderMaterial, SpotLight, type Texture, Vector3, type Vector3Tuple, type WebGLRenderer } from 'three';
import type { Egg } from '../../dmc/link';
import type { Shot } from '../aim';
import { dice } from '../maths';
import type { Dress } from '../skins';
import type { Hunter } from './hunter';
import { NOISE } from './look';
import type { Stones } from './stone';
import type { Sword } from './sword';

/** 章の絵を描く直前に渡すもの。at は、彩蛋の時計（始まっていなければ -1）、look は、指されている強さ */
export interface Beat { time: number; dt: number; slim: boolean; main: boolean; calm: boolean; at(egg: Egg): number; look(egg: Egg): number }
/** GPT の材質：れんが・机と腰板の木・漆喰・事務所の床板と、街の石（stone.ts） */
export type Cloth = Record<'brick' | 'wood' | 'plaster' | 'boards', Dress> & { stones: Stones; /** 塗りのはげ（G が、残っている所） */ chips: Texture };
/** 主役のうさぎと剣（章ごとに、呼ばれた場面へ出ていって、構える）と、着せる材質 */
export interface Cast { me: Hunter; edge: Sword; cloth: Cloth }
/** 章 1 つの、舞台 */
export interface Room {
  scene: Scene;
  /** 本番の前に、映りこみなどを描く */ before?(renderer: WebGLRenderer, camera: PerspectiveCamera, area: [number, number, number, number]): void;
  /** 広い画面での枠（画面に対する割合：左・上・幅・高さ）と構え。縦に長い画面では、章ごとの帯の中に収める */
  wide: Shot & { pane: [number, number, number, number] }; slim: Shot;
  /** 彩蛋：押せる所と大きさ（m）・話す口もとの上 */ egg: Egg; spot: Vector3; r: number; mouth: Vector3;
  tick(beat: Beat): void; /** ほかの場面を描く前に、うさぎに持たせたものを外す */ leave?(): void; drop?(): void;
}
interface Set3 { key: [hex: string, power: number, at: Vector3Tuple, to: Vector3Tuple, angle?: number]; rim: [string, number, Vector3Tuple]; side: [string, number, Vector3Tuple]; near: [string, number, Vector3Tuple][]; sky: [string, string, number]; fog: [string, number, number]; small: boolean }
/** 明かり。どの場面も、同じ数だけ置く（数が違うと、材料がぜんぶ組み直しになって、画面が止まる） */
export function lights(scene: Scene, { key, rim, side, near, sky, fog, small }: Set3) {
  const main = new SpotLight(key[0], key[1], 40, key[4] ?? 0.5, 0.75, 2); main.position.set(...key[2]); main.target.position.set(...key[3]); main.castShadow = true; main.shadow.mapSize.setScalar(small ? 1024 : 2048); main.shadow.camera.near = 1; main.shadow.camera.far = 26; main.shadow.bias = -0.0004; main.shadow.normalBias = 0.014; main.shadow.radius = 3;
  const far = ([hex, power, at]: [string, number, Vector3Tuple]) => { const one = new DirectionalLight(hex, power); one.position.set(...at); return one; }, dots = [0, 1].map(i => { const [hex, power, at] = near[i] ?? ['#000000', 0, [0, 9, 0]], one = new PointLight(hex, power, 12, 2); one.position.set(...at); return one; }), back = far(rim), left = far(side), dome = new HemisphereLight(sky[0], sky[1], sky[2]);
  scene.add(main, main.target, back, left, dome, ...dots); scene.fog = new Fog(fog[0], fog[1], fog[2]); scene.background = new Color(fog[0]); return { main, back, left, dots, dome };
}
export const cast = <T extends Object3D>(one: T, catches = true) => { one.traverse(o => { if (o instanceof Mesh) { o.castShadow = true; o.receiveShadow = catches; } }); return one; };

let soft: CanvasTexture<HTMLCanvasElement | OffscreenCanvas> | null = null;
/** まん中が明るい、丸い光の絵 */
export function halo() { if (soft) return soft; const c = Object.assign((typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), { width: 64, height: 64 }), pen = c.getContext('2d')!, g = pen.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(255,255,255,.62)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); pen.fillStyle = g; pen.fillRect(0, 0, 64, 64); soft = new CanvasTexture(c); return soft; }
/** 舞い上がる火の粉 */
export function embers(many: number, box: Vector3Tuple, mid: Vector3Tuple, hex = '#ff5a22') {
  const shape = new BufferGeometry(), spot = new Float32Array(many * 3), tint = new Float32Array(many * 3), base = new Color(hex); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('color', new BufferAttribute(tint, 3));
  const look = new PointsMaterial({ size: 0.055, map: halo(), vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true, toneMapped: false }), one = new Points(shape, look); one.frustumCulled = false;
  const put = (time: number) => { for (let i = 0; i < many; i++) { const [a, b, c, d] = [dice(i, 1), dice(i, 2), dice(i, 3), dice(i, 4)], life = (time * (0.05 + 0.07 * d) + b) % 1, x = (a - 0.5) * box[0] + Math.sin(time * 0.7 + i) * 0.16 + life * 0.5; spot.set([mid[0] + x, mid[1] + (life - 0.5) * box[1], mid[2] + (c - 0.5) * box[2] + Math.cos(time * 0.6 + i * 2) * 0.14], i * 3); const k = Math.sin(life * Math.PI) ** 0.8 * (0.8 + 3.4 * dice(i, 5)) * (0.72 + 0.28 * Math.sin(time * 5 + i * 7)); tint.set([base.r * k, base.g * k, base.b * k], i * 3); } shape.getAttribute('position').needsUpdate = shape.getAttribute('color').needsUpdate = true; }; put(0);
  return { one, tick: put };
}
const spot = new Vector3();
/** 場面の中の点を、うさぎから見た場所に直す（手を、物の上に置くとき） */
export function own(me: Hunter, at: Vector3Tuple | Vector3): Vector3Tuple { me.all.updateMatrixWorld(true); if (Array.isArray(at)) spot.set(...at); else spot.copy(at); me.all.worldToLocal(spot); return [spot.x, spot.y, spot.z]; }
/** 何もない闇の、いちばん奥：斜めに射す光と、ゆっくり流れる煙 */
export function dusk(low: string, high: string, beam: string, slant: number, at: Vector3Tuple, size: [number, number] = [26, 16]) {
  const now = { value: 0 }, power = { value: 1 }, one = new Mesh(new PlaneGeometry(...size), new ShaderMaterial({ depthWrite: false, uniforms: { now, power, low: { value: new Color(low) }, high: { value: new Color(high) }, beam: { value: new Color(beam) }, lean: { value: [Math.cos(slant), Math.sin(slant)] } }, vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; varying vec2 at; uniform float now, power; uniform vec3 low, high, beam; uniform vec2 lean; ${NOISE}
void main() { float across = at.x * lean.y - at.y * lean.x, along = at.x * lean.x + at.y * lean.y, smoke = n3(vec3(at * 0.42 + vec2(now * 0.03, 0.0), now * 0.03)) * 0.6 + n3(vec3(at * 1.05 - vec2(now * 0.04, 0.0), 4.0 + now * 0.04)) * 0.4, shaft = pow(n3(vec3(across * 0.85, 2.0, now * 0.05)), 3.0) + 0.5 * pow(n3(vec3(across * 2.3, 7.0, now * 0.07)), 3.0); vec3 c = mix(low, high, smoothstep(-3.0, 4.0, at.y) * 0.6 + 0.4 * smoke); c += beam * shaft * (0.35 + 0.9 * smoke) * exp(-abs(along - 1.0) * 0.16) * power; gl_FragColor = vec4(c, 1.0); }` })); one.position.set(...at); /* 手前の物を先に描く。隠れる所の計算を、省ける */ one.renderOrder = 5; return { one, power, tick(time: number) { now.value = time + 40; } };
}
