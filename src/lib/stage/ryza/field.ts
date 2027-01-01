import { compactGraphics } from '../../graphics';
import { Group, Mesh, PerspectiveCamera, Scene, type ShaderMaterial, Vector3 } from 'three';
import { clay } from '../clay';
import { weld } from '../forge';
import { clamp, dice, mix, ramp } from '../maths';
import { raw } from '../raw';
import { hop } from '../reel';
import { air, backdrop, bloom, cast, DAY, drawn, DUSK, HUES, lamp, paint, type Puff, puffs, relight } from './gouache';
import { brew, ground, rise, stream, strew, tufts } from './meadow';
import { THINGS } from './gear';
import { type Closet, rabbit } from './rabbit';
import { ball, basket, box, cottage, flowers, NAVY, pot, rod, staff, stool, trunk } from './things';

/** 縦長の画面で見るときの、画角と、見上げる高さ。釜とうさぎは下の 4 割に収め、上は、標志と文字のために、空だけにする */
const TALL = { fov: 36.7, y: 2.10 };
const EYE = new Vector3(0, 1.42, 7.4), LOOK = new Vector3(0, 1.862, 0), POT = new Vector3(1.62, 0, -0.5), S = 1.30, STOOL = 0.46;
/** 天までとどく積乱雲（場面の座標） */
const TOWER: Puff[] = [[-4, 4.2, -47, 3.6], [1.5, 3.6, -46, 4.4], [8, 3.4, -45, 5.0], [15, 3.8, -46, 4.6], [21, 3.0, -48, 3.6], [1.0, 8.0, -47, 3.8], [6.4, 9.0, -46, 4.9], [12.6, 8.4, -46.5, 4.5], [17.4, 7.6, -48, 3.4], [5.0, 13.0, -47, 3.7], [10.2, 13.6, -46.5, 4.1], [7.2, 16.8, -47.5, 3.1], [13.6, 12.6, -48, 2.9]];
const SMALL: Puff[] = [[-25, 3.2, -52, 2.4], [-21, 3.6, -52, 2.9], [-17, 3.0, -52, 2.3], [-13.4, 2.4, -52, 1.6]];

/** 果物のゼリーのようなうさぎ */
const jellyShape = (rest: () => Promise<void>) => clay([{ a: [0, 0.15, 0], r: 0.17, size: [1.12, 0.92, 1], color: '#7cc8f0' }, { a: [0.065, 0.28, -0.01], b: [0.100, 0.42, -0.02], r: 0.042, r2: 0.050, color: '#7cc8f0', twin: true, k: 0.06 }], 0.016, rest);
/** できてしまった、何か */
const odd = () => weld([ball([0, 0, 0], 0.105, '#8d62a8', [1.25, 0.9, 1]), ball([0.075, 0.055, 0.03], 0.062, '#c0596e', [1, 0.9, 1]), ball([-0.085, -0.030, 0.05], 0.055, '#6f9f5a'), ...[-1, 1].map(s => rod([s * 0.05, -0.07, 0], [s * 0.075, -0.155, 0.02], 0.016, '#5a3d2a')), ...[[0.030, 0.015, 0.104], [-0.040, 0.030, 0.100], [0.090, 0.080, 0.088]].flatMap(([x, y, z], i) => [ball([x, y, z], 0.024 - i * 0.004, HUES.cream, [1, 1, 0.6], 10), ball([x, y, z + 0.013], 0.010, NAVY, [1, 1, 0.5], 8)]), rod([0, 0.09, 0], [-0.03, 0.19, 0], 0.012, '#5f9f52'), ball([-0.060, 0.205, 0], 0.034, '#8fbf55', [1.4, 0.5, 1], 10), box([0.02, -0.055, 0.092], [0.05, 0.035, 0.01], '#f2c14b')]);

