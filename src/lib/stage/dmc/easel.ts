import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, type Texture, Vector2, Vector3, Vector4, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { type Cut, type P2 } from '../../dmc/cuts';
import { clamp, ramp } from '../maths';

/** 1 度に切れる、片の数と、線の数の上限 */
const [MAX, LINES] = [44, 8], SHADE = 30;
/** 切った形を、三角形にする。片ごとに、まわりへ落ちる影の輪と、本体（まん中から縁へ）を作る。data は、片の番号・縁までの px・切り口か（画面の端なら 0）・影の濃さ（本体は -1） */
function carve({ pieces }: Cut, w: number, h: number) {
  const spot: number[] = [], data: number[] = [], put = ([x, y]: P2, ...more: number[]) => { spot.push(x, y, 0); data.push(...more); };
  pieces.forEach(({ poly, mid }, i) => {
    const out = poly.map(([x, y]): P2 => { const [dx, dy] = [x - mid[0], y - mid[1]], long = Math.hypot(dx, dy) || 1; return [x + dx / long * SHADE, y + dy / long * SHADE]; });
    poly.forEach((a, k) => { const n = (k + 1) % poly.length, b = poly[n]; put(a, i, 0, 0, 1); put(b, i, 0, 0, 1); put(out[k], i, 0, 0, 0); put(b, i, 0, 0, 1); put(out[n], i, 0, 0, 0); put(out[k], i, 0, 0, 0); });
    poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, far = Math.abs((b[0] - a[0]) * (a[1] - mid[1]) - (a[0] - mid[0]) * (b[1] - a[1])) / long, side = (v: 0 | 1, end: number) => Math.abs(a[v] - end) < 0.5 && Math.abs(b[v] - end) < 0.5, rim = side(0, 0) || side(0, w) || side(1, 0) || side(1, h) ? 0 : 1; put(mid, i, far, rim, -1); put(a, i, 0, rim, -1); put(b, i, 0, rim, -1); });
  });
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('data', new BufferAttribute(new Float32Array(data), 4)); return one;
}
/** 剣の光のあと：細長い帯 */
function streaks({ lines }: Cut) { const spot: number[] = [], data: number[] = []; lines.forEach(({ a, b }, i) => { const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / long * 26, (b[0] - a[0]) / long * 26]; for (const [p, along, side] of [[a, 0, -1], [b, 1, -1], [a, 0, 1], [b, 1, -1], [b, 1, 1], [a, 0, 1]] as [P2, number, number][]) { spot.push(p[0] + n[0] * side, p[1] + n[1] * side, 0); data.push(along, side, i); } }); const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('data', new BufferAttribute(new Float32Array(data), 3)); return one; }

