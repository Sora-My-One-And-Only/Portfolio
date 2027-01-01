import { DataTexture, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, type Material, Matrix4, type Mesh, RepeatWrapping, RGBAFormat, type Texture } from 'three';
import { dice } from './maths';
import { type Recipe, stuff } from './stuff';
import { KIND } from './weave';

/** 毛 1 本の間隔（m）と、くり返し 1 回分の本数 */
const [GAP, MANY, SIDE] = [0.0092, 32, 256];
let strands: Texture | null = null, users = 0;
/** 毛の生え方。R は、その場所の毛の高さ（真ん中ほど高い、とがった形）、G は 1 本ごとの明るさ、B・A は倒れる向き */
function sprout() {
  const data = new Uint8Array(SIDE * SIDE * 4), cell = SIDE / MANY, wrap = (n: number) => (n + MANY) % MANY, tuft = (x: number, y: number) => { const [a, b] = [x / MANY * Math.PI * 2, y / MANY * Math.PI * 2]; return 0.5 + 0.22 * Math.sin(a * 3 + Math.sin(b * 2) * 1.6) + 0.22 * Math.sin(b * 4 + Math.sin(a * 3) * 1.4) + 0.06 * Math.sin((a + b) * 7); };
  // 毛 1 本ごとの、ずれ・高さ・明るさ・倒れる向きは、はじめに並べておく（点ごとに 9 本分を引き直すと、ここだけで 0.1 秒止まる）
  const blades = new Float64Array(MANY * MANY * 6), reach = cell * 0.92;
  for (let v = 0; v < MANY; v++) for (let u = 0; u < MANY; u++) blades.set([(dice(u, v, 1) - 0.5) * 0.8, (dice(u, v, 2) - 0.5) * 0.8, (0.62 + 0.38 * dice(u, v, 3)) * (0.66 + 0.42 * tuft(u, v)), dice(u, v, 4) * 255, dice(u, v, 5) * 255, dice(u, v, 6) * 255], (v * MANY + u) * 6);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell); let best = -1, own = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (wrap(cy + b) * MANY + wrap(cx + a)) * 6, dx = x + 0.5 - (cx + a + 0.5 + blades[k]) * cell, dy = y + 0.5 - (cy + b + 0.5 + blades[k + 1]) * cell, tall = blades[k + 2]; if (tall * (1 - Math.max(Math.abs(dx), Math.abs(dy)) / reach) <= best) continue; const h = tall * (1 - Math.hypot(dx, dy) / reach); if (h > best) { best = h; own = k; } }
    const k = (y * SIDE + x) * 4; data[k] = Math.max(0, Math.min(1, best)) * 255; data[k + 1] = blades[own + 3]; data[k + 2] = blades[own + 4]; data[k + 3] = blades[own + 5];
  }
  const one = new DataTexture(data, SIDE, SIDE, RGBAFormat); one.wrapS = one.wrapT = RepeatWrapping; one.magFilter = LinearFilter; one.minFilter = LinearMipmapLinearFilter; one.generateMipmaps = true; one.anisotropy = 4; one.needsUpdate = true; return one;
}
/** 毛の生やし方。どの材料でも同じ */
export interface Cut {
  /** 毛の長さ（m）。grow は、場所ごとの割合（float の式。position と normal が使える） */ long?: number; grow?: string;
  /** grow と comb の前に置く、頂点シェーダーの準備 */ start?: string;
  /** なでつける向き（形の中の軸）と、強さ */ comb?: string; lie?: number;
  layers?: number; /** 毛の太さ（1 で、9 mm おき）と、なでつけた向きへの長さ（太さの何倍か） */ thick?: number; streak?: number; /** 根もとの明るさ */ root?: number;
  /** どの部品にも生やす（ふつうは、KIND.fur の部品だけ） */ every?: boolean;
  /** 1 枚の布のような形（strip）の、両面に生やす。毛の並びは、uv に、この大きさ（m）を掛けて決める。paint では vBack が、裏で 1 になる */ sheet?: [number, number];
}
export interface Pelt extends Cut, Pick<Recipe, 'own' | 'shine' | 'sheen' | 'side' | 'head' | 'paint' | 'wear' | 'shaded'> {}
/** 1 つの層の厚みの中で、視線をたどる回数。これで、少ない層でも、輪郭に層の線が見えない */
const STEPS = 3;
/**
 * 毛の GLSL。材料の作りが違っても（three の標準の材料・世界ごとの手書きの材料）同じ毛になるよう、ここだけに書く。
 * face は、形の中の面の向きを持つ varying の名前。vertex は transformed を objectNormal のほうへ伸ばし、fragment は、すき間を捨てて diffuseColor.a と high・hair を残し、tone は根もとを暗くする
 */
