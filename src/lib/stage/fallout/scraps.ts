import { InstancedBufferAttribute, InstancedMesh, Matrix4, OrthographicCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, type WebGLRenderer } from 'three';
import { NOISE } from '../../finale/gl';
import { dice } from '../maths';
import { INK, inked } from './print';

const MANY = 48, TINTS = [INK.cream, INK.sky, INK.mustard, INK.tomato, INK.mint].map(one => inked(one));
interface Bit { x: number; y: number; vx: number; vy: number; turn: Vector3; spin: Vector3; size: number; live: boolean }
/** 紙が破れた瞬間に、縁からちぎれて落ちる、小さな紙きれ。画面の上に、じかに描く（場所は、描く画素で） */
export function scraps() {
  const shape = new PlaneGeometry(1, 1, 5, 4), info = new InstancedBufferAttribute(new Float32Array(MANY * 4), 4); shape.setAttribute('info', info);
  const look = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec4 info; varying vec2 q; varying vec4 kind; varying float turned; void main() { q = uv; kind = info; vec3 p = position; p.z += 0.42 * (p.x * p.x) + 0.10 * p.y; vec3 n = normalize(mat3(instanceMatrix) * vec3(-0.84 * position.x, -0.10, 1.0)); turned = n.z; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(p, 1.0); }',
    fragmentShader: `varying vec2 q; varying vec4 kind; varying float turned; ${NOISE} void main() { vec2 e = min(q, 1.0 - q); float edge = min(e.x, e.y) + (noise(q * 5.0 + kind.w * 31.0) - 0.62) * 0.34, w = fwidth(edge) + 0.004, a = smoothstep(0.0, w, edge); if (a < 0.01) discard; vec3 paper = vec3(0.93, 0.89, 0.79), c = turned > 0.0 ? mix(paper, kind.rgb, smoothstep(0.03, 0.05, edge)) : paper; gl_FragColor = vec4(c * (0.56 + 0.48 * abs(turned)), a); }` });
  const one = new InstancedMesh(shape, look, MANY), scene = new Scene(), eye = new OrthographicCamera(0, 1, 0, 1, -500, 500), list: Bit[] = Array.from({ length: MANY }, () => ({ x: 0, y: 0, vx: 0, vy: 0, turn: new Vector3(), spin: new Vector3(), size: 0, live: false })), m = new Matrix4(), q = new Quaternion(), at = new Vector3(), big = new Vector3(); one.frustumCulled = false; scene.add(one); let n = 0, high = 1;
  const none = m.clone().makeScale(0, 0, 0); list.forEach((_, i) => one.setMatrixAt(i, none));
  return {
    sized(w: number, h: number) { eye.right = w; eye.bottom = h; eye.updateProjectionMatrix(); high = h; },
    /** 破れ目の縁（中心 x・y と、半径 rx・ry）から、many 枚 */
    burst(x: number, y: number, rx: number, ry: number, many: number, unit: number) { for (let k = 0; k < many; k++) { const i = n++ % MANY, r = (s: number) => dice(n, s, 77), a = r(1) * Math.PI * 2, one = list[i]; Object.assign(one, { x: x + Math.cos(a) * rx * 0.9, y: y + Math.sin(a) * ry * 0.8, vx: (r(2) - 0.5) * 260 * unit, vy: (-60 - 190 * r(3)) * unit, size: (16 + 40 * r(4) ** 1.6) * unit, live: true }); one.turn.set(r(5) * 6, r(6) * 6, r(7) * 6); one.spin.set((r(8) - 0.5) * 13, (r(9) - 0.5) * 13, (r(10) - 0.5) * 7); const [cr, cg, cb] = TINTS[Math.floor(r(11) * 4.99)]; info.setXYZW(i, cr, cg, cb, r(12)); } info.needsUpdate = true; },
    draw(renderer: WebGLRenderer, dt: number, unit: number) {
      let live = 0; list.forEach((one_, i) => { if (!one_.live) return; one_.vy += 620 * unit * dt; const drag = Math.exp(-dt * 1.5); one_.vx *= drag; one_.vy *= drag; one_.turn.addScaledVector(one_.spin, dt); one_.x += (one_.vx + Math.sin(one_.turn.y) * 70 * unit) * dt; one_.y += one_.vy * dt; if (one_.y > high + 80 * unit) { one_.live = false; one.setMatrixAt(i, none); return; } live++; q.setFromAxisAngle(at.copy(one_.turn).normalize(), one_.turn.length()); one.setMatrixAt(i, m.compose(at.set(one_.x, one_.y, 0), q, big.set(one_.size, one_.size * 0.8, one_.size))); });
      if (!live) return; one.instanceMatrix.needsUpdate = true; renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(scene, eye); renderer.autoClear = true;
    },
    clear() { list.forEach((one_, i) => { one_.live = false; one.setMatrixAt(i, none); }); one.instanceMatrix.needsUpdate = true; }, drop() { shape.dispose(); look.dispose(); one.dispose(); },
  };
}
