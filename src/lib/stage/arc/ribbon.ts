import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, ShaderMaterial, Vector3 } from 'three';
import { LANES } from '../../arc/deck';
import type { Lane } from './route';
import { along, type Point } from './trace';

const LEGS = 3, raw = (hex: string) => { const c = new Color(); c.setStyle(hex, ''); return new Vector3(c.r, c.g, c.b); };
const MOVE = `attribute vec3 way; attribute vec4 mark; attribute vec2 kind; uniform float time, ripple, heads[12]; varying vec3 vN; varying vec4 vMark; varying vec2 vKind; varying float vHead;
void main() {
  vec3 p = position, n = normal; float s = mark.x, lane = mark.z, wave = s * 0.62 - time * 0.9 + lane * 0.30, lift = kind.y;
  p.z += lift * 0.20 * sin(wave); n = normalize(n - way * lift * 0.30 * cos(wave));
  p += normalize(vec3(way.y, -way.x, 0.0) + 1e-5) * ripple * step(1.5, mark.w) * 0.046 * sin(s * 2.4 + time * 34.0 + lane * 1.7);
  vN = n; vMark = mark; vKind = kind; vHead = heads[int(mark.w * 4.0 + lane + 0.5)]; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const PAINT = `uniform vec3 lanes[4]; uniform float time, glow[4]; varying vec3 vN; varying vec4 vMark; varying vec2 vKind; varying float vHead;
