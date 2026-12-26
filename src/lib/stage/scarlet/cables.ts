import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, type OrthographicCamera, Scene, ShaderMaterial, Sphere, type WebGLRenderer } from 'three';
import { clamp, dice, mix } from '../maths';
import { INKS, type Pen } from './strokes';
import type { Point } from './views';

const N = 24, FINE = 4, M = (N - 1) * FINE + 1;
/** 差し込みの長さ。線は、差し込みのお尻につながり、差し込みの先が、留める所に届く */
const PLUG = 47;
export interface Plan { from: Point; /** 線の先を留める所。null なら、ぶら下がって揺れる */ to: Point | null; live: boolean; /** 長さのゆとり（1 でまっすぐ） */ slack: number; /** ぶら下がっているときの長さ（画面の高さに対して） */ hang?: number; /** 先が向く向き（ラジアン。真下が 0） */ face?: number; plug?: boolean }
interface Look { width: number; tint: [string, string]; alpha?: number; flat?: boolean; seed: number }

const RIBBON = `uniform float unit, live, time, phase, alpha, wide, twist; uniform vec3 edge, heart; varying vec2 vUv; varying float vLong;
void main() {
  float v = vUv.y, d = abs(v), px = 1.0 / max(1.0, wide * unit * 0.5), body = smoothstep(1.0 + px, 1.0 - px, d);
  float round = sqrt(max(0.0, 1.0 - v * v)); vec3 c = mix(edge, heart, round * 0.85); c = mix(c, vec3(1.0, 0.86, 0.66), smoothstep(0.16, 0.0, abs(v + 0.36)) * 0.50 * (1.0 - twist));
  float hit = exp(-pow((fract(vUv.x / 330.0 - time * 1.15 + phase) - 0.5) * 6.0, 2.0)) * live; c = mix(c * mix(0.62, 1.0, max(live, twist)), vec3(1.0, 0.92, 0.70), hit * (0.30 + 0.70 * round));
  gl_FragColor = vec4(c, body * alpha * smoothstep(0.0, 0.06, vLong));
}`;

