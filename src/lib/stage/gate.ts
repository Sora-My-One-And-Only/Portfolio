import {
  AdditiveBlending, Color, CylinderGeometry, DataTexture, DoubleSide, Group, HalfFloatType, Matrix4, Mesh, PerspectiveCamera, Plane,
  PlaneGeometry, PointLight, RingGeometry, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget, type Scene, type Texture, type Vector3Tuple, type WebGLRenderer,
} from 'three';
import { SMALL, wind } from './leaves';
import { cloudy } from './noise';

/** 壁に開いた穴。at は真ん中、turn は部屋の内側を向く角度（0 で +z）、size は幅と高さ（m） */
export interface Gate {
  at: Vector3Tuple;
  turn: number;
  size: [number, number];
  color: string;
  /** ふだんは閉じていて、場面が自分で開け閉めする穴の、開きぐあい（0〜1）。at と turn も、場面が動かしてよい。ready は、向こうの部屋ができたか（stage.ts が書く） */
  ajar?: { value: number; ready?: boolean };
}

const pose = ({ at, turn }: Gate) => new Matrix4().makeRotationY(turn).setPosition(...at);
const DEEP = 0.4;
const nothing = new DataTexture(new Uint8Array([10, 12, 14, 255]), 1, 1);
nothing.needsUpdate = true;

/** 穴の見た目：向こうの部屋が見える面（カメラが通りぬけられるよう、奥へくぼませる）と、ゆらぐ縁 */
export function hole(gate: Gate) {
  const { size: [wide, high], color } = gate;
  const group = new Group();
  group.applyMatrix4(pose(gate));
  const uniforms = { view: { value: nothing as Texture }, frame: { value: new Vector2(1, 1) }, open: { value: 0 }, grow: { value: 0 }, hue: { value: new Color(color) }, clock: wind, grain: { value: cloudy() } };
  const SWIRL = `vec3 swirl(vec2 q, float r) { float n = 0.6 * texture(grain, vec3(q * 0.10, clock * 0.02)).r + 0.4 * texture(grain, vec3(q * 0.23 + 0.4, clock * 0.035)).r; return hue * (0.10 + 1.5 * smoothstep(0.35, 1.0, r) * n + 0.35 * n * n); }`;
  const glass = new ShaderMaterial({
    side: DoubleSide, fog: false, uniforms,
    vertexShader: `uniform float grow; varying vec2 q; void main() { q = position.xy; vec3 p = position; p.xy *= vec2(${(wide / 2).toFixed(3)}, ${(high / 2).toFixed(3)}) * grow; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D view; uniform vec2 frame; uniform float open, clock; uniform vec3 hue; uniform mediump sampler3D grain; varying vec2 q;
${SWIRL}
void main() { float r = length(q); vec3 c = texture2D(view, gl_FragCoord.xy / frame).rgb; gl_FragColor = vec4(mix(swirl(q, r), c, open), 1.0); }`,
  });
  const tunnel = new Mesh(new CylinderGeometry(1, 1, DEEP, 72, 1, true).rotateX(Math.PI / 2).translate(0, 0, -DEEP / 2), glass);
  const end = new Mesh(new RingGeometry(0, 1, 72, 1).translate(0, 0, -DEEP), glass);
  const rim = new Mesh(new PlaneGeometry(2.6, 2.6).translate(0, 0, 0.012), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: DoubleSide, blending: AdditiveBlending, uniforms,
    vertexShader: `uniform float grow; varying vec2 q; void main() { q = position.xy; vec3 p = position; p.xy *= vec2(${(wide / 2).toFixed(3)}, ${(high / 2).toFixed(3)}) * grow; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float clock; uniform vec3 hue; uniform mediump sampler3D grain; varying vec2 q;
void main() {
  float a = atan(q.y, q.x) / 6.2831853, r = length(q);
  float n = texture(grain, vec3(a * 3.0, clock * 0.07, r * 0.7)).r + 0.6 * texture(grain, vec3(a * 7.0 + 0.3, r * 1.3 - clock * 0.11, clock * 0.09)).r;
  float d = r - 0.985 - 0.018 * (n - 0.8);
  float core = smoothstep(0.034, 0.004, abs(d)), glow = d > 0.0 ? exp(-d * (11.0 - 5.0 * n)) : exp(d * 38.0);
  gl_FragColor = vec4(hue * (glow * 1.5 + core * 3.0) + vec3(core * 1.1), 1.0) * smoothstep(1.3, 1.12, r);
}`,
  }));
  rim.renderOrder = 8;
  rim.layers.set(SMALL);
  const lamp = new PointLight(color, 0, 5, 1.8);
  lamp.position.z = 0.5;
  group.add(tunnel, end, rim, lamp);
  return { group, uniforms, lamp, gate };
}
export type Hole = ReturnType<typeof hole>;

