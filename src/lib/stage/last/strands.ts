import compact from '../../../assets/compact/last/strands.pack?url';
import { InstancedMesh, MathUtils, Matrix4, Mesh, Quaternion, Vector3, Vector4, type MeshStandardMaterial } from 'three';
import strands from '../../../assets/models/last/strands.pack?url';
import { leafy, seeded } from '../leaves';
import { isMesh, model, solid } from '../load';
import { vines } from './year';

/** 垂れたつたの、先のずれ（x と z、m）・葉のふるえ（m）・長さ。残っている長さ（かじられた分は描かない） */
interface Hang { pull: { value: Vector4 }; left: { value: number } }

/** つたの質感：上の端から垂れて、先へ行くほど大きく揺れる。葉は 1 枚ずつ、違う拍子でふるえる */
function hanging(base: MeshStandardMaterial, uniforms: Hang | null) {
  const skin = leafy(base.clone(), { through: 1.15, sway: 0, upright: 0, skin: vines });
  // 近くで見る葉なので、つやの濃淡も残す
  skin.roughnessMap = base.roughnessMap;
  skin.vertexColors = false;
  const [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()];
  skin.onBeforeCompile = (shader, renderer) => {
    before.call(skin, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 weight; varying float vTone;${uniforms ? ' varying float vDown; uniform vec4 pull;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvTone = weight.z;${uniforms ? `
  vDown = -position.y;
  float down = clamp(vDown / pull.w, 0.0, 1.0);
  transformed.xz += pull.xz * pow(down, 1.5);
  transformed.y += dot(pull.xz, pull.xz) * 0.55 / pull.w * down * down;
  transformed += normal * weight.y * sin(wind * (4.0 + 3.5 * weight.x) + weight.x * 40.0) * (0.0035 + pull.y);` : ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vTone;${uniforms ? ' varying float vDown; uniform float left;' : ''}`)
      .replace('#include <map_fragment>', `${uniforms ? 'if (vDown > left) discard;\n' : ''}#include <map_fragment>\ndiffuseColor.rgb *= 0.74 + 0.46 * vTone;`);
  };
  skin.customProgramCacheKey = () => `${key} hanging ${!!uniforms}`;
  return skin;
}

/** 垂らす所。長いものは右の端だけにして、キリンの目にかからないようにする：カメラから見た、奥行き・画面の右の端からの距離・大きさ・上下の軸まわりの向き。どの形（長さ）を使うか */
const HOOKS = [[2.18, 0.13, 1.0, 0.2, 0], [2.04, 0.30, 1.0, 0.5, 1], [2.30, 0.46, 0.86, 0.4, 2], [2.12, 0.66, 0.66, 2.9, 2], [1.96, -0.05, 1.1, 0.7, 1], [2.36, 0.88, 0.62, -0.3, 2]] as const;
const LEAVES = 16;

/** 手前に垂れる、つたのすだれ。place は、奥行き・右の端からの距離・上の端からの高さを、世界の中の場所にする */
export async function curtain(place: (deep: number, inset: number, over: number, out: Vector3) => Vector3, lite: boolean) {
  const parts: Record<string, Mesh<Mesh['geometry'], MeshStandardMaterial>> = {};
  (await model(lite ? compact : strands)).traverse(one => { if (isMesh(one)) parts[one.name.replace(/_\d+$/, '')] = one; });
  const shape = (name: string) => { const one = solid(parts[name]); return one.setAttribute('weight', one.getAttribute('color')).deleteAttribute('color'); };
  const base = parts.leaf.material, random = seeded(41);
  const long = [1.10, 0.86, 0.62];
  const all = HOOKS.map(([deep, inset, size, turn, kind]) => {
    const hang: Hang = { pull: { value: new Vector4(0, 0, 0, long[kind]) }, left: { value: 9 } };
    const one = new Mesh(shape(`strand-${kind}`), hanging(base, hang));
    one.scale.setScalar(size);
    one.receiveShadow = true;
    one.frustumCulled = false;
    return { one, hang, deep, inset, turn, size, long: long[kind] * size, at: new Vector3(), off: [0, 0], speed: [0, 0], beat: random() * 9, shake: 0 };
  });
  // かじられて、舞い落ちる葉
  const loose = new InstancedMesh(shape('leaf'), hanging(base, null), LEAVES);
  loose.frustumCulled = false;
  const fall = Array.from({ length: LEAVES }, () => ({ at: new Vector3(), way: new Vector3(), age: 99, spin: random() * 6, size: 0.7 + random() * 0.5 }));
  const [grid, turn, size, axis] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3()];

  return {
    all, loose, sprig: { shape: shape('sprig'), base },
    /** 画面の形に合わせて、掛ける所を決め直す */
    hook(yaw: number) {
      for (const { one, deep, inset, turn: about, at } of all) { one.position.copy(place(deep, inset, 0.03, at)); one.rotation.y = yaw + about; }
    },
    /** 葉を何枚か、はらはらと落とす */
    shed(from: Vector3, count: number) {
      for (const leaf of [...fall].sort((a, b) => b.age - a.age).slice(0, count)) {
        leaf.at.copy(from).add(axis.set(random() - 0.5, random() - 0.4, random() - 0.5).multiplyScalar(0.5));
        leaf.way.set(random() - 0.5, 0.2 + random() * 0.3, random() * 0.2 - 0.1).multiplyScalar(0.7);
        leaf.age = 0;
      }
    },
    /** 1 コマ進める。push は、つた 1 本ずつに、いま先を動かしたい所（右・手前、m）を返す */
    swing(clock: number, seconds: number, push: (strand: typeof all[number]) => [number, number, number]) {
      const steps = Math.max(1, Math.ceil(seconds / 0.012)), step = seconds / steps;
      for (const one of all) {
        const [right, near, shiver] = push(one), free = 3.6 / Math.sqrt(one.long);
        const want = [right + 0.018 * Math.sin(clock * 0.9 + one.beat), near + 0.012 * Math.sin(clock * 0.7 + one.beat * 2)];
        for (let k = 0; k < steps; k++) for (const i of [0, 1]) {
          one.speed[i] += ((want[i] - one.off[i]) * free * free * (Math.abs(want[i]) > 0.05 ? 5 : 1) - one.speed[i] * 1.1) * step;
          one.off[i] += one.speed[i] * step;
        }
        one.shake += (shiver - one.shake) * (1 - Math.exp(-seconds * 6));
        // 揺れは、つたの向きに合わせて回してから渡す（右は画面の右、手前はカメラの側）
        const a = -one.turn;
        const [x, z] = [one.off[0] / one.size, one.off[1] / one.size];
        one.hang.pull.value.x = x * Math.cos(a) + z * Math.sin(a);
        one.hang.pull.value.z = -x * Math.sin(a) + z * Math.cos(a);
        one.hang.pull.value.y = one.shake + 0.02 * Math.min(1, Math.hypot(...one.speed));
      }
      fall.forEach((leaf, i) => {
        leaf.age += seconds;
        const fade = MathUtils.smoothstep(leaf.age, 4.2, 5);
        leaf.way.y += (-0.42 - leaf.way.y) * (1 - Math.exp(-seconds * 1.8));
        leaf.at.addScaledVector(leaf.way, seconds).x += 0.32 * Math.sin(leaf.age * 3.1 + leaf.spin) * seconds;
        turn.setFromAxisAngle(axis.set(Math.sin(leaf.spin), 0.5, Math.cos(leaf.spin)).normalize(), leaf.age * 2.4 + leaf.spin + 0.8 * Math.sin(leaf.age * 3.1 + leaf.spin));
        loose.setMatrixAt(i, grid.compose(leaf.at, turn, size.setScalar(leaf.age > 5 ? 0 : leaf.size * (1 - fade))));
      });
      loose.instanceMatrix.needsUpdate = true;
    },
  };
}

/** 口にくわえた小枝。bite（m）だけ口の中へ引きこまれ、くちびるより内側は描かない */
export function nibbled(base: MeshStandardMaterial, bite: { value: number }) {
  const skin = hanging(base, null);
  const [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()];
  skin.onBeforeCompile = (shader, renderer) => {
    before.call(skin, shader, renderer);
    shader.uniforms.bite = bite;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vOut; uniform float bite;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z -= bite; vOut = transformed.z;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOut;').replace('#include <map_fragment>', 'if (vOut < 0.0) discard;\n#include <map_fragment>');
  };
  skin.customProgramCacheKey = () => `${key} nibbled`;
  return skin;
}