/** 1 本の線。24 個の点をつないだ、ほんとうに垂れて揺れる紐（重さ・勢い・マウスに押される） */
function rope({ width, tint: [edge, heart], alpha = 1, flat = false, seed }: Look, gear: { size: number }) {
  const x = new Float32Array(N), y = new Float32Array(N), px = new Float32Array(N), py = new Float32Array(N), spot = new Float32Array(M * 4), uv = new Float32Array(M * 4), far = new Float32Array(M * 2), index: number[] = [];
  for (let i = 0; i < M - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  const shape = new BufferGeometry(), [at, side] = [new BufferAttribute(spot, 2).setUsage(DynamicDrawUsage), new BufferAttribute(uv, 2).setUsage(DynamicDrawUsage)]; shape.setAttribute('position', at); shape.setAttribute('uv', side); for (let i = 0; i < M * 2; i++) far[i] = (i >> 1) / (M - 1); shape.setAttribute('along', new BufferAttribute(far, 1)); shape.setIndex(index); shape.boundingSphere = new Sphere();
  const hue = (hex: string) => ({ value: [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) }), skin = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { unit: { value: 1 }, live: { value: 0 }, time: { value: 0 }, phase: { value: seed * 0.37 }, alpha: { value: alpha }, wide: { value: width }, twist: { value: flat ? 1 : 0 }, edge: hue(edge), heart: hue(heart) }, vertexShader: 'attribute float along; varying vec2 vUv; varying float vLong; void main() { vUv = uv; vLong = along; gl_Position = projectionMatrix * vec4(position.xy, 0.0, 1.0); }', fragmentShader: RIBBON });
  const mesh = new Mesh(shape, skin); mesh.frustumCulled = false;
  let [ready, tx, ty, vx, vy, glow, long, locked] = [false, 0, 0, 0, 0, 0, 0, false], plan: Plan | null = null;
  const me = {
    mesh, get tip() { return { x: x[N - 1], y: y[N - 1] }; }, get locked() { return locked; }, get live() { return glow; }, get plan() { return plan; },
    /** 先の向き */
    get face() { const dx = x[N - 1] - x[N - 4], dy = y[N - 1] - y[N - 4], own = Math.atan2(-dx, dy); return plan?.to ? mix(own, plan.face ?? 0, 0.82 + 0.18 * glow) : own; },
    tick(dt: number, time: number, next: Plan, wind: Point, high: number, calm: boolean) {
      plan = next; const { from, live, slack, face = 0 } = next, to = next.to && { x: next.to.x + Math.sin(face) * PLUG * gear.size, y: next.to.y - Math.cos(face) * PLUG * gear.size }, goal = to ? Math.max(Math.hypot(to.x - from.x, to.y - from.y) * slack, high * 0.03) : high * (next.hang ?? 0.26 + 0.12 * (dice(seed, 3) + slack * 0.6)); long = long && !calm ? long + (goal - long) * Math.min(1, dt * 7) : goal;
      if (!ready || calm) { const end = to ?? { x: from.x + high * 0.05 * Math.sin(seed * 2.4), y: from.y + long * 0.92 }; for (let i = 0; i < N; i++) { const k = i / (N - 1), sag = Math.sin(k * Math.PI) * high * 0.06 * (seed % 2 ? 1 : -1) * (slack - 1) * 6; x[i] = px[i] = mix(from.x, end.x, k) + sag; y[i] = py[i] = mix(from.y, end.y, k); } tx = end.x; ty = end.y; ready = true; }
      const steps = calm ? 0 : 2, h = dt / 2; locked = false;
      for (let s = 0; s < steps; s++) {
        if (to) { const f = live ? 260 : 120, d = live ? 24 : 15; vx += ((to.x - tx) * f - vx * d) * h; vy += ((to.y - ty) * f - vy * d) * h; tx += vx * h; ty += vy * h; } else { tx = x[N - 1]; ty = y[N - 1]; vx = (x[N - 1] - px[N - 1]) / h; vy = (y[N - 1] - py[N - 1]) / h; }
        for (let i = 1; i < N; i++) {
          const mx = (x[i] - px[i]) * 0.986, my = (y[i] - py[i]) * 0.986; px[i] = x[i]; py[i] = y[i];
          x[i] += mx + Math.sin(time * 0.9 + seed * 1.7 + i * 0.22) * high * 0.10 * h * h * 3; y[i] += my + high * 2.1 * h * h;
          // マウスが横切ると、押されて逃げる
          const dx = x[i] - wind.x, dy = y[i] - wind.y, near = Math.hypot(dx, dy); if (near < 70 && near > 0.01) { const k = (70 - near) / 70 * 1.5; x[i] += dx / near * k; y[i] += dy / near * k; }
        }
        const step = long / (N - 1);
        for (let turn = 0; turn < 16; turn++) {
          x[0] = from.x; y[0] = from.y; if (to) { x[N - 1] = tx; y[N - 1] = ty; }
          for (let i = 0; i < N - 1; i++) { const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy) || 1e-3, k = (d - step) / d * 0.5; if (k < 0 && to) continue; const [a, b] = [i === 0 ? 0 : i === N - 2 && to ? 2 : 1, i === N - 2 && to ? 0 : i === 0 ? 2 : 1]; x[i] += dx * k * a; y[i] += dy * k * a; x[i + 1] -= dx * k * b; y[i + 1] -= dy * k * b; }
        }
      }
      if (to) locked = Math.hypot(to.x - x[N - 1], to.y - y[N - 1]) < 5 && live; glow += ((locked || (calm && live) ? 1 : 0) - glow) * Math.min(1, dt * 9); if (calm) glow = live ? 1 : 0;
      skin.uniforms.live.value = flat ? 0.6 : glow; skin.uniforms.time.value = time; me.lay();
    },
    /** 点の間をなめらかにつないで、帯の形にする */
    lay() {
      let run = 0, [lx, ly] = [x[0], y[0]]; const get = (a: Float32Array, i: number) => a[clamp(i, 0, N - 1)];
      for (let i = 0; i < M; i++) {
        const j = Math.min(N - 2, Math.floor(i / FINE)), t = i / FINE - j, f = (a: Float32Array) => { const [p, q, r, s] = [get(a, j - 1), get(a, j), get(a, j + 1), get(a, j + 2)]; return [0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3), 0.5 * (r - p + 2 * (2 * p - 5 * q + 4 * r - s) * t + 3 * (3 * q - p - 3 * r + s) * t * t)]; }, [cx, dx] = f(x), [cy, dy] = f(y), d = Math.hypot(dx, dy) || 1;
        run += Math.hypot(cx - lx, cy - ly); lx = cx; ly = cy;
        // 平たい帯は、ねじれて、細くなったり広くなったりする
        const w = width / 2 * (flat ? 0.24 + 0.76 * Math.abs(Math.cos(i * 0.045 + seed * 1.9 + run * 0.0016)) : 1) + 0.6, [nx, ny] = [-dy / d * w, dx / d * w]; spot.set([cx + nx, cy + ny, cx - nx, cy - ny], i * 4); uv.set([run, 1 + 0.6 / w, run, -1 - 0.6 / w], i * 4);
      }
      at.needsUpdate = true; side.needsUpdate = true;
    },
    unit(k: number) { skin.uniforms.unit.value = k; },
    /** しばらく見えていなかった線は、次に出たとき、いまの場所から始める */
    reset() { ready = false; glow = 0; long = 0; locked = false; },
  };
  return me;
}
export type Rope = ReturnType<typeof rope>;

