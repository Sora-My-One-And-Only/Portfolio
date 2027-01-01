import { Group, MathUtils, Mesh, type InstancedMesh, type Vector3Tuple } from 'three';
import folkA from '../../../assets/models/rescue/folk_a.pack?url';
import folkB from '../../../assets/models/rescue/folk_b.pack?url';
import cord from '../../../assets/models/rescue/rope.pack?url';
import { soundFX } from '../../sound';
import { built } from '../clad';
import { isPointed, keepDrawing, poked } from '../egg';
import { seeded } from '../leaves';
import { isMesh, solid } from '../load';
import type { Stage } from '../room';
import { crowd, folk, type Stander } from './folk';

/** 鐘の綱の、下の端。長椅子の手前に垂れている */
const ROPE: Vector3Tuple = [-1.55, 0.95, -5.5];
/** 鐘の鳴る時刻、いっせいに振り向く時刻、暗くなって消える時刻、終わり（秒） */
const TOLLS = [0.38, 2.7, 5.0], TURNS = 7.5, GONE = 9.7, OVER = 12;
/** 鐘が鳴るたびに、いる人数（割合） */
const SHARE = [0.2, 0.5, 1];

/** 天井から下がった綱。引くと下がり、放すと揺れる */
async function bellRope() {
  const swing = { value: 0 }, drop = { value: 0 };
  const rope = new Group();
  (await built(cord)).traverse(one => {
    if (!isMesh(one)) return;
    const skin = one.material, [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()], part = new Mesh(solid(one), skin);
    // 明かりの届かない所に垂れているので、自分の色で、ほんの少しだけ浮かせる
    skin.emissive.copy(skin.color).multiplyScalar(0.13);
    skin.emissiveMap = skin.map;
    part.frustumCulled = false;
    rope.add(part);
    skin.onBeforeCompile = (shader, renderer) => {
      before.call(skin, shader, renderer);
      Object.assign(shader.uniforms, { swing, drop });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float swing, drop;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  float low = 1.0 - transformed.y / 8.2;\n  transformed += vec3(swing * low * low, -drop, swing * 0.45 * low * low);');
      // 紅白は、点の色で塗り分けてある。浮かせる光にも掛けないと、赤が白っぽくなる
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;');
    };
    skin.customProgramCacheKey = () => `${key} rope`;
  });
  rope.position.set(...ROPE);
  return { rope, swing, drop };
}

/** 長椅子の列に、祭壇を向いて立つ。真ん中の通路は空ける。前の列ほど、あとから埋まる（はじめは、遠くに数人だけ） */
function standers(light: boolean) {
  const random = seeded(47), list: (Stander & { row: number })[] = [];
  for (let row = 0; row < 7; row++) for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
    // 奥の列は、手前の人に隠れるので、まばらにする
    if (random() < (row < 2 ? 0.18 : row < 4 ? 0.42 : 0.72)) continue;
    list.push({ row, x: side * (1.42 + k * 0.70 + random() * 0.14), z: -(8.58 + row * 1.12 + random() * 0.10), turn: Math.PI + (random() - 0.5) * 0.22, size: 0.90 + random() * 0.12 });
  }
  list.sort((a, b) => (b.row + random() * 3.5) - (a.row + random() * 3.5));
  return light ? list.filter((_, i) => i % 3 === 0) : list;
}

