import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial, Quaternion, Vector3, type MeshStandardMaterial, type Vector3Tuple } from 'three';
import float from '../../../assets/models/rescue/bob.pack?url';
import cane from '../../../assets/models/rescue/rod.pack?url';
import { soundFX } from '../../sound';
import { built } from '../clad';
import { calm, isPointed, keepDrawing, poked, tell } from '../egg';
import { isMesh, solid } from '../load';
import type { Stage } from '../room';
import { froth, lurker, WAVE } from './lurker';

/** 竿の、手もとと先。桟橋の端の杭に立てかけてある（m） */
const BUTT = new Vector3(-2.35, 0.68, 0.25), TIP = new Vector3(-0.62, 2.20, -1.12), LONG = 2.75;
/** うきの浮いている所と、大きさ */
const FLOATS: Vector3Tuple = [0.6, 0, -0.8], SIZE = 1.25;
/** 何度目に引いたら、主が来るか */
const THIRD = 3;
/** うきが沈んでから、来るまで。のみこまれている間（秒） */
const HUSH = 1.5, DARK = 3.0;
const SAG = 14;

/** 桟橋に置き忘れられた釣り竿。うきを押すと、引きが強くなり、三度目に、食いついたものが、こちらへ来る（のみこまれた画面は components/worlds/rescue/Swallowed.tsx） */
export async function angling({ scene, each, camera }: Stage, pins: Record<string, Vector3Tuple>) {
  const [rod, bob, beast] = await Promise.all([built(cane), built(float), lurker(scene)]);
  // 竿は、先へ行くほどしなる
  const bend = { value: new Vector3() };
  const pole = rod.clone(false);
  rod.traverse(one => {
    if (!isMesh(one)) return;
    const skin = one.material as MeshStandardMaterial, [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()], part = one.clone();
    part.geometry = solid(one);
    part.position.set(0, 0, 0);
    part.scale.setScalar(1);
    part.castShadow = true;
    skin.onBeforeCompile = (shader, renderer) => {
      before.call(skin, shader, renderer);
      shader.uniforms.bend = bend;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 bend;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += bend * pow(position.y / ${LONG.toFixed(2)}, 2.4);`);
    };
    skin.customProgramCacheKey = () => `${key} rod`;
    pole.add(part);
  });
  const way = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), TIP.clone().sub(BUTT).normalize());
  pole.position.copy(BUTT);
  pole.quaternion.copy(way);
  bob.scale.setScalar(SIZE);
  // 竿の先から、うきまでの糸
  const thread = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array((SAG + 1) * 3), 3));
  const line = new Line(thread, new LineBasicMaterial({ color: '#3a3440', transparent: true, opacity: 0.55, fog: false }));
  line.frustumCulled = false;
  line.layers.set(1);
  // うきのまわりに広がる輪
  const ages = [9, 9, 9], rings = froth([4.4, 4.4], `uniform float ages[3]; void main() {
  float d = length(q), lit = 0.0, deep = 0.0;
  for (int i = 0; i < 3; i++) { float t = ages[i], r = 0.06 + 0.40 * t; float go = exp(-t * 1.3) * step(t, 3.0);
    lit += (exp(-pow((d - r) * 40.0, 2.0)) + 0.6 * exp(-pow((d - r * 0.62) * 44.0, 2.0))) * go;
    deep += (exp(-pow((d - r + 0.035) * 34.0, 2.0)) + 0.6 * exp(-pow((d - r * 0.62 + 0.032) * 38.0, 2.0))) * go; }
  lit *= smoothstep(1.0, 0.7, d); deep *= smoothstep(1.0, 0.7, d);
  ${WAVE} }`, { ages: { value: ages } });
  rings.position.set(FLOATS[0], 0.012, FLOATS[2]);
  scene.add(pole, bob, line, rings);

  const hit = poked('bob', 'plop');
  let [pulls, dip, pull, bow, hunt, dark, nibble, stir, last, held] = [0, 0, 0, 0, -1, 0, 4, 0, 0, false];
  const [down, from, to, spot] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const ring = () => { ages.pop(); ages.unshift(0); };
  const reset = () => { [pulls, hunt, dark, pull, nibble] = [0, -1, 0, 0, 5]; beast.hide(); tell('gulp', ''); };
  let first = true;

  each((now, seconds) => {
    if (first || now.clock - last > 0.5) { first = false; reset(); }
    last = now.clock;
    ages.forEach((t, i) => { ages[i] = t + seconds; });
    const quiet = hunt < 0 && !dark;
    if (hit() && quiet) {
      pulls++;
      pull = pulls === 1 ? 0.62 : 1;
      ring();
      soundFX.playEgg('plop', { pan: 0.1, rate: pulls === 1 ? 1.12 : 0.92, level: 0.6 + pulls * 0.13 });
      if (pulls === THIRD) { hunt = 0; held = true; soundFX.prepareEggs(['wake', 'breach', 'gulp']); }
    }
    // ときどき、ひとりでに、ぴくりと引く。指したときも、少しだけ引く
    nibble -= seconds;
    if (quiet && (nibble < 0 || (isPointed('bob') && stir < 0.2))) { pull = Math.max(pull, 0.26); nibble = 6 + (pulls * 3.7 + now.clock * 1.3) % 5; ring(); }
    stir += ((isPointed('bob') ? 1 : 0) - stir) * (1 - Math.exp(-seconds * 8));
    pull *= Math.exp(-seconds * (pulls === 2 && quiet ? 1.6 : 3.4));
    const deep = held ? 1 : pull;
    dip += (deep - dip) * (1 - Math.exp(-seconds * (deep > dip ? 16 : 4.5)));
    bow += ((held ? (hunt < 0.8 ? 1 : 0) : pull * 0.8) - bow) * (1 - Math.exp(-seconds * 9));

    if (hunt >= 0) {
      hunt += seconds;
      keepDrawing();
      const t = hunt - HUSH;
      if (calm ? t > 0 : t > 0 && beast.hunt(t, seconds, camera, () => soundFX.playEgg('breach', { vary: 0 }))) {
        [hunt, dark, held, pulls] = [-1, DARK, false, 0];
        tell('gulp', 'in');
        soundFX.playEgg('gulp', { vary: 0 });
      } else if (t > 0 && t - seconds <= 0) soundFX.playEgg('wake', { vary: 0 });
    } else if (dark > 0) {
      dark -= seconds;
      keepDrawing();
      beast.settle(seconds);
      if (dark < DARK - 0.4) beast.hide();
      if (dark <= 0) { dark = 0; nibble = 7; tell('gulp', ''); }
    }
    if (pull > 0.02) keepDrawing();

    const wave = 0.012 * Math.sin(now.clock * 1.3) + 0.008 * Math.sin(now.clock * 2.1 + 1);
    bob.position.set(FLOATS[0] + 0.02 * Math.sin(now.clock * 0.7), wave - dip * 0.34, FLOATS[2]);
    bob.rotation.set(0.10 * Math.sin(now.clock * 1.1), 0, 0.14 + 0.08 * Math.sin(now.clock * 0.9) + dip * 0.5);
    // しなる向きは、糸の引く向き
    down.copy(bob.position).sub(TIP).normalize();
    bend.value.copy(down).applyQuaternion(way.clone().invert()).multiplyScalar(0.10 + 0.55 * bow);
    from.copy(TIP).addScaledVector(down, 0.10 + 0.55 * bow);
    to.copy(bob.position).y += 0.12;
    for (let i = 0; i <= SAG; i++) {
      const k = i / SAG;
      spot.lerpVectors(from, to, k).y -= (1 - bow) * 0.34 * 4 * k * (1 - k) * 0.6;
      spot.toArray(thread.attributes.position.array, i * 3);
    }
    thread.attributes.position.needsUpdate = true;
    pins.bob = [bob.position.x, 0.05, bob.position.z];
  });
}
