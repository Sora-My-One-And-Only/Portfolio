import { BoxGeometry, type BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, HalfFloatType, LatheGeometry, Mesh, type PerspectiveCamera, PlaneGeometry, type Scene, ShaderMaterial, Sprite, SpriteMaterial, AdditiveBlending, TorusGeometry, Vector2, Vector4, type Vector3Tuple, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { dice } from '../maths';
import { bit, fuse } from '../parts';
import { per, worn } from '../skins';
import { lamp, NOISE, stuff } from './look';
import { type Cloth, halo } from './room';

/** 道の幅の半分（建物の壁まで） */
export const HALF = 5.6;
const box = (w: number, h: number, d: number, tint: string, at: Vector3Tuple, gloss = 0.2, kind = 0, turn: Vector3Tuple = [0, 0, 0]) => bit(new BoxGeometry(w, h, d), tint, { at, turn }, gloss, kind);
/** 上のすぼんだ箱（屋根） */
function hip(w: number, h: number, d: number, inset: number, tint: string, at: Vector3Tuple) { const one = new BoxGeometry(w, h, d), p = one.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setZ(i, p.getZ(i) - inset); one.computeVertexNormals(); return bit(one, tint, { at }, 0.35); }

/** 古い石造りの建物 1 棟（正面が +z）。lit には、明かりのついた窓だけを入れる */
function house(seed: number, w: number, floors: number, lit: BufferGeometry[], glass: BufferGeometry[], warm: number) {
  const [stone, trim, iron] = [['#3a3d52', '#4a4152', '#343f52', '#4b4650'][seed % 4], ['#6a6d80', '#74697a', '#62708a', '#7b7480'][seed % 4], '#14161e'], G = 3.7, F = 3.0, high = G + F * floors, parts: BufferGeometry[] = [box(w, high, 0.6, seed % 5 === 1 || seed % 5 === 3 ? '#4a3438' : stone, [0, high / 2, -0.3], 0.18, seed % 5 === 1 || seed % 5 === 3 ? 0.75 : 0.5), box(w, 0.7, 0.14, trim, [0, 0.35, 0.05], 0.3)], n = Math.max(2, Math.round(w / 1.7)), step = w / n;
  // 階の間の帯・軒の蛇腹・屋根・煙突
  for (const [y, h, d] of [[G - 0.08, 0.16, 0.18], [G + 0.10, 0.20, 0.32], [high - 0.42, 0.14, 0.16], [high - 0.10, 0.30, 0.52]]) parts.push(box(w + 0.06, h, d, trim, [0, y, d / 2], 0.3));
  for (let i = 0; i < w / 0.42; i++) parts.push(box(0.15, 0.18, 0.26, trim, [-w / 2 + 0.21 + i * 0.42, high - 0.32, 0.16], 0.3));
  parts.push(hip(w, 2.1, 1.2, 0.75, '#1d2130', [0, high + 1.05, -0.45])); for (const x of [-0.42, 0.40]) { parts.push(box(0.8, 1.7, 0.6, stone, [x * w, high + 2.2, -0.9], 0.18, 0.5), box(0.94, 0.16, 0.74, trim, [x * w, high + 3.05, -0.9])); for (const k of [-1, 0, 1]) parts.push(bit(new CylinderGeometry(0.09, 0.11, 0.44, 10), '#5a3a34', { at: [x * w + k * 0.24, high + 3.32, -0.9] }, 0.2)); }
  // 角石
  for (let y = 0.8; y < high - 0.6; y += 0.42) for (const s of [-1, 1]) { const long = Math.round(y / 0.42) % 2 ? 0.44 : 0.28; parts.push(box(long, 0.38, 0.08, trim, [s * (w / 2 - long / 2), y, 0.03], 0.28)); }
  const pane = (x: number, y: number, ww: number, wh: number, on: boolean, top: number) => {
    (on ? lit : glass).push(box(ww, wh, 0.03, '#ffffff', [x, y, 0.02], 0.92)); for (const s of [-1, 1]) parts.push(box(0.10, wh + 0.12, 0.16, trim, [x + s * (ww / 2 + 0.04), y, 0.07], 0.3)); parts.push(box(ww + 0.18, 0.11, 0.16, trim, [x, y + wh / 2 + 0.04, 0.07], 0.3), box(ww + 0.38, 0.10, 0.28, trim, [x, y - wh / 2 - 0.06, 0.13], 0.3), box(0.045, wh, 0.07, iron, [x, y, 0.05], 0.4), box(ww, 0.05, 0.08, iron, [x, y + wh * 0.10, 0.05], 0.4), box(ww, 0.03, 0.06, iron, [x, y - wh * 0.24, 0.05], 0.4));
    if (top === 1) parts.push(box(ww + 0.42, 0.10, 0.30, trim, [x, y + wh / 2 + 0.20, 0.14], 0.3), bit(new CylinderGeometry((ww + 0.4) * 0.58, (ww + 0.4) * 0.58, 0.16, 3).rotateX(Math.PI / 2), trim, { at: [x, y + wh / 2 + 0.36, 0.10], size: [1, 0.46, 1] }, 0.3)); else if (top === 2) parts.push(bit(new TorusGeometry(ww / 2 + 0.06, 0.07, 6, 14, Math.PI), trim, { at: [x, y + wh / 2 - 0.02, 0.08], size: [1, 0.55, 1.4] }, 0.3));
  };
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) pane(-w / 2 + (i + 0.5) * step, G + F * f + 1.52, 0.86, f === floors - 1 ? 1.35 : 1.72, dice(seed * 31 + f, i, 7) < warm, f === 0 ? 1 : f === 1 ? 2 : 0);
  // 1 階：大きな窓と、扉
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * step; if (i === seed % n) { parts.push(box(1.0, 2.35, 0.06, '#1c1014', [x, 1.75, 0.02], 0.5), ...[-1, 1].flatMap(s => [box(0.20, 2.9, 0.26, trim, [x + s * 0.64, 1.85, 0.10], 0.3), ...[0, 1].map(k => box(0.34, 0.72, 0.03, '#2a171b', [x + s * 0.23, 1.2 + k * 0.95, 0.06], 0.5))]), box(1.66, 0.24, 0.40, trim, [x, 3.34, 0.18], 0.3), box(1.5, 0.16, 0.5, trim, [x, 0.42, 0.24], 0.3), box(1.8, 0.16, 0.8, trim, [x, 0.26, 0.38], 0.3)); } else pane(x, 2.05, Math.min(1.25, step - 0.45), 1.95, dice(seed, i, 9) < warm * 0.8, 2); }
  // 2 階の、鉄の手すり
  if (seed % 3 !== 1) { const y = G + 0.24; parts.push(box(w * 0.86, 0.08, 0.72, trim, [0, y, 0.40], 0.3), box(w * 0.86, 0.035, 0.035, iron, [0, y + 0.86, 0.72], 0.6), box(w * 0.86, 0.025, 0.025, iron, [0, y + 0.16, 0.72], 0.6)); for (let i = 0; i <= w * 0.86 / 0.15; i++) parts.push(box(0.018, 0.80, 0.018, iron, [-w * 0.43 + i * 0.15, y + 0.46, 0.72], 0.6)); }
  parts.push(bit(new CylinderGeometry(0.05, 0.05, high - 0.4, 8), iron, { at: [w / 2 - 0.16, high / 2, 0.12] }, 0.5)); return fuse(parts);
}
/** ガス灯。原点は、足もと */
function gaslight(glows: BufferGeometry[], place: (one: BufferGeometry) => BufferGeometry) {
  const I = '#12141b', post = new LatheGeometry([[0.17, 0], [0.17, 0.10], [0.13, 0.14], [0.12, 0.46], [0.085, 0.54], [0.060, 0.62], [0.046, 1.3], [0.040, 2.5], [0.062, 2.54], [0.062, 2.60], [0.034, 2.64], [0.032, 3.02], [0.10, 3.10], [0.0, 3.12]].map(([x, y]) => new Vector2(x, y)), 14);
  glows.push(place(bit(new CylinderGeometry(0.135, 0.088, 0.36, 6), '#ffffff', { at: [0, 3.31, 0] })));
  return place(fuse([bit(post, I, {}, 0.6), box(0.72, 0.030, 0.030, I, [0, 2.57, 0], 0.6), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return bit(new CylinderGeometry(0.010, 0.010, 0.38, 6), I, { at: [Math.sin(a) * 0.118, 3.31, Math.cos(a) * 0.118], turn: [Math.cos(a) * 0.13, 0, -Math.sin(a) * 0.13] }, 0.6); }), bit(new ConeGeometry(0.20, 0.20, 6), I, { at: [0, 3.59, 0] }, 0.6), bit(new CylinderGeometry(0.03, 0.05, 0.10, 8), I, { at: [0, 3.72, 0] }, 0.6), bit(new ConeGeometry(0.018, 0.13, 8), I, { at: [0, 3.82, 0] }, 0.6)]));
}