/** 穴の向こうの部屋を、のぞいている向きのまま描く。描いた絵は、穴の面が、画面の同じ場所から拾う */
export function beyond(renderer: WebGLRenderer, detail: number, samples: number) {
  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples });
  const far = new PerspectiveCamera();
  far.matrixAutoUpdate = far.matrixWorldAutoUpdate = false;
  far.layers.enable(SMALL);
  const [move, spot, size, plane, corner] = [new Matrix4(), new Vector3(), new Vector2(), new Plane(), new Vector4()];
  const flip = new Matrix4().makeRotationY(Math.PI);
  const box = [0, 0, 0, 0];

  /** 穴が画面のどこを占めるか。見えていなければ false */
  function framed(one: Hole, camera: PerspectiveCamera) {
    const [wide, high] = one.gate.size;
    let behind = 0;
    box.splice(0, 4, 1, 1, -1, -1);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      spot.set(x * wide / 2, y * high / 2, 0).applyMatrix4(one.group.matrixWorld);
      corner.set(spot.x, spot.y, spot.z, 1).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
      if (corner.w < 0.05) { behind++; continue; }
      const [u, v] = [corner.x / corner.w, corner.y / corner.w];
      box[0] = Math.min(box[0], u); box[1] = Math.min(box[1], v); box[2] = Math.max(box[2], u); box[3] = Math.max(box[3], v);
    }
    if (behind === 4) return false;
    if (behind) box.splice(0, 4, -1, -1, 1, 1);
    for (let i = 0; i < 4; i++) box[i] = Math.max(-1, Math.min(1, box[i]));
    return box[2] - box[0] > 0.004 && box[3] - box[1] > 0.004;
  }

  /** enter は、出た先の部屋の、入ってくる側の穴 */
  function draw(one: Hole, scene: Scene, enter: Gate, camera: PerspectiveCamera, frame: Vector2) {
    size.copy(frame).multiplyScalar(detail).round();
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    const into = pose(enter);
    far.matrixWorld.copy(move.copy(into).multiply(flip).multiply(one.group.matrixWorld.clone().invert())).multiply(camera.matrixWorld);
    far.matrixWorldInverse.copy(far.matrixWorld).invert();
    far.projectionMatrix.copy(camera.projectionMatrix);
    // 出口の壁より手前の物が映らないよう、手前の切り口を、出口の面に合わせる
    plane.setFromNormalAndCoplanarPoint(spot.set(0, 0, 1).transformDirection(into), new Vector3().setFromMatrixPosition(into)).applyMatrix4(far.matrixWorldInverse);
    const { elements: m } = far.projectionMatrix;
    if (plane.constant < -0.12) {
      corner.set((Math.sign(plane.normal.x) + m[8]) / m[0], (Math.sign(plane.normal.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
      const scale = 2 / (plane.normal.x * corner.x + plane.normal.y * corner.y + plane.normal.z * corner.z + plane.constant * corner.w);
      m[2] = plane.normal.x * scale; m[6] = plane.normal.y * scale; m[10] = plane.normal.z * scale + 1; m[14] = plane.constant * scale;
    }
    far.projectionMatrixInverse.copy(far.projectionMatrix).invert();
    const [x0, y0, x1, y1] = [Math.floor((box[0] + 1) / 2 * size.x) - 2, Math.floor((box[1] + 1) / 2 * size.y) - 2, Math.ceil((box[2] + 1) / 2 * size.x) + 2, Math.ceil((box[3] + 1) / 2 * size.y) + 2];
    target.scissorTest = true;
    target.scissor.set(Math.max(0, x0), Math.max(0, y0), Math.max(1, x1 - Math.max(0, x0)), Math.max(1, y1 - Math.max(0, y0)));
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, far);
    renderer.setRenderTarget(null);
    one.uniforms.view.value = target.texture;
    one.uniforms.frame.value.copy(frame);
  }
  return { framed, draw, far, dispose: () => target.dispose() };
}

/** 穴を閉じておく（まだ向こうの部屋ができていないとき・別の穴の向こうに見えているとき） */
export function close(one: Hole) { one.uniforms.view.value = nothing; one.uniforms.open.value = 0; }
