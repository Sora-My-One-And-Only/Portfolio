import { BackSide, type BufferGeometry, CylinderGeometry, Group, Mesh, ShaderMaterial, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { TRUE } from '../shades';
import { fuse, taper } from '../parts';
import outline from './door.json';
import { heap } from './heap';
import { THICK } from './plan';

/**
 * 最後の戸の外：朝の、霧の中の道。空も地面も、視線の向きだけから同じ式で描くので、どこにも境目がない。
 * 戸は、道の真ん中の、白い線の上に、ぽつんと立っている
 */
const SCENE = /* glsl */ `
uniform float uDawn; uniform vec3 uFoot[2]; varying vec3 vP;
vec3 outside(vec3 from, vec3 d) {
  vec3 high = back(vec3(0.780, 0.768, 0.722)), mid = back(vec3(0.895, 0.874, 0.812)), low = back(vec3(0.355, 0.340, 0.298)); vec3 c = mix(mid, high, smoothstep(0.0, 0.62, d.y));
  if (d.y < -0.0005) {
    float t = -from.y / d.y, px = t * 0.0016 / max(0.06, -d.y); vec3 g = from + d * t; float near = exp(-t * 0.098), side = abs(g.x), dark = 0.0;
    for (int i = 0; i < 2; i++) { vec3 f = uFoot[i]; vec2 q = (g.xz - f.xy) * vec2(1.0, 1.7); dark = max(dark, exp(-dot(q, q) / (f.z * f.z + 0.0001)) * step(0.001, f.z)); }
    float patchy = noise(g.xz * vec2(0.9, 0.35)) * 0.6 + noise(g.xz * 2.7) * 0.4, wet = smoothstep(0.52, 0.78, noise(g.xz * vec2(0.42, 0.17) + 4.0)), line = smoothstep(0.075 + px, 0.055, side) * smoothstep(0.02, 0.05, abs(fract(g.z / 3.2 + 0.16) - 0.5) - 0.20) + smoothstep(0.065 + px, 0.045, abs(side - 3.1)), grass = smoothstep(3.35, 3.75, side + 0.3 * (patchy - 0.5));
    vec3 road = low * mix(0.80, 1.18, patchy); road = mix(road, mix(low, mid, 0.42), wet * 0.6); road = mix(road, back(vec3(0.80, 0.78, 0.71)), clamp(line, 0.0, 1.0) * (0.45 + 0.4 * patchy)); road = mix(road, low * vec3(0.92, 0.98, 0.74) * mix(0.7, 1.2, patchy), grass); c = mix(c, road * (1.0 - 0.62 * dark), near * 0.94);
  }
  return c * uDawn;
}`;
const NOISE = 'float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }';
const VERTEX = 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
/** 道ばたの電柱の、横の場所・はじめの場所・間隔（m）と、数 */
const SIDE = -5.4, START = -41, STEP = 9.5, MANY = 9;
function poles() {
  const tall = 6.6, rod = (a: Vector3Tuple, b: Vector3Tuple, r: number) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], () => r, 4, 6), all: BufferGeometry[][] = [];
  for (let i = 0; i < MANY; i++) { const z = START + STEP * i, lean = 0.05 * Math.sin(i * 2.7), one = [new CylinderGeometry(0.085, 0.125, tall, 10).translate(SIDE + lean, tall / 2, z), ...[tall - 0.35, tall - 1.0].map(y => rod([SIDE + lean - 0.8, y, z], [SIDE + lean + 0.8, y, z], 0.045))];
    if (i < MANY - 1) for (const [x, y] of [[-0.72, tall - 0.28], [0.72, tall - 0.28], [0.68, tall - 0.93]]) one.push(taper(Array.from({ length: 9 }, (_, k): Vector3Tuple => { const t = k / 8; return [SIDE + x + 0.05 * Math.sin((i + t) * 2.7), y - 0.85 * 4 * t * (1 - t), z + STEP * t]; }), () => 0.016, 24, 5)); all.push(one); } all.flat().forEach(one => Object.keys(one.attributes).forEach(name => { if (name !== 'position') one.deleteAttribute(name); })); return all.map(one => fuse(one));
}
export function mist() {
  const all = new Group(), own = { uDawn: { value: 1 }, /** 足もとの影：戸と、うさぎ（x・z・広さ） */ uFoot: { value: [new Vector3(0, 0.05, 1.5), new Vector3(0, 0, 0)] } }, head = `precision highp float; ${TRUE}\n${NOISE}\n${SCENE}\n`;
  const dome = new Mesh(new SphereGeometry(40, 24, 12), new ShaderMaterial({ name: 'pt-mist', uniforms: own, vertexShader: VERTEX, side: BackSide, depthWrite: false, fragmentShader: `${head}void main() { gl_FragColor = vec4(outside(cameraPosition, normalize(vP - cameraPosition)), 1.0); }` })); dome.renderOrder = -4; dome.frustumCulled = false;
  // 霧に沈む電柱。戸の面の幕より先に描いて、奥行きは書かない
  const far = new ShaderMaterial({ name: 'pt-poles', uniforms: own, vertexShader: VERTEX, depthWrite: false, fragmentShader: `${head}void main() { vec3 d = vP - cameraPosition; float t = length(d); gl_FragColor = vec4(mix(outside(cameraPosition, normalize(vec3(d.x, max(d.y, 0.0), d.z))), back(vec3(0.30, 0.285, 0.245)) * uDawn, exp(-t * 0.088) * smoothstep(-0.2, 1.4, vP.y + t * 0.03)), 1.0); }` }), line = poles().map(shape => new Mesh(shape, far)); line.forEach(one => { one.renderOrder = -3; });
  // 戸の面に張った、見えない幕：奥行きだけを書いて、うしろの廊下を隠す。戸の穴だけが開いている。穴は、枠のうしろまで少し広げて、継ぎ目に外の白が見えないようにする
  const veil = heap(), edge = outline as [number, number][], hole = edge.map(([x, y], i): [number, number] => { const [a, b] = [edge[Math.max(0, i - 1)], edge[Math.min(edge.length - 1, i + 1)]], [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy) || 1; return [x - (dy / l) * 0.012, Math.max(0, y + (dx / l) * 0.012)]; }); hole.push([hole[hole.length - 1][0], 0]); veil.flat([[-30, 0], ...hole, [30, 0], [30, 24], [-30, 24]], [], (u, v) => ({ at: [u, v, THICK - 0.02], uv: [u, v], glim: [0, 0] }), [0, 0, -1]); const cover = new Mesh(veil.shape(), new ShaderMaterial({ name: 'pt-veil', vertexShader: VERTEX, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }', colorWrite: false })); cover.renderOrder = -2; cover.frustumCulled = false; all.add(dome, ...line, cover);
  return { all, cover, own, drop() { all.traverse(one => { if (one instanceof Mesh) { one.geometry.dispose(); (one.material as ShaderMaterial).dispose(); } }); } };
}
