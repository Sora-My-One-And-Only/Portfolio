import { BufferAttribute, BufferGeometry, DataTexture, FloatType, Mesh, NearestFilter, RGBAFormat, Vector2, Vector3 } from 'three';
import { clamp, dice, fbm, mix, noise, ramp } from '../maths';
import type { Dress } from '../skins';
import { stuff } from './look';
import { crop } from './season';

/** 章ごとの場所（x・z・高さ・平らにする半径）。1 本の道のように、北（-z）へ並ぶ */
export const STOPS = { plain: [16, -34, 0, 30], camp: [12, -84, 0.8, 11], board: [-4, -150, 1.1, 10], storm: [2, -216, 0.6, 13], signal: [12, -286, 1.0, 10], feast: [-4, -356, 0.8, 12] } as const;
/** 豊穣期の池 */
export const POND = { x: 17, z: -394, r: 25, y: 0.30 } as const;

/** ある地点の高さ */
export function height(x: number, z: number) {
  let h = (fbm(x / 130, z / 130, 3, 1) - 0.42) * 13 + (fbm(x / 30, z / 30, 2, 2) - 0.5) * 1.7;
  h += ramp(120, 260, Math.abs(x)) * 9 * fbm(x / 60, z / 60, 3, 5);
  for (const [a, b, y, r] of Object.values(STOPS)) h = mix(y + (noise(x / 5, z / 5, 6) - 0.5) * 0.22, h, ramp(r * 0.7, r * 2.3, Math.hypot(x - a, z - b)));
  const e = Math.hypot(x - POND.x, (z - POND.z) * 1.35) / POND.r + (noise(x / 11, z / 11, 7) - 0.5) * 0.3;
  return mix(POND.y - 1.3 * clamp(1.05 - e), h, ramp(0.92, 1.45, e));
}
/** 草の生え方（0〜1）。踏み固めた所と、水ぎわには生えない */
function grow(x: number, z: number, y: number) {
  let k = 1 - 0.75 * ramp(0.60, 0.74, fbm(x / 19, z / 19, 3, 11));
  for (const [[a, b], r] of [[STOPS.camp, 4.0], [STOPS.board, 2.6], [[STOPS.feast[0] + 4.1, STOPS.feast[1] + 4.7], 1.9]] as const) k *= ramp(r * 0.55, r * 1.25, Math.hypot(x - a, z - b) + (noise(x / 2.5, z / 2.5, 13) - 0.5) * 2);
  return k * ramp(POND.y + 0.02, POND.y + 0.30, y + Math.max(0, Math.hypot(x - POND.x, z - POND.z) - POND.r * 1.7));
}


/** 格子の面を 1 枚。点が 10 万を超えるので、60 行ごとに、画面を描かせる */
async function sheet(nx: number, nz: number, x0: number, z0: number, step: number, at: (x: number, z: number) => number, seed: (x: number, z: number, y: number) => number, rest: () => Promise<void>) {
  const spot = new Float32Array(nx * nz * 3), tint = new Float32Array(nx * nz * 3), index = new Uint32Array((nx - 1) * (nz - 1) * 6);
  for (let j = 0, n = 0; j < nz; j++) { if (j % 60 === 59) await rest(); for (let i = 0; i < nx; i++, n++) { const [x, z] = [x0 + i * step, z0 + j * step], y = at(x, z); spot.set([x, y, z], n * 3); tint.set([seed(x, z, y), 1, 0], n * 3); } }
  for (let j = 0, n = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++, n += 6) { const a = i + j * nx; index.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], n); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('color', new BufferAttribute(tint, 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(nx * nz * 2), 2)); one.setIndex(new BufferAttribute(index, 1)); one.computeVertexNormals();
  return one;
}
/** 地面の表（高さ・草の生え方）を読む GLSL。草のシェーダーが使う */
export const GROUND = `
uniform sampler2D ground; uniform vec3 groundFrame;
vec2 groundAt(vec2 p) { vec2 q = (p - groundFrame.xy) / groundFrame.z, f = fract(q); ivec2 i = ivec2(floor(q)); return mix(mix(texelFetch(ground, i, 0), texelFetch(ground, i + ivec2(1, 0), 0), f.x), mix(texelFetch(ground, i + ivec2(0, 1), 0), texelFetch(ground, i + ivec2(1, 1), 0), f.x), f.y).xy; }`;

