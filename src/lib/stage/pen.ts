import { AlwaysStencilFunc, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, EqualStencilFunc, KeepStencilOp, type Material, Mesh, MeshBasicMaterial, type Object3D, type OrthographicCamera as Flat, OrthographicCamera, ReplaceStencilOp, Scene, ShaderMaterial, Sphere, type WebGLRenderer } from 'three';
import type { Point } from './views';

export type Ink = readonly [number, number, number];
export const ink = (hex: string): Ink => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as unknown as Ink;

/** 画面の px で描く、線と三角。毎コマ、描くものを積みなおして、まとめて 1 回で描く */
export function strokes(max = 2600) {
  const spot = new Float32Array(max * 8), edge = new Float32Array(max * 12), tint = new Float32Array(max * 16), index = new Uint16Array(max * 6), shape = new BufferGeometry();
  for (let i = 0; i < max; i++) index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  const at = new BufferAttribute(spot, 2), side = new BufferAttribute(edge, 3), color = new BufferAttribute(tint, 4);
  for (const one of [at, side, color]) one.setUsage(DynamicDrawUsage); shape.setAttribute('position', at); shape.setAttribute('side', side); shape.setAttribute('ink', color); shape.setIndex(new BufferAttribute(index, 1)); shape.boundingSphere = new Sphere();
  const paint = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, uniforms: { unit: { value: 1 } }, vertexShader: 'attribute vec3 side; attribute vec4 ink; varying vec3 vSide; varying vec4 vInk; void main() { vSide = side; vInk = ink; gl_Position = projectionMatrix * vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float unit; varying vec3 vSide; varying vec4 vInk; void main() { float d = vSide.y - abs(vSide.x); gl_FragColor = vec4(vInk.rgb, vInk.a * clamp(d * unit / max(1.0, vSide.z * unit) + (vSide.z > 0.0 ? 0.0 : 0.5), 0.0, 1.0)); }' });
  const mesh = new Mesh(shape, paint), scene = new Scene(), camera = new OrthographicCamera(0, 1, 0, 1, -1, 1); mesh.frustumCulled = false; scene.add(mesh); let n = 0;
  const quad = (p: number[], e: number[], c: Ink, a: number, b = a) => { if (n >= max) return; spot.set(p, n * 8); edge.set(e, n * 12); tint.set([...c, a, ...c, a, ...c, b, ...c, b], n * 16); n++; };
  return {
    scene, camera,
    sized(wide: number, high: number, unit: number) { camera.right = wide; camera.bottom = high; camera.updateProjectionMatrix(); paint.uniforms.unit.value = unit; },
    /** はじめの太さ w から、終わりの太さ to へ。soft は、ふちをぼかす幅 */
    line(x1: number, y1: number, x2: number, y2: number, w: number, c: Ink, a = 1, { to = w, soft = 0, fade = a }: { to?: number; soft?: number; fade?: number } = {}) {
      const long = Math.hypot(x2 - x1, y2 - y1) || 1, [nx, ny] = [-(y2 - y1) / long, (x2 - x1) / long], [h, g] = [w / 2, to / 2], [p, q] = [h + 1, g + 1];
      quad([x1 + nx * p, y1 + ny * p, x1 - nx * p, y1 - ny * p, x2 + nx * q, y2 + ny * q, x2 - nx * q, y2 - ny * q], [p, h, soft, -p, h, soft, q, g, soft, -q, g, soft], c, a, fade);
    },
    /** 塗りつぶした多角形（角は 3 つか 4 つ） */
    fill(points: Point[], c: Ink, a = 1) { const [p, q, r, s = r] = points; quad([p.x, p.y, q.x, q.y, s.x, s.y, r.x, r.y], [0, 9, 0, 0, 9, 0, 0, 9, 0, 0, 9, 0], c, a); },
    /** この番号で切り抜いた枠の中にだけ描く */
    within(ref: number) { inFrame(paint, ref); },
    begin() { n = 0; },
    end() { shape.setDrawRange(0, n * 6); for (const one of [at, side, color]) { one.clearUpdateRanges(); one.addUpdateRange(0, n * 4 * one.itemSize); one.needsUpdate = true; } },
  };
}
export type Pen = ReturnType<typeof strokes>;

const inFrame = (one: Material, ref: number) => { one.stencilWrite = true; one.stencilRef = ref; one.stencilFunc = EqualStencilFunc; one.stencilFail = one.stencilZFail = one.stencilZPass = KeepStencilOp; };
/** 場面の中のものを、ぜんぶ、この番号の枠の中にだけ描く */
export function framed(all: Object3D, ref: number) { all.traverse(one => { const m = (one as Mesh).material as Material | undefined; if (m) inFrame(m, ref); }); }
/** 斜めの枠を、番号で切り抜く（色は塗らない） */
export function stencil() {
  const at = new BufferAttribute(new Float32Array(12), 3).setUsage(DynamicDrawUsage), shape = new BufferGeometry(); shape.setAttribute('position', at); shape.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: DoubleSide, stencilWrite: true, stencilFunc: AlwaysStencilFunc, stencilZPass: ReplaceStencilOp }), mesh = new Mesh(shape, m), scene = new Scene(); mesh.frustumCulled = false; scene.add(mesh);
  return { scene, cut(renderer: WebGLRenderer, camera: Flat, points: Point[], ref: number) { points.forEach(({ x, y }, i) => at.setXYZ(i, x, y, 0)); at.needsUpdate = true; m.stencilRef = ref; renderer.render(scene, camera); } };
}