export interface Mood { /** 空：上・まん中・地平 */ sky: [string, string, string]; /** 月か、朝日：色・大きさ・場所（空の板の上の m） */ disc: [string, number, number, number]; /** 窓の明かり：色・明るさ・ともっている割合 */ warm: [string, number, number]; glow: string; haze: string; /** 道の照り返しの強さ */ gleam?: number }
/** ぬれた石畳の通り。町並みは、道に映りこむ */
export function street({ sky, disc, warm, glow, haze, gleam = 1 }: Mood, cloth: Cloth, small: boolean) {
  const all = new Group(), lit: BufferGeometry[] = [], glass: BufferGeometry[] = [], walls: BufferGeometry[] = [], glows: BufferGeometry[] = [];
  for (const s of [-1, 1]) { let [z, i] = [s < 0 ? 6 : -1, s < 0 ? 0 : 20]; while (z > -46) { const w = 5.2 + 2.0 * dice(i, 1), f = 2 + (dice(i, 2) > 0.45 ? 1 : 0), at = HALF + 0.25 * dice(i, 3), [ownLit, ownGlass]: BufferGeometry[][] = [[], []], one = house(i, w, f, ownLit, ownGlass, warm[2]), put = (g: BufferGeometry) => g.rotateY(-s * Math.PI / 2).translate(s * at, 0, z - w / 2); walls.push(put(one)); lit.push(...ownLit.map(put)); glass.push(...ownGlass.map(put)); z -= w + 0.04; i++; } }
  const posts = [[-1, 0.4], [1, -4.5], [-1, -9.5], [1, -14.5], [-1, -20], [1, -26], [-1, -33]].map(([s, z]) => ({ x: s * 3.55, z }));
  const iron = fuse(posts.map(({ x, z }) => gaslight(glows, one => one.translate(x, 0.12, z)))), curb = [-1, 1].flatMap(s => [box(2.4, 0.13, 60, '#3b4052', [s * 4.55, 0.065, -20], 0.45), box(0.20, 0.16, 60, '#565c70', [s * 3.30, 0.08, -20], 0.5)]);
  // 外壁：切り石の家と、れんがの家。壁の絵の向きは、面の向きで決める。雨の筋で、ところどころ照る
  const stone = stuff({ own: { ...worn('ash', cloth.ashlar), ...worn('red', cloth.brick) }, head: `vec2 lay(bool flank) { return (flank ? vSpot.zy : vSpot.xy) * (vStuff.y > 0.6 ? ${per(cloth.brick)} : ${per(cloth.ashlar)}); } vec3 slope(bool flank) { vec2 q = lay(flank), t = (vStuff.y > 0.6 ? texture2D(redNor, q).xy : texture2D(ashNor, q).xy) * 2.0 - 1.0; return vStuff.y < 0.25 ? vec3(0.0) : flank ? vec3(0.0, t.y, t.x) : vec3(t, 0.0); }`,
    paint: `float kind = vStuff.y, big = n3(vSpot * vec3(0.5, 0.35, 0.5)) * 0.6 + n3(vSpot * vec3(1.9, 0.8, 1.9)) * 0.4; metal = 0.0; gloss = 0.22 + 0.34 * big; if (kind > 0.25) { vec2 q = lay(abs(vNormal.x) > 0.6); vec3 orm = kind > 0.6 ? texture2D(redOrm, q).rgb : texture2D(ashOrm, q).rgb, skin = kind > 0.6 ? texture2D(redArt, q).rgb * ${(cloth.brick.gain * 6.6).toFixed(3)} : texture2D(ashArt, q).rgb * ${(cloth.ashlar.gain * 6.6).toFixed(3)}; diffuseColor.rgb *= skin * (0.30 + 0.70 * orm.r); gloss = clamp(0.62 * big + 0.40 * (1.0 - orm.g), 0.05, 0.7); } diffuseColor.rgb *= 0.55 + 0.75 * big;`, lean: 'slope(abs(vNormal.x) > 0.6)' });
  const pane = stuff({ paint: 'diffuseColor.rgb = vec3(0.010, 0.014, 0.024); gloss = 0.93; metal = 0.0;' }), light = lamp(warm[0], warm[1]), flame = lamp(glow, 5.2);
  const add = (parts: BufferGeometry[], look: ConstructorParameters<typeof Mesh>[1], shade = false) => { if (!parts.length) return; const one = new Mesh(fuse(parts), look); one.receiveShadow = shade; all.add(one); }; add([...walls, iron, ...curb], stone, true); add(glass, pane); add(lit, light); add(glows, flame);
  const flares = posts.map(({ x, z }) => { const one = new Sprite(new SpriteMaterial({ map: halo(), color: new Color(glow).multiplyScalar(0.62), blending: AdditiveBlending, depthWrite: false, fog: false })); one.position.set(x, 3.42, z); one.scale.setScalar(2.1); all.add(one); return one; });
  // 空：月（朝は日）と、流れる雲
  const now = { value: 0 }, back = new Mesh(new PlaneGeometry(96, 60), new ShaderMaterial({ depthWrite: false, uniforms: { now, top: { value: new Color(sky[0]) }, mid: { value: new Color(sky[1]) }, low: { value: new Color(sky[2]) }, tint: { value: new Color(disc[0]) }, ball: { value: [disc[2], disc[3], disc[1]] } }, vertexShader: 'varying vec2 at; void main() { at = position.xy + vec2(0.0, 26.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; varying vec2 at; uniform float now; uniform vec3 top, mid, low, tint, ball; ${NOISE} float f3(vec3 p) { return n3(p) * 0.52 + n3(p * 2.1) * 0.27 + n3(p * 4.3) * 0.14 + n3(p * 8.7) * 0.07; }
void main() { float h = at.y / 30.0; vec3 c = mix(low, mid, smoothstep(0.0, 0.34, h)); c = mix(c, top, smoothstep(0.24, 0.95, h)); vec2 d = at - ball.xy; float r = length(d) / ball.z, veil = f3(vec3(at.x * 0.075 + now * 0.012, at.y * 0.20, 3.0 + now * 0.006)), cloud = smoothstep(0.42, 0.72, veil); float crater = 0.84 + 0.22 * n3(vec3(d * 0.75 / ball.z * 3.0, 7.0)); vec3 disc = tint * crater * smoothstep(1.0, 0.985, r); c += tint * (0.34 * exp(-max(r - 1.0, 0.0) * 1.15) + 0.10 * exp(-max(r - 1.0, 0.0) * 0.32)) * (0.55 + 0.45 * cloud); c = mix(c + disc, mix(c * 0.62, c + tint * 0.10, veil), cloud * 0.62); gl_FragColor = vec4(c, 1.0); }` })); back.position.set(0, 26, -58); back.renderOrder = -5; all.add(back);
  const mirror = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: small ? 0 : 2 }), pane4 = { value: new Vector4(0, 0, 4, 4) };
  const road = new Mesh(new PlaneGeometry(HALF * 2, 66).rotateX(-Math.PI / 2).translate(0, 0, -22), stuff({ own: { ...worn('sett', cloth.cobble), mirror: { value: mirror.texture }, gleam: { value: gleam }, warmth: { value: new Color(glow) }, fogged: { value: new Color(haze) } }, ...{ head: `uniform vec4 pane; const vec2 SETT = ${per(cloth.cobble)} * 0.72; float near() { return smoothstep(0.12, 0.018, length(fwidth(vSpot.xz))); } float pool(vec2 p, float high) { return smoothstep(0.52, 0.63, n3(vec3(p * vec2(0.62, 0.34), 5.0)) * 0.72 + n3(vec3(p * vec2(1.9, 1.1), 8.0)) * 0.28 + (0.5 - high) * 0.16); }`,
    paint: `vec2 p = vSpot.xz; vec3 orm = texture2D(settOrm, p * SETT).rgb; float wet = pool(p, orm.b); diffuseColor.rgb = texture2D(settArt, p * SETT).rgb * ${(cloth.cobble.gain * 0.25).toFixed(4)} * vec3(0.84, 0.94, 1.22) * (0.25 + 0.75 * orm.r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.010, 0.012, 0.018), wet); gloss = mix(0.34 + 0.44 * (1.0 - orm.g), 0.94, wet); metal = 0.0;`,
    lean: 'vec3(1.0, 0.0, 1.0) * (texture2D(settNor, vSpot.xz * SETT).xzy * 2.0 - 1.0) * 0.60 * near() * (1.0 - pool(vSpot.xz, texture2D(settOrm, vSpot.xz * SETT).b))',
    // ぬれた石の映りこみ：石ごとの丸みで、少しずつゆがむ。水たまりは、まっすぐ映る
    shine: 'vec2 p = vSpot.xz, at = (gl_FragCoord.xy - pane.xy) / pane.zw; vec3 orm = texture2D(settOrm, p * SETT).rgb; float wet = pool(p, orm.b), f = 0.05 + 0.95 * pow(1.0 - clamp(normalize(vViewPosition).y, 0.0, 1.0), 5.0); vec2 tilt = clamp(texture2D(settNor, p * SETT).xy * 2.0 - 1.0, -0.4, 0.4) * vec2(0.050, 0.085) * near() * (1.0 - wet); vec3 sum = vec3(0.0); for (int i = 0; i < 6; i++) { float j = (float(i) - 2.5) * mix(0.017, 0.0012, wet); sum += min(texture2D(mirror, clamp(at + tilt + vec2(tilt.x * 0.2 * float(i - 3), j), 0.002, 0.998)).rgb, 1.9 * gleam); } lit += sum / 6.0 * f * gleam * mix(0.27 * mix(0.80, smoothstep(0.12, 0.52, orm.b), near()), 0.86, wet);' } }));
  { const look = road.material, base = look.onBeforeCompile; look.onBeforeCompile = (shader, renderer) => { shader.uniforms.pane = pane4; base.call(look, shader, renderer); }; } road.receiveShadow = true; all.add(road);
  return {
    all, road, back,
    tick(time: number) { now.value = time; flares.forEach((one, i) => { one.scale.setScalar(2.1 + 0.05 * Math.sin(time * 3.1 + i * 2)); }); },
    /** 道に映る町を、先に描いておく（場面をまるごと逆さにして、同じカメラで見る） */
    reflect(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, area: [number, number, number, number]) {
      const k = small ? 0.4 : 0.5, [w, h] = [Math.max(8, Math.round(area[2] * k)), Math.max(8, Math.round(area[3] * k))]; if (mirror.width !== w || mirror.height !== h) mirror.setSize(w, h);
      road.visible = false; scene.scale.y = -1; scene.updateMatrixWorld(true); renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, camera); scene.scale.y = 1; road.visible = true; scene.updateMatrixWorld(true); pane4.value.set(...area);
    },
    drop() { mirror.dispose(); all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); },
  };
}
