import { BufferAttribute, BufferGeometry, CircleGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, NormalBlending, PlaneGeometry, Points, ShaderMaterial, Vector3, type Camera, type Scene } from 'three';
import beast from '../../../assets/models/rescue/lurker.pack?url';
import { seeded } from '../leaves';
import { isMesh, model, solid } from '../load';

/** あごの付け根までの長さ（m）と、口を閉じるのに要る角度。モデルは、上下へ 20 度ずつ開いた姿（scripts/scenes/make_lurker.py） */
const HINGE = 2.35, SHUT = -MathUtils.degToRad(20), GAPE = MathUtils.degToRad(27);
/** 耳だけを水の上に出す深さと、完全に沈む深さ（m） */
const PROWL = -1.18, SUNK = -3.2;
/** 泳いでくる道のり：奥から、桟橋の先を回って、目の前へ */
const FAR = -19, NEAR = -1.9;
/** のみこむとき、口の中のどこに目が来るか（モデルの座標） */
const THROAT = new Vector3(0, 0.05, -1.35);
const PITCH = -0.42;

/** 水の上にのせる、透ける板。波の明るい峰（lit）と、暗い谷（deep）の濃さを fragment で決める。朝の水面は明るいので、白だけでは見えない */
export const WAVE = 'gl_FragColor = vec4(mix(vec3(0.20, 0.15, 0.17), vec3(1.0, 0.95, 0.93), lit / max(0.001, lit + deep)), min(1.0, max(lit * 0.85, deep * 0.55)));';
export function froth(size: [number, number], fragment: string, uniforms: Record<string, { value: unknown }>) {
  const one = new Mesh(new PlaneGeometry(...size).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms,
    vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 q; ${fragment}`,
  }));
  // 水面のあとに描く。映りこみには入れない
  one.renderOrder = 6;
  one.layers.set(1);
  one.position.y = 0.012;
  return one;
}

/** 水しぶき。撒いた粒が、放物線で落ちていく */
function spray() {
  const random = seeded(71), many = 900, way = new Float32Array(many * 3), own = new Float32Array(many);
  for (let i = 0; i < many; i++) {
    const a = random() * Math.PI * 2, out = 0.4 + random() ** 0.6 * 3.4;
    way.set([Math.cos(a) * out, 2.2 + random() * 5.2 * (1.15 - out / 4.4), Math.sin(a) * out * 0.8 + 1.2], i * 3);
    own[i] = random();
  }
  const shape = new BufferGeometry().setAttribute('position', new BufferAttribute(way, 3)).setAttribute('own', new BufferAttribute(own, 1));
  const uniforms = { age: { value: 9 } };
  const drops = new Points(shape, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: NormalBlending, uniforms,
    vertexShader: `uniform float age; attribute float own; varying float fade; void main() {
  float t = max(0.0, age - own * 0.16); vec3 p = position * t * (0.55 + 0.45 * exp(-t * 1.2)) + vec3(0.0, -4.9 * t * t, 0.0);
  vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; fade = step(0.001, t) * smoothstep(1.5, 0.5, t) * step(-0.05, p.y + own * 0.1);
  gl_PointSize = clamp((9.0 + 46.0 * own * own * own) / max(0.8, -v.z) * (1.0 + t), 1.5, 40.0); }`,
    fragmentShader: 'varying float fade; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(0.93, 0.86, 0.86, smoothstep(1.0, 0.25, d) * 0.55 * fade); }',
  }));
  drops.frustumCulled = false;
  drops.renderOrder = 7;
  drops.layers.set(1);
  return { drops, age: uniforms.age };
}

/** 湖の主。兎の耳のような 2 枚のひれだけを出して泳いできて、目の前で潜り、口をいっぱいに開けて跳びかかる。seconds は、向かってき始めてからの秒数で、のみこんだら true を返す */
export async function lurker(scene: Scene) {
  const gape = { value: SHUT }, body = new Group(), seat = new Group();
  (await model(beast)).traverse(one => {
    if (!isMesh(one)) return;
    const skin = one.material, [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()];
    skin.onBeforeCompile = (shader, renderer) => {
      before.call(skin, shader, renderer);
      shader.uniforms.gape = gape;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float gape;')
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  float jaw = sign(position.y) * gape * (1.0 - smoothstep(${(HINGE - 1).toFixed(2)}, ${HINGE.toFixed(2)}, -position.z));
  mat2 open = mat2(cos(jaw), -sin(jaw), sin(jaw), cos(jaw));
  objectNormal.yz = open * objectNormal.yz;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed.yz = open * (transformed.yz + vec2(0.0, ${HINGE.toFixed(2)})) - vec2(0.0, ${HINGE.toFixed(2)});`);
    };
    skin.customProgramCacheKey = () => `${key} jaw`;
    if (skin.name === 'red') { skin.emissive.set('#ff2a12'); skin.emissiveIntensity = 2.4; }
    const part = new Mesh(solid(one), skin);
    part.frustumCulled = false;
    body.add(part);
  });
  // のどの奥。中が空なので、ふさがないと、向こうの水が透けて見える
  const gullet = new Mesh(new CircleGeometry(1, 32), new MeshBasicMaterial({ color: '#070304', fog: false }));
  gullet.scale.set(1.02, 0.80, 1);
  gullet.position.set(0, 0.06, -2.9);
  body.add(gullet);
  const { drops, age } = spray();
  const power = { value: 0 }, clock = { value: 0 };
  // ひれが切る、V 字の波
  const wake = froth([5.2, 8.0], `uniform float power, clock; void main() {
  float back = (1.0 + q.y) * 0.5, wide = 0.10 + back * 0.80, side = abs(q.x);
  float wave = 0.6 + 0.4 * sin(back * 40.0 + clock * 8.0 - side * 14.0);
  float fade = smoothstep(1.0, 0.2, back) * smoothstep(0.0, 0.05, back) * power;
  float lit = (exp(-pow((side - wide) * 20.0, 2.0)) * wave + 0.5 * exp(-pow(q.x * 6.0, 2.0)) * wave) * fade;
  float deep = (exp(-pow((side - wide + 0.09) * 15.0, 2.0)) + 0.35 * smoothstep(wide, 0.0, side) * (1.0 - wave)) * fade;
  ${WAVE} }`, { power, clock });
  seat.add(body);
  scene.add(seat, drops, wake);
  let splashed = false;
  const hide = () => { seat.visible = wake.visible = drops.visible = false; age.value = 9; splashed = false; };

  return {
    hide,
    /** 近づいて、のみこむまで。t は 0 から。のみこんだら true */
    hunt(t: number, seconds: number, camera: Camera, onSplash: () => void) {
      const COMES = 3.3, DIVES = 0.6, WAITS = 0.95, LEAPS = 0.62;
      clock.value += seconds;
      seat.visible = true;
      if (t < COMES + DIVES) {
        // だんだん速く、くねりながら近づく
        const k = Math.min(1, t / COMES), run = k * k * 0.55 + k * 0.45;
        const place = (r: number) => new Vector3(0.45 + 1.5 * Math.sin(r * 5.6 + 0.6) * (1 - r) ** 0.8, 0, MathUtils.lerp(FAR, NEAR, r) + (t > COMES ? (t - COMES) * 3.4 : 0));
        const [at, next] = [place(run), place(Math.min(1, run + 0.02))];
        const rise = MathUtils.smoothstep(t, 0.0, 0.7), dive = MathUtils.smoothstep(t, COMES - 0.05, COMES + DIVES);
        seat.position.set(at.x, MathUtils.lerp(SUNK, PROWL, rise) + (SUNK - PROWL) * dive + 0.05 * Math.sin(t * 5), at.z - 0.6);
        seat.rotation.set(0.10 * dive, run < 0.97 ? Math.atan2(next.x - at.x, next.z - at.z) : 0, 0.05 * Math.sin(t * 5.4), 'YXZ');
        gape.value = SHUT;
        wake.visible = true;
        // 波は、ひれのうしろへ伸びる
        wake.position.set(seat.position.x - Math.sin(seat.rotation.y) * 6.1, 0.012, seat.position.z - Math.cos(seat.rotation.y) * 6.1);
        wake.rotation.y = seat.rotation.y;
        power.value = rise * (1 - dive);
        return false;
      }
      const u = (t - COMES - DIVES - WAITS) / LEAPS;
      wake.visible = false;
      if (u < 0) { seat.position.y = SUNK - 1; return false; }
      if (!splashed) { splashed = true; age.value = 0; drops.position.set(camera.position.x, 0, camera.position.z - 3.1); onSplash(); }
      age.value += seconds;
      drops.visible = true;
      // 口の中に、目が来るまで跳び上がる
      const end = THROAT.clone().applyAxisAngle(new Vector3(1, 0, 0), PITCH).negate().add(camera.position);
      const k = Math.min(1, u), rush = k * k * 0.35 + k * 0.65;
      seat.rotation.set(MathUtils.lerp(-1.15, PITCH, MathUtils.smoothstep(k, 0, 0.8)), 0, 0.16 * (1 - k));
      seat.position.set(end.x, MathUtils.lerp(SUNK - 0.4, end.y, 1 - (1 - k) ** 2), MathUtils.lerp(end.z - 5.6, end.z, rush));
      gape.value = MathUtils.lerp(SHUT * 0.4, GAPE, MathUtils.smoothstep(k, 0.0, 0.45)) - 0.5 * MathUtils.smoothstep(k, 0.88, 1);
      return u >= 1;
    },
    /** しぶきが落ちきるまで */
    settle(seconds: number) { if (age.value < 3) age.value += seconds; seat.visible = false; },
  };
}
