import { BackSide, Color, Group, Mesh, Quaternion, SphereGeometry, Vector3 } from 'three';
import { GLOSS, lathe, paint } from './shapes';
import { plastic, SHELL, toy } from './studio';

/** カプセルの玩具の星球。R は、下の器の半径。器の口には、まるい舞台が 1 枚はまっていて、章が替わると、裏返る。STAGE は、舞台の半径 */
export const R = 10, STAGE = 9.3;
/** 舞台は、真ん中がゆるく盛り上がる。DOME は盛り上がる高さ、LIP は縁の厚みの半分 */
const [DOME, LIP] = [0.85, 0.14];
/** 盛り上がりを、大きな球の一部と見たときの、球の半径と、真ん中の高さ */
export const BEND = (STAGE ** 2 + DOME ** 2) / (2 * DOME), CORE = LIP + DOME - BEND;
/** 舞台の、x（右へ）・z（手前へ）の所の、地面の高さ */
export const rise = (x: number, z: number) => Math.sqrt(Math.max(0, BEND ** 2 - x * x - z * z)) + CORE;

const [UP, NORMAL, side] = [new Vector3(0, 1, 0), new Vector3(), new Quaternion()];
/** 舞台の x・z の所に、地面にまっすぐ立てる。up は地面からの高さ、yaw は向き */
export function plant(x: number, z: number, turn: Quaternion, spot: Vector3, up = 0, yaw = 0) {
  NORMAL.set(x, Math.sqrt(Math.max(0, BEND ** 2 - x * x - z * z)), z).divideScalar(BEND);
  turn.setFromUnitVectors(UP, NORMAL).multiply(side.setFromAxisAngle(UP, yaw));
  return spot.set(x, rise(x, z), z).addScaledVector(NORMAL, up);
}

/** 器の縁の輪の、断面（半径・高さ）。どの星球も、この厚くて白い縁を持つ */
const RIM: [number, number][] = [[9.42, -1.1], [9.42, 0.1], [9.47, 0.24], [9.58, 0.33], [9.74, 0.36], [9.94, 0.33], [10.08, 0.22], [10.16, 0.04], [10.19, -0.2], [10.19, -0.9], [10.16, -1.06], [10.08, -1.17], [9.9, -1.24]];

/**
 * 星球の下半分：1 色の、つやを抑えた殻に、少し濃い帯が、太さを変えて何本か巻いてある。上の縁は、厚くて白い。
 * 模様のある絵は貼らない。どの章でも形は同じで、色だけが、縁から底へ流れて入れ替わる
 */
export function bowl() {
  const all = new Group(), dyes = { hue: { value: new Color() }, deep: { value: new Color() }, was: { value: new Color() }, wasDeep: { value: new Color() }, wash: { value: 9 }, reading: { value: 0 } };
  const skin = plastic('#ffffff', { roughness: 0.56, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.6 });
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, dyes);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nspot = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 spot; uniform vec3 hue, deep, was, wasDeep; uniform float wash, reading;
      float strip(float at, float from, float to) { return smoothstep(from - 0.006, from + 0.006, at) * smoothstep(to + 0.006, to - 0.006, at); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      // low は、縁から底までの角度（縁で 0、底で 1.57）。帯の境は、手で塗ったように、ゆるく波うつ
      vec3 v = normalize(spot); float around = atan(v.x, v.z), low = asin(clamp(-v.y, 0.0, 1.0)), at = low + 0.010 * sin(around * 3.0 + low * 9.0) + 0.005 * sin(around * 7.0 - low * 15.0);
      float band = max(max(strip(at, 0.27, 0.40), 0.55 * strip(at, 0.52, 0.58)), max(strip(at, 0.78, 1.02), 0.7 * strip(at, 1.22, 1.30)));
      // 文章を印刷する章では、うしろが静かになるように、帯をうすくする
      band *= 1.0 - 0.45 * reading;
      // 新しい色は、縁から底へ流れこむ
      float fresh = smoothstep(wash + 0.03, wash - 0.03, low + 0.03 * sin(around * 5.0));
      // 縁のすぐ下は、縁の影になる。文章を印刷する章では、影もうすくする
      diffuseColor.rgb = mix(mix(was, wasDeep, band), mix(hue, deep, band), fresh) * mix(0.42 + 0.36 * reading, 1.0, smoothstep(0.112, 0.20, low));`)
      // 影の側も、色が濁らないように、少しだけ自分の色で明るくする
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * 0.30;')
      // 殻に文章を印刷する章では、下のほうも暗くしない
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, reading * 0.8);\n#include <opaque_fragment>');
  };
  const from = Math.PI / 2 + 0.118, shell = new Mesh(new SphereGeometry(R, 128, 40, 0, Math.PI * 2, from, Math.PI - from), skin);
  const inner = new Mesh(new SphereGeometry(9.5, 64, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), plastic('#16206e', { side: BackSide, roughness: 0.7, clearcoat: 0 }));
  const trim = new Mesh(paint(lathe([...RIM].reverse(), 128), SHELL, GLOSS), toy());
  // 殻は、影を受けない。縁の影は上で描いてあるし、上に立つ物の影が曲面に落ちると、楔の形の染みに見える
  trim.receiveShadow = trim.castShadow = inner.receiveShadow = true; all.add(shell, trim, inner);
  return {
    all,
    /** 殻の色を替える。at に 9 を渡すと、すぐに替わる */
    dye([hue, deep]: readonly [string, string, ...string[]], at = 0) { dyes.was.value.copy(dyes.hue.value); dyes.wasDeep.value.copy(dyes.deep.value); dyes.hue.value.set(hue); dyes.deep.value.set(deep); dyes.wash.value = at; },
    /** reading は、殻に文章が載っている度合い（0〜1） */
    tick(dt: number, reading: number) { if (dyes.wash.value < 2) dyes.wash.value += dt * 3; dyes.reading.value = reading; },
  };
}
