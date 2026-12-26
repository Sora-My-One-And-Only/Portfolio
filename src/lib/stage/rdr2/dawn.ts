import { type BufferGeometry, Group, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector3 } from 'three';
import { clamp, mix, ramp } from '../maths';
import type { View } from '../views';
import type { Sitter } from './camp';
import { type Horse, WALK } from './horse';
import { crest, type Cutout, cutout, dead, fir, grass, ground } from './land';
import { cut, flat, INK, light, RED } from './print';
import type { Mount } from './ridge';

/** 尾根を渡る鹿の大きさ（馬を 1 とする。遠くの尾根にいるので、大きくする） */
const BIG = 2.5;
export type Herd = (coat: ShaderMaterial, hair: ShaderMaterial, gear: ShaderMaterial, saddled?: boolean) => Horse;
/** 鹿の角。遠くからは、枯れ枝にしか見えない */
function antler(ink: Cutout, s: number) { const main: [number, number][] = [[0, 0], [-0.10, 0.20], [-0.16, 0.46], [-0.06, 0.76], [0.14, 0.98]]; main.slice(1).forEach((b, i) => ink.bar([main[i][0] * s, main[i][1]], [b[0] * s, b[1]], 0.062 - i * 0.010, 0.052 - i * 0.010)); for (const [i, x, y] of [[1, 0.20, 0.34], [2, 0.10, 0.70], [3, -0.24, 1.02], [3, 0.20, 0.74]]) ink.bar([main[i][0] * s, main[i][1]], [(main[i][0] + x) * s, y], 0.040, 0.010); }

