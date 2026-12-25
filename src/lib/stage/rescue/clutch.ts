import { AdditiveBlending, Color, Group, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, Vector2, type Scene, type Vector3, type Vector3Tuple } from 'three';
import { soundFX } from '../../sound';
import { keepDrawing, poked, tell, told } from '../egg';
import { wind } from '../leaves';
import type { Stage } from '../room';

/** 一度に地面に残しておける、たまごの数 */
export const EGGS = 3;
type Kind = 'brown' | 'white' | 'gold';
const SHELLS: Record<Kind, { color: string; glow: string }> = {
  brown: { color: '#b57a50', glow: '#ffe6c8' }, white: { color: '#efe8d8', glow: '#ffffff' }, gold: { color: '#ffbe45', glow: '#ffb52e' },
};
/** 何個目に、金のたまごを産むか */
const GOLDEN = 3;

/** たまごの形。下が太く、上がとがる */
export const shell = (high = 0.075) => new LatheGeometry(Array.from({ length: 19 }, (_, i) => {
  const a = Math.PI * i / 18;
  return new Vector2(Math.sin(a) * high * 0.375 * (1 + 0.16 * Math.cos(a)), high * (0.5 - Math.cos(a) * 0.5));
}), 24);
export const skin = (kind: Kind) => new MeshStandardMaterial(kind === 'gold'
  ? { color: SHELLS.gold.color, roughness: 0.24, metalness: 1, emissive: '#7a4300', emissiveIntensity: 0.55 }
  : { color: SHELLS[kind].color, roughness: 0.5 });

/** 落ちている物から立ちのぼる、細い光 */
function ray() {
  const uniforms = { clock: wind, tone: { value: new Color() }, power: { value: 0 } };
  const beam = new Mesh(new PlaneGeometry(0.16, 0.62).translate(0, 0.31, 0), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms,
    vertexShader: `varying vec2 q; void main() { q = vec2(uv.x * 2.0 - 1.0, uv.y);
  vec4 mid = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 way = normalize(cameraPosition.xz - mid.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(mid.xyz + vec3(way.y * position.x, position.y, -way.x * position.x), 1.0); }`,
    fragmentShader: `uniform float clock, power; uniform vec3 tone; varying vec2 q; void main() {
  float core = exp(-q.x * q.x * 26.0) + 0.35 * exp(-q.x * q.x * 5.0) * (1.0 - q.y);
  gl_FragColor = vec4(tone * core * pow(max(0.0, 1.0 - q.y), 1.6) * smoothstep(1.0, 0.7, abs(q.x)) * power * (0.85 + 0.15 * sin(clock * 2.2)), 1.0); }`,
  }));
  beam.frustumCulled = false;
  beam.renderOrder = 8;
  beam.layers.set(1);
  return { beam, uniforms };
}

/** めんどりが残した、たまご。押すと拾える。金のたまごは、アタッシュケースに入る（case.ts が told('gold') を見る） */
export function clutch(scene: Scene, each: Stage['each'], pins: Record<string, Vector3Tuple>) {
  let [laid, found] = [0, 0];
  tell('found', '');
  const shape = shell(), skins = { brown: skin('brown'), white: skin('white'), gold: skin('gold') };
  const nests = Array.from({ length: EGGS }, (_, i) => {
    const name = `egg-${i}`, seat = new Group(), egg = new Mesh(shape, skins.brown), { beam, uniforms } = ray();
    // 横に寝かせる
    egg.rotation.set(1.25, i * 2.1, 0, 'YXZ');
    seat.add(egg, beam);
    seat.scale.setScalar(0);
    scene.add(seat);
    tell(name, '');
    pins[name] = [0, -9, 0];
    return { name, seat, egg, uniforms, kind: null as Kind | null, age: 0, taken: 0, picked: poked(name) };
  });
  each((_, seconds) => {
    for (const nest of nests) {
      const { seat, egg, uniforms, kind } = nest;
      const picked = nest.picked();
      if (!kind) continue;
      nest.age += seconds;
      if (picked && !nest.taken && told(nest.name)) {
        nest.taken = 0.001;
        tell(nest.name, '');
        tell('found', `${kind} ${++found}`);
        if (kind === 'gold') tell('gold', 'yes');
        soundFX.playEgg(kind === 'gold' ? 'gold' : 'pick', { vary: 0 });
      }
      if (nest.taken) nest.taken += seconds / 0.7;
      // 産み落とされて、二度、小さく弾む。拾うと、浮きながら消える
      const fall = Math.max(0, nest.age - 0.12), up = nest.taken ? MathUtils.smoothstep(nest.taken, 0, 1) : 0;
      egg.position.y = 0.026 + 0.09 * Math.abs(Math.cos(fall * 13)) * Math.exp(-fall * 6.5) + 0.26 * up;
      egg.rotation.y += seconds * (nest.taken ? 9 : 0);
      seat.scale.setScalar(MathUtils.smoothstep(nest.age, 0.05, 0.14) * (1 - MathUtils.smoothstep(nest.taken, 0.55, 1)));
      uniforms.power.value = (kind === 'gold' ? 1.5 : kind === 'white' ? 0.36 : 0.5) * MathUtils.smoothstep(nest.age, 0.7, 1.6) * (1 - up);
      if (nest.age < 1.8 || nest.taken) keepDrawing();
      if (nest.taken >= 1) { nest.kind = null; seat.scale.setScalar(0); }
    }
  });
  return {
    lay(at: Vector3) {
      const nest = nests.find(one => !one.kind) ?? nests.reduce((a, b) => (a.age > b.age ? a : b));
      laid++;
      nest.kind = laid === GOLDEN && !told('gold') ? 'gold' : laid % 2 ? 'brown' : 'white';
      [nest.age, nest.taken] = [0, 0];
      nest.egg.material = skins[nest.kind];
      nest.uniforms.tone.value.set(SHELLS[nest.kind].glow);
      nest.seat.position.copy(at);
      pins[nest.name] = [at.x, at.y + 0.05, at.z];
      tell(nest.name, nest.kind);
    },
  };
}