/** 鐘の綱と、鐘に呼ばれて来るもの。引くと、鐘が 3 度鳴り、そのたびに明かりが沈んで、頭巾の兎が長椅子に増える。静まると、いっせいに振り向いて、消える。dusk は、教会の明かりに掛ける数 */
export async function congregation({ scene, each, light }: Stage, pins: Record<string, Vector3Tuple>, dusk: { value: number }) {
  const gaze = { value: 0 }, random = seeded(5);
  const [{ rope, swing, drop }, ...kinds] = await Promise.all([bellRope(), ...[folkA, folkB].map(url => folk(url, 'seat * gaze', { gaze }))]);
  const all = standers(light);
  // 立っている向きから見た、カメラの方向。体は祭壇を向いたまま、首だけが、ほとんど真うしろまで回る
  const look = (one: Stander) => MathUtils.euclideanModulo(Math.atan2(0.6 - one.x, -one.z) - one.turn + Math.PI + (random() - 0.5) * 0.05, Math.PI * 2) - Math.PI;
  const groups = kinds.map((parts, k) => ({ share: all.filter((_, i) => i % kinds.length === k).length, many: crowd(parts, all.filter((_, i) => i % kinds.length === k), look) }));
  const everyone: InstancedMesh[] = groups.flatMap(one => one.many);
  const eyes = kinds.flat().map(part => part.skin).filter(skin => skin.name === 'red');
  const seat = (share: number) => { for (const { many, share: whole } of groups) for (const one of many) one.count = Math.round(whole * share); };
  scene.add(rope, ...everyone);
  pins.rope = [ROPE[0], ROPE[1] + 1.05, ROPE[2]];
  const hit = poked('rope', 'bell', 'crowd');
  let [at, tolled, away, speed, last] = [-1, 0, 0, 0, 0];
  let first = true;
  const close = () => { at = -1; dusk.value = 1; gaze.value = 0; seat(0); };

  each((now, seconds) => {
    // 組み立ての下見では全員を描き、本番のはじめに、いったん消す
    if (first) { first = false; seat(0); }
    // ほかの章へ行って戻ったら、はじめから
    if (now.clock - last > 0.5 && at >= 0) close();
    last = now.clock;
    if (hit()) {
      speed += 0.9;
      if (at < 0) [at, tolled] = [0, 0];
    }
    // 綱：指すと少し揺れる。引くと下がり、ゆっくり戻る
    if (isPointed('rope') && Math.abs(speed) < 0.12 && Math.abs(away) < 0.03) speed += 0.22;
    speed += (-away * 5.2 - speed * 0.55) * seconds;
    away += speed * seconds;
    swing.value = away * 0.62;
    let pull = 0;
    if (at >= 0) {
      at += seconds;
      keepDrawing();
      for (const [i, time] of TOLLS.entries()) {
        const t = at - time + 0.38;
        // 鐘の重さで、綱は、ゆっくり下がり、ゆっくり上がる
        if (t > 0 && t < 2.1) pull = Math.max(pull, 0.34 * MathUtils.smoothstep(t, 0, 0.42) * (1 - MathUtils.smoothstep(t, 0.6, 2.0)));
        if (at > time && tolled === i) { tolled++; soundFX.playEgg('bell', { pan: -0.25, vary: 0, level: 0.9 }); }
      }
      // 明かりは、鐘のたびに沈む。人が増えるのは、いちばん暗い所
      const sunk = TOLLS.map(time => MathUtils.smoothstep(at, time + 0.05, time + 0.50) * (1 - MathUtils.smoothstep(at, time + 0.62, time + 1.55)));
      const gone = MathUtils.smoothstep(at, GONE - 0.45, GONE) * (1 - MathUtils.smoothstep(at, GONE + 0.45, OVER));
      dusk.value = (1 - 0.80 * Math.max(...sunk)) * (1 - 0.97 * gone) * (1 - 0.35 * MathUtils.smoothstep(at, TOLLS[2] + 0.6, TURNS) * (1 - MathUtils.smoothstep(at, GONE, OVER)));
      const came = TOLLS.filter(time => at > time + 0.56).length;
      seat(at > GONE ? 0 : came ? SHARE[came - 1] : 0);
      if (gaze.value === 0 && at > TURNS) soundFX.playEgg('crowd', { vary: 0 });
      gaze.value = at > GONE ? 0 : MathUtils.smoothstep(at, TURNS, TURNS + 0.34);
      for (const skin of eyes) skin.emissiveIntensity = 0.6 + 5.4 * gaze.value;
      if (at > OVER) close();
    }
    drop.value = pull;
    pins.rope[1] = ROPE[1] + 1.05 - pull;
  });
}