/** お礼：崖の上で、日の出を見ている。馬は、となりで草を食べている */
export function dawn(sit: Sitter, mount: Mount, herd: Herd) {
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1.6, 0.1, 500), black = flat(INK), put = (shape: BufferGeometry, tone: string, x: number, y: number, z: number) => { const one = new Mesh(shape, flat(tone)); one.position.set(x, y, z); one.frustumCulled = false; scene.add(one); return one; };
  const range = (long: number, seed: number, parts: [number, number][], sharp: number, step: number) => { const ink = cutout(), line = crest(long, seed, parts, sharp); ground(ink, line, long, step, 60); return { ink, line }; };
  const far = range(300, 21, [[2, 9], [5, 5], [11, 2.2], [23, 0.8]], 0.95, 1.4), mid = range(200, 8, [[2, 4], [5, 2.4], [9, 1.0]], 0.6, 1.2), near = range(120, 15, [[1, 1.4], [3, 0.9], [8, 0.3]], 0.3, 0.8);
  for (let i = 0; i < 60; i++) { const x = (i * 1.93 + 1.3 * Math.sin(i * 3.7) + 120) % 120; if (x > 44 && x < 78) continue; fir(near.ink, x, near.line(x) - 0.2, 1.8 + 2.2 * Math.abs(Math.sin(i * 1.7)), i + 130); }
  put(far.ink.done(), '#a8241a', -172, -4, -190); put(mid.ink.done(), '#5d0d12', -100, -7.6, -110); put(near.ink.done(), '#26080a', -60, -4.6, -46);
  const top = (x: number) => 0.05 * Math.sin(x * 1.3) + 0.03 * Math.sin(x * 3.1) - 0.16 * Math.max(0, x - 1.6) ** 1.4, edge = cutout(); ground(edge, x => top(x - 14), 34, 0.3, 14); grass(edge, x => top(x - 14), 34, 620, 0.34, 23); dead(edge, 21.6, top(7.6), 3.4, 29); const ledge = new Mesh(edge.done(), black); ledge.position.set(-14, 0, 0.4); ledge.frustumCulled = false; scene.add(ledge);
  const lamp = light([0.12, 0.20, -1], { cut: [0.30, 0.52], lit: '#ffc64a' }), hero = sit({ coat: RED, fur: '#f3efe6', hero: true }, lamp); hero.sit(); hero.root.position.set(-0.30, 0.17, 0.45); hero.root.rotation.y = Math.PI - 0.30; scene.add(hero.root);
  const { horse } = mount('#f3efe6', { coat: RED, fur: '#f3efe6' }, lamp, false); horse.root.position.set(1.55, -0.12, 0.2); horse.root.rotation.y = 1.95; scene.add(horse.root);
  // 尾根の上の枝。じつは、鹿の角
  const gone = flat(INK); gone.visible = false; const deer = herd(cut(lamp, { tone: INK }), gone, gone, false), horns = new Group(); for (const s of [-1, 1]) { const ink = cutout(); antler(ink, 1); const one = new Mesh(ink.done(), black); one.position.set(0.10 * s, 0.70, 0.42); one.rotation.set(0.12, -Math.PI / 2 + 0.22 * s, 0.16 * s); horns.add(one); } deer.crest.add(horns); deer.dock.visible = false; deer.root.scale.set(0.82 * BIG, 1.02 * BIG, 0.86 * BIG); scene.add(deer.root);
  const branch = new Vector3(), voice = new Vector3(-0.30, 2.02, 0.45), face = new Vector3(-0.30, 1.30, 0.45), path = (x: number) => mid.line(x + 100) - 7.6; let heave = 0;
  return {
    scene, camera, branch, voice, face,
    /** rise：日の昇り具合。walk：鹿の彩蛋の時計（始まっていなければ -1）。look：指されている強さ */
    draw(view: View, { time, walk, look }: { time: number; walk: number; look: number }) {
      const aspect = view.w / view.h, tall = aspect < 1.15, slim = clamp((0.82 - aspect) / 0.30); camera.fov = tall ? mix(34, 45, slim) : 26; camera.position.set((tall ? mix(0.35, 1.02, slim) : -0.30) + 0.04 * Math.sin(time * 0.2), 1.35, 11.5); camera.rotation.set(tall ? mix(0.060, 0.150, slim) : 0.034, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const breathe = Math.sin(time * 1.2), hush = walk < 0 ? 0 : ramp(0.1, 0.5, walk) * (1 - ramp(3.0, 3.6, walk)); hero.chest.rotation.x = 0.10 + 0.02 * breathe; hero.head.rotation.set(-0.10 + 0.02 * breathe, mix(0.10 * Math.sin(time * 0.3), 0.75, hush), 0); hero.pose(hero.arms[0], -0.35, 0.30, 0.10); hero.pose(hero.arms[1], mix(-0.35, 1.75, hush), mix(0.30, -0.10, hush), mix(0.10, 1.85, hush)); hero.flag.rotation.x = 0.35 + 0.18 * Math.sin(time * 2.3); hero.flag.rotation.y = 0.9 + 0.2 * Math.sin(time * 1.7); hero.legs.forEach((one, i) => hero.pose(one, 1.42, 0.12, -1.20 + 0.20 * Math.sin(time * 0.9 + i * 1.9)));
      horse.go(WALK, 0.06, 0); horse.crest.rotation.x = 1.12 + 0.09 * Math.sin(time * 1.9) * Math.max(0, Math.sin(time * 0.4)); horse.dock.rotation.z = 0.35 * Math.sin(time * 1.4) * Math.max(0, Math.sin(time * 0.33 + 1));
      // 鹿：角だけを見せて、尾根の向こうに立っている。押すと、顔を上げ、日の前を横切っていく
      heave += (look - heave) * 0.12; const from = tall ? -15 : -29, rest = -7.5, to = tall ? 24 : 30, go = walk < 0 ? 0 : walk < 5.4 ? ramp(1.0, 5.4, walk) * (rest - from) : rest - from + clamp((walk - 7.4) / 4.4) * (to - rest), stand = walk < 0 ? 0 : ramp(0, 1.0, walk) * (1 - ramp(11.0, 11.8, walk)), x = from + go, moving = (walk > 1.0 && walk < 5.4) || walk > 7.4, stare = walk < 0 ? 0 : ramp(5.3, 5.8, walk) * (1 - ramp(7.0, 7.5, walk));
      deer.root.position.set(x, path(x) - mix(2.02, 0.10, stand) * BIG, -109); deer.root.rotation.y = Math.PI / 2 - 0.12; deer.go(WALK, moving ? go / (WALK.stride * BIG * 0.9) : 0.1, moving ? 1 : 0); deer.crest.rotation.x = (stand > 0.5 ? -0.34 : -0.40) + 0.05 * Math.sin(time * 0.8) + 0.10 * heave * Math.sin(time * 6); deer.crest.rotation.y = -0.95 * stare + 0.2 * heave; branch.set(from, path(from) + 0.25 * BIG, -109);
    },
  };
}