export function hairs({ long = 0.026, grow = '1.0', start = '', comb = 'vec3(0.0, -1.0, 0.3)', lie = 1.15, layers = 11, thick = 0.62, streak = 2.2, root = 0.6, every = false, sheet }: Cut, face = 'vFace') {
  strands ??= sprout(); users++;
  const unit = GAP * MANY * thick, k = `vec2(${(1 / unit).toFixed(4)}, ${(1 / unit / streak).toFixed(4)})`;
  return {
    many: sheet ? layers * 2 : layers, own: { strands: { value: strands } },
    head: 'varying float vHigh, vBack, vLong; varying vec3 vRoot, vWay, vRay;', lib: 'vec2 lieBy; vec2 flat2(vec3 p, int side) { return side == 0 ? p.zy : side == 1 ? p.xz : p.xy; }',
    // 毛のない所は、もとの面の少し下へ沈めて隠す（1 点へ集めると、境目の三角形が、長く伸びて見える）
    vertex: `{ vBack = ${sheet ? 'float(gl_InstanceID % 2)' : '0.0'}; ${start} float grow = ${grow}, high = 1.0 - (float(gl_InstanceID${sheet ? ' / 2' : ''}) + 0.5) / ${layers.toFixed(1)}; vec3 up = normalize(objectNormal) * (1.0 - 2.0 * vBack), way = ${comb}; way -= up * dot(way, up); way *= ${sheet ? '0.0' : lie.toFixed(2)}; vHigh = high; vLong = ${long.toFixed(4)} * grow; vWay = way; vRoot = ${sheet ? `vec3(uv * vec2(${sheet[0].toFixed(3)}, ${sheet[1].toFixed(3)}), 0.0)` : 'position'};
transformed += (up * high + way * high * high) * vLong - up * 0.0025 * (1.0 - smoothstep(0.0, 0.06, grow));${every || sheet ? '' : ` if (floor(uv.y * 0.5 + 0.01) != ${(KIND.fur / 2).toFixed(1)}) transformed = vec3(0.0);`} }`,
    fragment: `vec3 up = ${sheet ? 'vec3(0.0, 0.0, 1.0)' : `normalize(${face})`}, sx = dFdx(vRoot), sy = dFdy(vRoot), ray = normalize(vRay); int side = abs(up.x) > max(abs(up.y), abs(up.z)) ? 0 : abs(up.y) > abs(up.z) ? 1 : 2; vec2 ux = flat2(sx, side) * ${k}, uy = flat2(sy, side) * ${k};
// 小さく見えるときは、毛を太くして、いつも 2 画素より細くしない（ちらつきと、のっぺりを防ぐ）
float near = max(length(ux), length(uy)) * ${MANY.toFixed(1)}, lod = max(0.0, log2(near * 2.0 + 1e-6)), k0 = exp2(-floor(lod)), much_ = fract(lod); near *= exp2(-lod); float soft = clamp(near * 0.9, 0.08, 0.5), keep = 0.0, high = vHigh; vec4 hair = vec4(0.0);
float down = min(dot(ray, up), -0.14); vec3 slide = (ray - up * dot(ray, up)) / down;
for (int i = 0; i < ${sheet ? 1 : STEPS}; i++) { float h = max(0.0, vHigh - float(i) * ${(1 / layers / STEPS).toFixed(5)}); vec3 q = vRoot + (slide * (h - vHigh) + vWay * (vHigh * vHigh - h * h)) * vLong; vec2 u = flat2(q, side) * ${k};${sheet ? ` u.y -= h * h * ${(lie * long / unit / streak).toFixed(4)};` : ''}
  vec4 one = mix(textureGrad(strands, u * k0, ux * k0, uy * k0), textureGrad(strands, u * k0 * 0.5, ux * k0 * 0.5, uy * k0 * 0.5), much_); float now = (one.r - h * 0.86) / soft + 0.5; if (now > keep) { keep = now; high = h; hair = one; } if (keep > 0.95) break; }
if (keep < 0.06) discard; diffuseColor.a = min(1.0, keep);`,
    tone: `diffuseColor.rgb *= mix(${root.toFixed(2)}, 1.08, smoothstep(0.0, 0.85, high)) * (0.86 + 0.26 * hair.g); lieBy = hair.ba - 0.5;`,
    drop() { if (!--users) { strands?.dispose(); strands = null; } },
  };
}
/** 毛の材料。peltOn で、形に生やす */
export function pelt({ own = {}, paint = '', shine, sheen, side, head, wear, shaded, ...cut }: Pelt = {}) {
  const set = hairs(cut), one = stuff({ shine, sheen, side, wear, shaded, own: { ...own, ...set.own }, head: `${set.head} ${set.lib}\n${head ?? ''}`, paint: `${set.fragment}\ngloss = 0.16; metal = 0.0; ${wear ? `kind = ${KIND.fur / 2};` : ''} ${paint} ${set.tone}` }), first = one.onBeforeCompile; one.alphaToCoverage = true;
  one.onBeforeCompile = (shader, renderer) => {
    first.call(one, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${set.head}`).replace('#include <project_vertex>', `${set.vertex}\n#include <project_vertex>\nvRay = transpose(mat3(modelViewMatrix)) * mvPosition.xyz;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(lieBy * 0.7, 0.0));');
  };
  const drop = one.dispose.bind(one); one.dispose = () => { drop(); set.drop(); };
  return Object.assign(one, { many: set.many });
}
/** 毛の材料：何枚重ねるかを持つ */
export type Hair = Material & { many: number };
/** 形に、毛を生やす。外側の層から先に描いて、隠れる層を省く。形と動きは、もとの物のまま */
export function peltOn(home: Mesh, hair: Hair) {
  const one = new InstancedMesh(home.geometry, hair, hair.many), same = new Matrix4(); for (let i = 0; i < hair.many; i++) one.setMatrixAt(i, same); one.frustumCulled = false; one.castShadow = false; one.receiveShadow = home.receiveShadow; one.layers.mask = home.layers.mask; home.add(one); return one;
}