void main() {
  float s = vMark.x, left = vHead - s; if (left < 0.0) discard; int lane = int(vMark.z + 0.5); vec3 n = normalize(vN), base = lanes[lane]; bool back = n.z < 0.0; if (back) n = -n;
  float lit = dot(n, normalize(vec3(-0.30, 0.42, 0.86))), sheen = pow(max(0.0, dot(n, normalize(vec3(-0.16, 0.62, 0.77)))), 46.0);
  vec3 c = base * mix(0.52, 1.03, smoothstep(0.25, 0.90, lit)); if (back) c = mix(c, vec3(0.10, 0.045, 0.17), 0.46);
  c += (0.16 + 0.34 * vKind.y) * sheen * vec3(1.0, 0.95, 0.86) * (back ? 0.4 : 1.0);
  float run = (fract((s + vMark.y * 0.34 - time * 4.2) / 30.0 + float(lane) * 0.055) - 0.5) * 30.0; c = mix(c, vec3(1.0, 0.97, 0.90), 0.32 * exp(-run * run * 0.8) + (vMark.w < 0.5 ? 0.30 * glow[lane] : 0.0));
  c = mix(c, vec3(0.93, 0.885, 0.81), smoothstep(1.5, 0.15, left)); gl_FragColor = vec4(c, 1.0);
}`;
/** 帯の下の、暗い所では青い光、紙の上では影 */
const UNDER = `uniform vec3 lanes[4]; varying vec4 vMark; varying vec2 vKind; varying float vHead;
void main() {
  if (vMark.x > vHead) discard; float u = abs(vMark.y), soft = (1.0 - u) * (1.0 - u) * (3.0 - 2.0 * (1.0 - u)); bool first = vMark.z < 0.5;
  gl_FragColor = vKind.x > 0.5 ? vec4(vec3(0.13, 0.24, 1.0), first ? soft * 0.62 : 0.0) : vec4(vec3(0.27, 0.13, 0.26), soft * 0.30);
}`;

function strip(all: { lane: Lane; dark: (y: number) => number; loose: (y: number) => number }[], grow: number, slide: [number, number]) {
  const spots: number[] = [], normals: number[] = [], ways: number[] = [], marks: number[] = [], kinds: number[] = [], index: number[] = [], [a, b, t, n] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (const { lane: { lane, leg, path }, dark, loose } of all) {
    // 曲がり角の内側では、曲がりの中心を越えて折り返さないように、幅をおさえる
    const start = spots.length / 3, edge = ({ x, y, z, u, v, w, c }: Point, way: number, to: Vector3) => { const far = c * way > 0 ? Math.min(w / 2 * grow, 0.97 / Math.abs(c)) : w / 2 * grow; return to.set(x - v * far * way + slide[0], y + u * far * way + slide[1], z); };
    path.forEach((one, i) => {
      edge(one, 1, a); edge(one, -1, b); const next = path[Math.min(path.length - 1, i + 1)], prev = path[Math.max(0, i - 1)]; t.set(next.x - prev.x, next.y - prev.y, 0).normalize(); n.set(0, 0, 1);
      for (const [p, way] of [[a, 1], [b, -1]] as const) { spots.push(p.x, p.y, p.z); normals.push(n.x, n.y, n.z); ways.push(t.x, t.y, t.z); marks.push(one.s, way, lane, leg); kinds.push(dark(one.y), loose(one.y)); }
      if (i) { const k = start + i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); }
    });
  }
  const shape = new BufferGeometry(), set = (name: string, list: number[], size: number) => shape.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  set('position', spots, 3); set('normal', normals, 3); set('way', ways, 3); set('mark', marks, 4); set('kind', kinds, 2); shape.setIndex(index); return shape;
}

/** 4 本の色帯。ページのいちばん上から下まで、1 つの形で持つ */
export function ribbon() {
  /** heads：帯がどこまでのびたか（leg × 4 本） */
  const heads = { value: new Float32Array(LEGS * 4) }, share = { time: { value: 0 }, heads, ripple: { value: 0 }, glow: { value: new Float32Array(4) } };
  const uniforms = { ...share, lanes: { value: LANES.map(raw) } }, face = new Mesh(new BufferGeometry(), new ShaderMaterial({ vertexShader: MOVE, fragmentShader: PAINT, uniforms, side: DoubleSide, transparent: true })), under = new Mesh(new BufferGeometry(), new ShaderMaterial({ vertexShader: MOVE, fragmentShader: UNDER, uniforms, side: DoubleSide, transparent: true, depthWrite: false, depthTest: false }));
  // 影と光は、帯より先に描く（透ける材質は、透けないものより後になるので、帯のほうも、同じ組に入れておく）
  face.frustumCulled = under.frustumCulled = false; under.renderOrder = -1; let lanes: Lane[] = [];
  const goal = new Float32Array(LEGS * 4), pace = [1, 0.9, 1.08, 0.96];
  return {
    face, under, share, get lanes() { return lanes; },
    /** 道すじが変わったら、作り直す。dark：その高さが暗い章か（光か影か）。loose：宙に浮いて、ゆれる所 */
    build(next: Lane[], dark: (y: number) => number, loose: (y: number) => number) { lanes = next; const all = next.map(lane => ({ lane, dark, loose })); face.geometry.dispose(); under.geometry.dispose(); face.geometry = strip(all, 1, [0, 0]); under.geometry = strip(all, 2.5, [0.07, -0.11]); },
    /** 帯の先を進める。画面に入ってきた所まで、のびてくる。戻っても、縮まない */
    tick(dt: number, time: number, down: number, calm: boolean) {
      share.time.value = time; const line = -(down + 11.6);
      for (const { lane, leg, path } of lanes) {
        const k = leg * 4 + lane, long = path.at(-1)!.s; let reach = long; for (const one of path) if (one.y < line) { reach = one.s; break; }
        goal[k] = Math.max(goal[k], reach); if (calm) { heads.value[k] = long + 2; continue; }
        const left = goal[k] + (goal[k] >= long ? 2 : 0) - heads.value[k]; heads.value[k] += Math.max(0, Math.min(left, dt * (9 + left * 3.4) * pace[lane]));
      }
    },
    /** 帯の先が、その所を過ぎたか */
    past(lane: number, s: number) { const one = lanes[lane]; return !one || heads.value[one.leg * 4 + one.lane] > s; },
    where: (lane: number, s: number) => along(lanes[lane].path, s),
    drop() { for (const one of [face, under]) { one.geometry.dispose(); one.material.dispose(); } },
  };
}
export type Ribbon = ReturnType<typeof ribbon>;