/** 線の束。背中の飾りの線（deco）と、部品に挿さって働く線（work） */
export function cables() {
  const none = { size: 0 }, gear = { size: 1 }, soft = new Scene(), front = new Scene(), deco = [[34, '#f3b0a4', '#f8cfc6', 0.85, 1], [20, '#e4574a', '#f4958a', 0.82, 1], [26, '#f6c3b9', '#fbe0da', 0.9, 1], [4, '#e0541c', '#ff9a3c', 1, 0], [3, '#c21d18', '#f0402c', 1, 0], [16, '#d93a30', '#f07a6c', 0.9, 1], [5, '#c81f19', '#ff5a34', 1, 0]].map(([width, a, b, alpha, flat], i) => rope({ width: width as number, tint: [a as string, b as string], alpha: alpha as number, flat: !!flat, seed: i + 11 }, none));
  const work = Object.fromEntries(['0', '1', '2', '3', 'work', 'mind', 'left', 'right'].map((name, i) => [name, rope({ width: i > 5 ? 11 : 8, tint: ['#b3140f', '#ff6a2a'], seed: i + 1 }, gear)])) as Record<string, Rope>, sparks: { x: number; y: number; vx: number; vy: number; age: number; size: number; spin: number }[] = [], were = new Map<Rope, boolean>();
  soft.add(...deco.map(one => one.mesh)); front.add(...Object.values(work).map(one => one.mesh));
  return {
    deco, work,
    unit(k: number) { for (const one of [...deco, ...Object.values(work)]) one.unit(k); },
    /** 差し込みの大きさ（1 で、長さ 47px） */
    size(k: number) { gear.size = k; },
    render(renderer: WebGLRenderer, camera: OrthographicCamera, which: 'soft' | 'front') { renderer.render(which === 'soft' ? soft : front, camera); },
    /** 先に付いた差し込みと、つながった瞬間に散る三角 */
    plugs(pen: Pen, dt: number) {
      const { size } = gear;
      for (const one of Object.values(work)) {
        if (!one.mesh.visible || !one.plan) { were.set(one, false); continue; }
        const { x, y } = one.tip, a = one.face, [c, s] = [Math.cos(a), Math.sin(a)], at = (over: number, along: number): Point => ({ x: x + (over * c - along * s) * size, y: y + (over * s + along * c) * size }), box = (w: number, from: number, to: number, ink: typeof INKS.black, alpha = 1) => { const [p, q] = [at(0, from), at(0, to)]; pen.line(p.x, p.y, q.x, q.y, w * size, ink, alpha); }, k = one.live;
        // 黒い筒・灰色の光・金の輪・2 本の歯
        box(15, 6, 38, INKS.black); { const [p, q] = [at(-3.4, 9), at(-3.4, 34)]; pen.line(p.x, p.y, q.x, q.y, 2.2 * size, INKS.grey, 0.8); } box(9, 0, 8, INKS.deep); box(18, 30, 35, k > 0.4 ? INKS.ember : INKS.red); if (k > 0.05) box(15, 19, 22, INKS.hot, k);
        for (const o of [-4, 4]) { const [p, q] = [at(o, 37), at(o, PLUG)]; pen.line(p.x, p.y, q.x, q.y, 3 * size, k > 0.4 ? INKS.hot : INKS.grey); }
        if (one.locked && were.get(one) === false) for (let i = 0; i < 12; i++) { const turn = i / 12 * 6.283 + dice(i, 2) * 0.5, v = 130 + 210 * dice(i, 5); sparks.push({ ...at(0, PLUG), vx: Math.cos(turn) * v, vy: Math.sin(turn) * v, age: 0, size: 4 + 7 * dice(i, 8), spin: turn * 3 }); } were.set(one, one.locked);
      }
      for (let i = sparks.length - 1; i >= 0; i--) { const one = sparks[i]; one.age += dt; if (one.age > 0.62) { sparks.splice(i, 1); continue; } one.x += one.vx * dt; one.y += one.vy * dt; one.vx *= 1 - dt * 3.4; one.vy *= 1 - dt * 3.4; const r = one.size * (1 - one.age / 0.62), turn = one.spin + one.age * 5; pen.fill([0, 1, 2].map(n => ({ x: one.x + Math.cos(turn + n * 2.094) * r, y: one.y + Math.sin(turn + n * 2.094) * r })), i % 3 ? INKS.ember : INKS.red); }
    },
  };
}
export type Cables = ReturnType<typeof cables>;