/** 地面。近くは土の質感、草の生えた遠くは、風の波がわたる草の色にする */
export async function land(soil: Dress, rest: () => Promise<void>, lite: boolean) {
  const [X0, Z0, NX, NZ, STEP] = lite ? [-300, -640, 151, 181, 4] : [-300, -640, 301, 361, 2];
  const near = await sheet(NX, NZ, X0, Z0, STEP, height, grow, rest); await rest(); const far = await sheet(121, 121, -3000, -3400, 50, (x, z) => (x > X0 + 40 && x < X0 + (NX - 1) * STEP - 40 && z > Z0 + 40 && z < Z0 + (NZ - 1) * STEP - 40 ? -40 : height(x, z) - 0.6 + ramp(500, 1500, Math.hypot(x, z + 200)) * 70 * fbm(x / 420, z / 420, 3, 17)), () => 0.9, rest);
  const spot = near.getAttribute('position'), tint = near.getAttribute('color'), data = new Float32Array(NX * NZ * 4);
  for (let n = 0; n < NX * NZ; n++) data.set([spot.getY(n), tint.getX(n), 0, 0], n * 4);
  const map = new DataTexture(data, NX, NZ, RGBAFormat, FloatType); map.minFilter = map.magFilter = NearestFilter; map.needsUpdate = true;
  const look = stuff({ dirt: 0, uniforms: { ...crop, soilArt: { value: soil.art }, soilNor: { value: soil.nor } }, head: 'uniform sampler2D soilArt, soilNor; uniform vec3 rootTone, tipTone, earTone, soilTone; uniform float wet, bloom;', paint: `
    float far = distance(at, cameraPosition), green = vTint.x, wave = swell(at.xz), patchy = n3(vec3(at.xz * 0.16, 2.0));
    // 風の紋。向きの違う 2 枚を、まだらに混ぜて、どこまでも同じ向きの縞にしない
    vec2 way1 = mat2(0.80, -0.60, 0.60, 0.80) * at.xz * 0.26, way2 = mat2(0.34, 0.94, -0.94, 0.34) * at.xz * 0.19 + 0.37; float swap = smoothstep(0.40, 0.60, n3(vec3(at.xz * 0.09, 6.0)));
    vec3 a = mix(texture2D(soilArt, way1).rgb, texture2D(soilArt, way2).rgb, swap) * ${soil.gain.toFixed(3)}, b = texture2D(soilArt, at.zx * 0.043 + 0.37).rgb * ${soil.gain.toFixed(3)}; float bare = dot(a, vec3(0.34)) * 1.5 * (0.6 + dot(b, vec3(0.34)) * 1.1);
    vec2 bump = mix((texture2D(soilNor, way1).xy * 2.0 - 1.0) * mat2(0.80, -0.60, 0.60, 0.80), (texture2D(soilNor, way2).xy * 2.0 - 1.0) * mat2(0.34, 0.94, -0.94, 0.34), swap) * smoothstep(38.0, 4.0, far); n = normalize(n + vec3(bump.x, 0.0, bump.y) * 0.55);
    vec3 grass = mix(rootTone, tipTone, clamp(0.42 + 0.26 * wave * wave + 0.36 * (patchy - 0.5) + 0.26 * smoothstep(12.0, 60.0, far), 0.0, 1.0));
    base = mix(soilTone * bare * (0.72 + 0.5 * patchy), grass, green * smoothstep(-0.2, 0.7, green + (dot(a, vec3(0.33)) - 0.4) * 0.8) * 0.94);
    gloss = wet * (1.0 - green) * 0.75; metal = 0.0; base *= 1.0 - 0.45 * wet * (1.0 - green);
    base *= blot(at.xz);` });
  return { all: [new Mesh(near, look), new Mesh(far, look)], ground: { ground: { value: map }, groundFrame: { value: new Vector3(X0, Z0, STEP) } }, size: new Vector2(NX, NZ), drop() { map.dispose(); } };
}