/** 章の切り替え：前の章の絵を、剣で切り、その片のすき間から、次の章の絵を見せる */
export function easel() {
  const eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new Scene(), size = { value: new Vector2(4, 4) }, move = { value: Array.from({ length: MAX }, () => new Vector4()) }, hub = { value: Array.from({ length: MAX }, () => new Vector2()) }, own = { before: { value: null as Texture | null }, heat: { value: 0 }, still: { value: 0 }, dawn: { value: 0 }, lift: { value: 0 }, hue: { value: new Vector3() } }, run = { value: Array.from({ length: LINES }, () => new Vector3()) }, base = { after: { value: null as Texture | null } };
  const plain = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: base, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vUv; uniform sampler2D after; void main() { gl_FragColor = vec4(texture2D(after, vUv).rgb, 1.0); }' });
  const glass = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { size, move, hub, ...own }, vertexShader: `attribute vec4 data; uniform vec2 size, hub[${MAX}]; uniform vec4 move[${MAX}]; uniform float lift; varying vec2 vUv; varying vec3 vData; void main() { int i = int(data.x + 0.5); vec4 m = move[i]; vec2 h = hub[i], q = position.xy - h; float c = cos(m.z), s = sin(m.z); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + h + m.xy; if (data.w > -0.5) q += vec2(5.0, 11.0) * lift; vUv = vec2(position.x / size.x, 1.0 - position.y / size.y); vData = data.yzw; gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, 0.0, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vData; uniform sampler2D before; uniform float heat, still, dawn, lift; uniform vec3 hue; void main() { if (vData.z > -0.5) { gl_FragColor = vec4(0.0, 0.0, 0.01, vData.z * vData.z * 0.66 * lift); return; } vec3 c = texture2D(before, vUv).rgb; float l = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(c, l * vec3(0.60, 0.78, 1.12) + vec3(0.0, 0.012, 0.035), still * 0.80); float e = vData.x; c += vData.y * heat * (vec3(1.0, 0.95, 0.92) * exp(-e / 1.15) * 0.85 + hue * (0.50 * exp(-e / 6.0) + 0.14 * exp(-e / 34.0))); c += vData.y * dawn * vec3(1.0, 0.66, 0.36) * (0.55 * exp(-e / 40.0) + 0.20 * exp(-e / 190.0)); gl_FragColor = vec4(c, 1.0); }` });
  const ray = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { size, run, hue: own.hue }, vertexShader: `attribute vec3 data; uniform vec2 size; uniform vec3 run[${LINES}]; varying vec2 vAt; varying vec3 vRun; void main() { vAt = data.xy; vRun = run[int(data.z + 0.5)]; gl_Position = vec4(position.x / size.x * 2.0 - 1.0, 1.0 - position.y / size.y * 2.0, 0.0, 1.0); }`,
    fragmentShader: 'varying vec2 vAt; varying vec3 vRun; uniform vec3 hue; void main() { float x = vAt.x, body = smoothstep(vRun.y, vRun.y + 0.34, x) * smoothstep(vRun.x, vRun.x - 0.012, x), thin = mix(0.4, 1.0, body), d = abs(vAt.y) * 26.0; vec3 c = vec3(0.92, 0.97, 1.0) * exp(-d / (1.5 * thin)) + hue * (0.55 * exp(-d / 5.0) + 0.0) * thin; gl_FragColor = vec4(c * body * vRun.z * smoothstep(1.0, 0.7, abs(vAt.y)), 1.0); }' });
  const back = new Mesh(new PlaneGeometry(2, 2), plain), shards = new Mesh(new BufferGeometry(), glass), rays = new Mesh(new BufferGeometry(), ray); [back, shards, rays].forEach((one, i) => { one.frustumCulled = false; one.renderOrder = i; scene.add(one); }); let made: Cut | null = null;
  return {
    draw(renderer: WebGLRenderer, a: WebGLRenderTarget, b: WebGLRenderTarget, cut: Cut, f: number, blue: boolean, w: number, h: number) {
      if (made !== cut) { made = cut; shards.geometry.dispose(); rays.geometry.dispose(); shards.geometry = carve(cut, w, h); rays.geometry = streaks(cut); cut.pieces.forEach(({ mid }, i) => hub.value[i].set(...mid)); }
      cut.pieces.forEach((_, i) => { const m = cut.move(i, f); move.value[i].set(m.x, m.y, m.turn, 0); }); cut.lines.forEach(({ start }, i) => run.value[i].set(ramp(start, start + cut.run, f) * 1.02, clamp((f - start - cut.run * 0.8) / 0.10) * 0.7, 1 - ramp(start + cut.run, start + cut.run + 0.11, f)));
      size.value.set(w, h); own.before.value = a.texture; base.after.value = b.texture; own.heat.value = cut.heat(f); own.still.value = cut.still(f); own.dawn.value = cut.dawn(f); own.lift.value = clamp(own.heat.value * 1.4); if (blue) own.hue.value.set(0.30, 0.62, 1.0); else own.hue.value.set(1.0, 0.16, 0.12);
      renderer.setRenderTarget(null); renderer.render(scene, eye);
    },
    drop() { [back, shards, rays].forEach(one => one.geometry.dispose()); [plain, glass, ray].forEach(one => one.dispose()); },
  };
}