/** 夏の草の丘。昼（表紙）は、釜をかき混ぜていて、夕方（お礼）は、片づけて、草の上に寝ころんでいる */
export async function field(kit: Closet, rest: () => Promise<void>) {
  const sky = air(DAY, [12, 66]), scene = new Scene(), camera = new PerspectiveCamera(28, 1.778, 0.2, 150), day = new Group(), eve = new Group(), on = { value: 0 };
  camera.position.copy(EYE); camera.lookAt(LOOK); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const upright = new PerspectiveCamera(TALL.fov, 1, 0.2, 150); upright.position.set(POT.x, EYE.y, EYE.z); upright.lookAt(POT.x, TALL.y, POT.z); upright.updateMatrixWorld();
  /** 画面の割合（左下が 0）と、奥行きから、場面の場所を決める */
  const seen = (x: number, y: number, far: number, by: PerspectiveCamera) => { const v = new Vector3(x * 2 - 1, y * 2 - 1, 0.5).unproject(by).sub(by.position).normalize(); return v.multiplyScalar(far).add(by.position); }, /** 画面の上の点の列（横・縦・奥行き・太さ）を、なめらかにつなぐ */
    flow = (list: [number, number, number, number][], by = camera) => (t: number): [Vector3, number] => { const f = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(f)), k = f - i, at = (n: number) => list[clamp(n, 0, list.length - 1)], [x, y, far, w] = [0, 1, 2, 3].map(n => { const [a0, b0, c0, d0] = [at(i - 1)[n], at(i)[n], at(i + 1)[n], at(i + 2)[n]]; return 0.5 * (2 * b0 + (c0 - a0) * k + (2 * a0 - 5 * b0 + 4 * c0 - d0) * k * k + (3 * b0 - a0 - 3 * c0 + d0) * k * k * k); }); return [seen(x, y, far, by), Math.max(0.008, w) * far * 2 * Math.tan(by.fov * Math.PI / 360)]; };
  const tower = puffs(sky, bloom(TOWER, 9, 3), { grain: 0.20, rag: 0.44, veil: 0.80, haze: 0.12 }); scene.add(backdrop(sky), ground(sky), tower, puffs(sky, bloom(SMALL, 7, 8), { grain: 0.30, rag: 0.36, veil: 1, detail: 2, haze: 0.4 })); await rest();
  // 木と茂み。右の大きな木は、画面の外まで枝を伸ばしている
  const near: Puff[] = [[5.9, 4.6, -5.4, 1.35], [7.3, 5.2, -5.8, 1.6], [6.7, 6.1, -5.6, 1.4], [5.1, 5.6, -5.2, 0.95], [8.4, 4.2, -5.6, 1.3]], woods: Puff[] = [[-9.5, -13, 1.5], [-7.4, -14, 1.2], [-11.8, -12, 1.8], [-4.2, -24, 1.7], [-1.8, -26, 1.5], [4.6, -22, 1.5], [6.6, -21, 1.9], [9.4, -17, 1.8], [12.2, -16, 2.2], [-15, -26, 2.4], [15, -27, 2.4], [2.9, -30, 1.4]].map(([x, z, r]) => [x, rise(x, z) + r * 0.72, z, r]);
  const wood = trunk(4.6, 3), tree = drawn(wood, sky, { grain: 3, rag: 0.4 }); tree.position.set(6.6, 0, -5.6); scene.add(tree, puffs(sky, bloom(near, 11, 5), { pal: sky.leaf, grain: 1.5, rag: 0.5, swell: 0.12 }), puffs(sky, bloom(woods, 7, 6), { pal: sky.leaf, grain: 0.9, rag: 0.5, detail: 2 }));
  const home = cottage(), house = drawn(home.walls, sky, { grain: 3.4, rag: 0.24, thick: 0.0010 }), [hx, hz] = [0.6, -19]; house.add(new Mesh(home.lights, lamp(sky, on))); house.position.set(hx, rise(hx, hz) - 0.12, hz); house.scale.setScalar(1.35); house.rotation.y = -0.20; scene.add(house); await rest();
  const lite = typeof document === 'undefined' || compactGraphics();
  const clear = (x: number, z: number) => Math.hypot(x - POT.x, (z - POT.z) * 0.8) > 1.0, blades = strew(lite ? 156 : 330, 4, [-9, 9], [-9, 4.9], clear).map((at, i) => ({ at, size: 0.24 + 0.24 * dice(i, 7) + ramp(2.6, 4.6, at[2]) * 0.12, tone: dice(i, 8) * 0.9 })); scene.add(tufts(sky, blades));
  scene.add(drawn(flowers(strew(lite ? 29 : 46, 12, [-6, 6.4], [-3, 4.3], clear), 5), sky, { grain: 12, rag: 0.1, thick: 0.0008 })); await rest();

  // ---- 昼：釜と、うさぎ
  const kettle = drawn(pot(), sky, { grain: 4.4, rag: 0.30 }), soup = brew(sky), stick = drawn(staff(), sky, { grain: 8, rag: 0.2, thick: 0.0011 }), cook = rabbit(kit, sky), seat = drawn(stool(STOOL), sky), bag = drawn(basket(), sky, { grain: 9, rag: 0.16, thick: 0.0011 });
  kettle.position.copy(POT); soup.position.set(POT.x, 0.745, POT.z); seat.position.set(POT.x + 0.02, 0, -1.44); cook.all.position.set(POT.x + 0.02, STOOL, -1.42); cook.all.scale.setScalar(S); bag.position.set(0.52, 0, 0.18); bag.scale.setScalar(1.35); bag.rotation.y = 0.5;
  const paintA = stream(sky, flow([[0.712, 0.256, 7.7, 0.02], [0.622, 0.315, 7.5, 0.072], [0.583, 0.450, 8.4, 0.105], [0.632, 0.600, 10.5, 0.130], [0.752, 0.668, 15, 0.150], [0.852, 0.735, 22, 0.165], [0.842, 0.842, 31, 0.18], [0.735, 0.880, 39, 0.19], [0.640, 0.800, 43, 0.17]]), EYE, 1), paintB = stream(sky, flow([[0.752, 0.258, 7.7, 0.012], [0.806, 0.330, 7.9, 0.034], [0.822, 0.452, 9.4, 0.050], [0.762, 0.596, 12.5, 0.062], [0.655, 0.690, 19, 0.074], [0.598, 0.775, 28, 0.085], [0.655, 0.870, 38, 0.090], [0.755, 0.800, 43, 0.080]]), EYE, 4),
    // 縦長の画面の流れ：右の端に沿ってのぼり、もう 1 本は、うさぎの頭の上をまわって合わさる。横の位置は、画面の高さを 1 とした割合
    paintC = stream(sky, flow([[0.545, 0.262, 7.8, 0.010], [0.625, 0.300, 7.7, 0.030], [0.674, 0.400, 8.4, 0.046], [0.646, 0.520, 10.5, 0.054], [0.678, 0.640, 15, 0.060], [0.750, 0.740, 22, 0.070], [0.800, 0.850, 31, 0.078], [0.740, 0.930, 40, 0.080]], upright), upright.position, 1),
    paintD = stream(sky, flow([[0.470, 0.262, 7.8, 0.008], [0.385, 0.300, 7.8, 0.022], [0.345, 0.382, 8.6, 0.032], [0.392, 0.462, 10, 0.034], [0.505, 0.498, 12, 0.034], [0.612, 0.540, 14, 0.036], [0.700, 0.610, 18, 0.044], [0.770, 0.710, 26, 0.050]], upright), upright.position, 4);
  const thing = drawn(odd(), sky, { grain: 9, rag: 0.2, thick: 0.0011 }), purple = { value: ['#5a3f7e', '#8260a8', '#b394cf', '#e6d5ee'].map(raw) }, smoke = puffs(sky, [[0, 0, 0, 0.30], [-0.17, -0.06, 0.05, 0.21], [0.17, -0.06, 0.05, 0.21], [0, -0.22, 0.02, 0.20], [-0.13, 0.33, 0, 0.115], [-0.17, 0.48, 0, 0.115], [-0.20, 0.62, 0, 0.095], [0.13, 0.33, 0, 0.115], [0.19, 0.47, 0, 0.115], [0.27, 0.58, 0, 0.090], [0, 0.15, 0.10, 0.17], [-0.10, -0.42, 0, 0.12], [0.11, -0.44, 0.02, 0.10]], { pal: purple, grain: 2.4, rag: 0.4, swell: 0.7 });
  for (const one of [kettle, seat, bag, cook.all]) cast(one); day.add(kettle, soup, seat, bag, cook.all, stick, paintA, paintB, paintC, paintD, thing, smoke); scene.add(day);

  // ---- 夕方：寝ころんだうさぎと、ゼリーのうさぎ
  const lazy = rabbit(kit, sky), hat = THINGS[0](sky), pear = await jellyShape(rest), gel = { grain: 5, rag: 0.10 }, jellies = [0, 1, 2].map(i => { const one = drawn(pear, sky, gel), face = new Mesh(weld([...[-1, 1].map(s => ball([s * 0.066, 0.160, 0.160], 0.016, NAVY, [1, 1.25, 0.5], 10)), ball([-0.078, 0.248, 0.098], 0.030, '#ffffff', [1.2, 0.7, 0.5], 10), ball([-0.115, 0.205, 0.112], 0.011, '#ffffff', [1, 1, 0.5], 8)]), paint(sky, { rag: 0.02 })); one.add(face); one.name = `${i}`; eve.add(one); return one; });
  lazy.all.position.set(1.62, -0.05, -1.0); lazy.all.scale.setScalar(S * 1.22); lazy.all.rotation.y = Math.PI - 0.42; hat.all.position.set(2.95, 0.02, -0.55); hat.all.scale.setScalar(1.25); hat.all.rotation.set(0.10, 0.4, 0.05); eve.add(lazy.all, hat.all); cast(lazy.all, 0.01); jellies.forEach(one => cast(one, 0.005)); scene.add(eve);
  const [top, foot, a, b, v] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()], up = new Vector3(0, 1, 0), sour = [raw('#0f7f94'), raw('#8fe9e2'), raw('#5b2f7c'), raw('#cf9be0')], smog = (smoke.material as ShaderMaterial).uniforms, middle = (smog.center.value as Vector3).clone(), low = (smog.span.value as { x: number; y: number }), [y0, y1] = [low.x, low.y]; let [angle, stir] = [0, 1], evening = false;
  return {
    scene, camera, sky, pot: new Vector3(POT.x, 0.62, POT.z + 0.4), jelly: jellies[0],
    /** eveningNow：お礼の章か。pointer：マウス（-1〜1）。fail：失敗の道のり（秒。-1 は、していない）。pop：ゼリーが分かれる道のり（秒）。touch：指されている強さ。tall：縦長の画面 */
    tick(time: number, dt: number, eveningNow: boolean, pointer: { x: number; y: number }, fail: number, pop: number, touch: number, tall = false) {
      if (evening !== eveningNow) { evening = eveningNow; relight(sky, evening ? DUSK : DAY); on.value = +evening; } day.visible = !evening; eve.visible = evening; tower.position.set(evening ? 5.5 : 0, evening && tall ? -8 : 0, 0); paintA.visible = paintB.visible = !tall; paintC.visible = paintD.visible = tall; sky.time.value = time;
      const x = tall ? evening ? 1.25 : POT.x : 0; camera.fov = tall ? TALL.fov : 28; camera.position.set(x + pointer.x * 0.12, EYE.y - pointer.y * 0.04, EYE.z); camera.lookAt(x + pointer.x * 0.03, tall ? TALL.y - (evening ? 0.12 : 0) : LOOK.y, tall ? POT.z : 0); camera.updateProjectionMatrix();
      if (evening) {
        // うしろ姿で、夕焼けを見ている。ゼリーがふえると、横目で見る
        const peek = pop < 0 ? touch * 0.5 : ramp(0.7, 1.3, pop) * (1 - ramp(5.0, 6.2, pop)); lazy.pose({ nod: -0.10 + 0.03 * Math.sin(time * 0.7), turn: mix(0.10 * Math.sin(time * 0.23), 1.45, peek), tilt: 0.05 * Math.sin(time * 0.31) - 0.06 * peek, hands: [a.set(-0.21, 0.16, 0.10), b.set(0.21, 0.16, 0.10)], perk: 0.45 * peek }, time, dt);
        // 1 匹が、ふるえて 3 匹に分かれ、しばらくして、また 1 匹に戻る
        const split = pop < 0 ? 0 : ramp(0.55, 1.15, pop) * (1 - ramp(5.6, 6.3, pop)); jellies.forEach((one, i) => { const s = i - 1, home_ = i === 0, gap = home_ ? 0 : (i === 1 ? -0.62 : 0.60) * split, jump = pop < 0 ? 0 : hop(pop, 0.55, 1.15) * 0.45 + hop(pop, 1.7 + i * 0.28, 2.15 + i * 0.28) * 0.26 + hop(pop, 3.0 + i * 0.22, 3.4 + i * 0.22) * 0.22 + hop(pop, 5.6, 6.3) * 0.4, shake = pop < 0 ? 0.05 * touch : 0.16 * Math.exp(-3.4 * Math.abs(pop - 0.4)) + 0.13 * Math.exp(-5 * Math.max(0, pop - 1.15)) * +(pop > 1.15) + 0.14 * Math.exp(-5 * Math.max(0, pop - 6.3)) * +(pop > 6.3), k = 1 + 0.045 * Math.sin(time * 2.1 + s) + shake * Math.sin(time * 26 + i); one.visible = home_ || split > 0.02; one.position.set(0.55 + gap, jump, -0.62 + (home_ ? 0 : 0.22 * split)); one.scale.set(1.45 / Math.sqrt(k), 1.45 * k, 1.45 / Math.sqrt(k)).multiplyScalar(home_ ? mix(1, 0.84, split) : 0.72 * ramp(0, 0.6, split)); one.rotation.y = mix(2.55, 0.25, peek) + 0.4 * gap; });
        return;
      }
      // 杖の先は、釜の中で円を描く。マウスが動くと、そのぶん早く回る
      const bad = fail < 0 ? 0 : ramp(0, 0.7, fail) * (1 - ramp(6.0, 7.0, fail)), hold = fail < 0 ? 0 : ramp(2.2, 2.8, fail) * (1 - ramp(5.7, 6.2, fail)); stir += ((1 - ramp(0.8, 1.2, fail) * (1 - ramp(6.2, 7.0, fail)) + Math.abs(pointer.x) * 0.5) - stir) * Math.min(1, dt * 3); angle += dt * 1.55 * stir;
      foot.set(POT.x + Math.cos(angle) * 0.25, 0.50, POT.z + Math.sin(angle) * 0.20); top.set(POT.x + 0.66 + 0.05 * Math.cos(angle), 2.02, POT.z - 0.66 + 0.05 * Math.sin(angle)); v.copy(top).sub(foot).normalize(); stick.position.copy(foot); stick.quaternion.setFromUnitVectors(up, v);
      const grab = (k: number, out: Vector3) => cook.all.worldToLocal(out.copy(foot).addScaledVector(v, k)); cook.all.updateWorldMatrix(true, false); grab(0.66, a); grab(0.94, b); if (hold > 0) { v.set(0, 1.04 + 0.02 * Math.sin(time * 3), 0.26); a.lerp(top.set(-0.13, 0.98, 0.25), hold); b.lerp(top.set(0.13, 0.98, 0.25), hold); }
      const wag = fail < 0 ? 0 : ramp(6.1, 6.3, fail) * (1 - ramp(6.8, 7.2, fail)); cook.soot.value = fail < 0 ? 0 : ramp(0.95, 1.25, fail) * (1 - ramp(6.2, 6.9, fail)); cook.all.rotation.y = -0.12 + 0.34 * wag * Math.sin(time * 34);
      cook.pose({ turn: mix(clamp(pointer.x * 0.5 - 0.10, -0.5, 0.4), 0, bad), nod: mix(0.16 + 0.05 * Math.sin(angle), -0.12 * (1 - hold * 0.6), bad), tilt: 0.05 * Math.sin(angle * 0.5), hands: [a, b], perk: bad * 0.8, shut: fail > 0.9 && fail < 1.9 ? 1 : 0 }, time, dt);
      thing.visible = hold > 0.02; if (thing.visible) { thing.position.set(POT.x + 0.02, STOOL + 1.18 * S + 0.02 * Math.sin(time * 3), -1.42 + 0.28 * S); thing.scale.setScalar(1.5 * hold); thing.rotation.set(0, 0.3 * Math.sin(time * 1.4), 0.12 * Math.sin(time * 5)); }
      const puff = fail < 0 ? 0 : ramp(0.85, 1.35, fail) * (1 - ramp(2.6, 4.2, fail)); smoke.visible = puff > 0.01; if (smoke.visible) { const k = puff * (1.35 + 0.35 * ramp(1.2, 4, fail)), y = 1.45 + 0.75 * ramp(0.9, 4.2, fail); smoke.position.set(POT.x - 0.02, y, POT.z + 0.32); smoke.scale.setScalar(k); (smog.center.value as Vector3).copy(middle).multiplyScalar(k).add(smoke.position); low.x = y + y0 * k; low.y = y + y1 * k; }
      soup.tone.spin.value = -angle * 1.2; soup.tone.wake.value = touch * 0.35 + bad * 0.3; soup.tone.deep.value.copy(sour[0]).lerp(sour[2], bad); soup.tone.pale.value.copy(sour[1]).lerp(sour[3], bad); for (const one of [paintA, paintB, paintC, paintD]) one.material.uniforms.sour.value = bad;
    },
  };
}
export type Field = Awaited<ReturnType<typeof field>>;