/** 台地：上が平らで、横に層の入った岩山 */
function mesa(seed: number, wide: number, high: number, squeeze: number, lite: boolean) {
  const [round, rows] = lite ? [36, 24] : [96, 52], spot: number[] = [], tint: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= round; i++) {
    const a = i / round * Math.PI * 2, t = j / rows, [c, s] = [Math.cos(a), Math.sin(a)], skirt = Math.exp(-t * 5.5) * 0.75, cliff = (fbm(c * 1.9 + 9, s * 1.9 + 9, 3, seed) - 0.5) * 0.95, gully = Math.abs(noise(c * 5 + 20, s * 5 + 20, seed + 3) - 0.5) * 0.13 * (1 - skirt);
    const step = t * 6 + 0.7 * noise(c * 2, s * 2, seed + 9), layer = -0.17 * (Math.floor(step) / 6 + ramp(0.75, 1, step % 1) / 6) + 0.06 * (noise(t * 17, 3, seed + 5) - 0.5), cap = t > 0.965 ? Math.max(0, 1 - ((t - 0.965) / 0.035) ** 1.6) : 1, r = wide * (0.74 + skirt + cliff * 0.62 + layer - gully) * cap;
    spot.push(c * r, high * Math.min(1, t / 0.965) * (0.93 + 0.12 * noise(c * 1.7 + 4, s * 1.7 + 4, seed + 7)) - high * 0.04, s * r * squeeze); tint.push(t, dice(i, j, seed), skirt);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const a = i + j * (round + 1), b = a + round + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(spot.length / 3 * 2), 2)); one.setIndex(index); one.computeVertexNormals();
  return one;
}
/** 遠くの台地（x・z・太さ・高さ・奥行きの割合）。どの章の見晴らしにも、いくつか入るように散らす */
const ROCKS: [number, number, number, number, number][] = [
  [225, -430, 74, 66, 0.7], [96, -640, 44, 62, 1.2], [420, -560, 150, 92, 0.6], [-120, -470, 60, 50, 0.8], [-300, -620, 130, 88, 0.7], [-10, -980, 110, 96, 0.8], [330, -1020, 190, 130, 0.6], [-420, -960, 220, 150, 0.6],
  [-210, -190, 48, 36, 1.1], [560, -250, 160, 90, 0.8], [-520, -280, 180, 110, 0.7], [160, -1500, 260, 190, 0.5], [-230, -1600, 240, 230, 0.6], [820, -1200, 320, 190, 0.6], [-860, -960, 300, 200, 0.6],
];
export function rocks(rock: Dress, lite: boolean) {
  const look = stuff({ dirt: 0, uniforms: { ...crop, rockArt: { value: rock.art }, rockNor: { value: rock.nor } }, head: 'uniform sampler2D rockArt, rockNor; uniform vec3 tipTone, soilTone;', paint: `
    vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; vec3 q = at * 0.045; float t = vTint.x, up = n.y;
    vec3 a = tri(rockArt, q, w) * ${rock.gain.toFixed(3)}; n = bumped(rockNor, q, n, w, 0.8);
    float band = n3(vec3(at.y * 0.42, vTint.z * 2.0, 1.0)) * 0.6 + n3(vec3(at.y * 0.13 + 5.0, 1.0, 3.0)) * 0.4;
    base = mix(vec3(0.42, 0.21, 0.11), vec3(0.74, 0.50, 0.30), band) * (0.45 + 1.1 * dot(a, vec3(0.34)));
    base = mix(base, tipTone * 0.75, smoothstep(0.55, 0.85, up) * 0.8); base = mix(base, soilTone * 0.8, smoothstep(0.25, 0.6, vTint.z) * 0.6); gloss = 0.05; metal = 0.0;` });
  return ROCKS.map(([x, z, wide, high, squeeze], i) => { const one = new Mesh(mesa(i * 17 + 3, wide, high, squeeze, lite), look); one.position.set(x, height(x, z) - 1, z); one.rotation.y = i * 2.1; return one; });
}
