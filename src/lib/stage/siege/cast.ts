import { BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, type Scene, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, lathe, solid } from '../parts';
import { hop } from '../reel';
import { KIND } from '../weave';
import type { Smoke } from './dust';
import { drone, hammerShape, note, plushShape, tools, watcher } from './kit';
import { type Den, plain } from './look';
import { FRONT, MANY, SASH, SLAB, WALLS } from './plan';
import { SKIN, SUIT } from './outfit';
import type { Play } from './play';
import { between, type Makings, type Stance, standing, trooper } from './trooper';

const { PI } = Math, OUT = FRONT - 0.17;
/** 決まった姿勢 */
const READY: Stance = { ...standing(), hip: [0.015, 0.395, 0], roll: 0.05, hands: [[-0.385, 0.64, -0.12], [0.25, 0.40, -0.04]], feet: [[-0.13, 0.045, -0.03], [0.125, 0.045, 0.02]] }, PEEK: Stance = { ...standing(), hip: [0, 0.415, 0], hands: [[-0.25, 0.80, -0.20], [0.25, 0.80, -0.20]], toes: [0.25, 0.25] };
const HUNG: Stance = { ...standing(), hip: [0, 0.395, 0], hands: [[0.07, 0.56, -0.235], [-0.07, 0.60, -0.215]], feet: [[-0.035, 0.045, 0.02], [0.045, 0.055, 0]], down: -1 }, SITS: Stance = { ...standing(), hip: [0, 0.135, 0.03], lean: -0.10, hands: [[-0.20, 0.20, -0.17], [0.20, 0.20, -0.17]], feet: [[-0.125, 0.045, -0.315], [0.115, 0.045, -0.345]], toes: [0.35, 0.35] };
const strut = (ph: number): Stance => { const foot = (a: number, s: number): Vector3Tuple => [s * 0.085, 0.045 + 0.075 * Math.max(0, Math.cos(a)), -0.17 * Math.sin(a)]; return { ...standing(), hip: [0, 0.385 + 0.014 * Math.cos(ph * 2), 0], lean: 0.14, twist: 0.10 * Math.sin(ph), hands: [[-0.20, 0.40, 0.13 * Math.sin(ph) - 0.04], [0.20, 0.40, -0.13 * Math.sin(ph) - 0.04]], feet: [foot(ph, -1), foot(ph + PI, 1)], toes: [0.3 * Math.sin(ph), -0.3 * Math.sin(ph)], perk: 0.86 }; };

/** 登場するもの：うさぎの隊員と、大きな槌、偵察の車、壁の見張りカメラ、壁の中のぬいぐるみ。章ごとの居場所と、彩蛋の芝居 */
export function cast(scene: Scene, parts: Makings, own: Den, last: Den, table: Vector3Tuple) {
  const hero = trooper(own, parts), kit = tools(own, parts.wear), hammer = solid(hammerShape(), kit), car = drone(own, parts.wear), guard = watcher(last, parts.wear), slip = note(), rope = solid(bit(new CylinderGeometry(0.013, 0.013, 1, 8).translate(0, 0.5, 0), '#c8752c', {}, 0.15, KIND.canvas), kit), pose = standing(), v = new Vector3(), u = new Vector3();
  // 壁の、ふさいだ跡：合板に、黄色いテープをばってんに貼ってある。はがれると、うしろに、布のうさぎがいる
  const nook = new Group(), lid = new Group(), doll = solid(plushShape(), kit), arm = solid(fuse([bit(new CapsuleGeometry(0.052, 0.60, 6, 20).rotateX(PI / 2), SUIT, { at: [0, 0, -0.36] }, 0.12, KIND.canvas), bit(lathe([[0.050, -0.030], [0.060, -0.026], [0.060, 0.026], [0.050, 0.030]], 26).rotateX(PI / 2), '#161e26', { at: [0, 0, -0.075] }, 0.36, KIND.leather), bit(new SphereGeometry(0.066, 16, 12), SKIN, { size: [1.05, 0.9, 1.1] }, 0.36, KIND.leather), ...[-1, 0, 1].map(i => bit(new CapsuleGeometry(0.020, 0.05, 5, 9).rotateX(PI / 2), SKIN, { at: [i * 0.036, 0.030, 0.062], turn: [0.5, 0, 0] }, 0.36, KIND.leather)), bit(new CapsuleGeometry(0.020, 0.045, 5, 9).rotateX(PI / 2), SKIN, { at: [0.02, -0.050, 0.050], turn: [-0.5, 0, 0] }, 0.36, KIND.leather)]), kit);
  lid.add(solid(fuse([bit(new BoxGeometry(0.54, 0.42, 0.018), '#34495a', { at: [0, 0.21, 0] }, 0.3), ...[-1, 1].map((s, i) => bit(new BoxGeometry(0.60, 0.072, 0.005), '#f3b01d', { at: [0, 0.21, 0.012 + i * 0.005], turn: [0, 0, s * 0.64] }, 0.45))]), kit)); lid.position.y = -0.21;
  nook.add(new Mesh(new PlaneGeometry(0.46, 0.37).translate(0, 0, 0.004), plain({}, '', 'vec2 q = abs(vSpot.xy) / vec2(0.23, 0.185); c = mix(vec3(0.020, 0.026, 0.034), vec3(0.005, 0.007, 0.010), smoothstep(1.0, 0.7, max(q.x, q.y)));')), solid(fuse(([[0, 0.19, 0.50, 0.026], [0, -0.19, 0.50, 0.026], [-0.235, 0, 0.026, 0.38], [0.235, 0, 0.026, 0.38]] as const).map(([x, y, w, h], i) => bit(new BoxGeometry(w, h, 0.016), '#8c8a82', { at: [x, y, 0.006], turn: [0, 0, 0.02 * (i % 2 ? 1 : -1)] }))), kit), lid, doll, arm);
  guard.all.position.set(-1.52, 2.80, FRONT + 0.16); hero.all.add(hammer); scene.add(hero.all, car.all, guard.all, slip, rope, nook); const said = { hero: new Vector3(), low: new Vector3() }; let [walker, call, rolled, held] = [-9, 0, 0, false];
  const place = (x: number, y: number, z: number, turn = 0, flip = 0) => { hero.all.visible = true; hero.all.position.set(x, y, z); hero.all.rotation.set(0, turn, flip); }, wear = (next: Stance) => { Object.assign(pose, next); };
  const swing = (from: Vector3Tuple, to: Vector3Tuple, k: number): Vector3Tuple => from.map((one, i) => mix(one, to[i], k)) as Vector3Tuple, lens = (at: Vector3) => guard.neck.localToWorld(at.set(0, -0.002, 0.216));

  /** 表紙：外を、だれかが通る。浮いた板を押すと、面のレンズが、すきまからのぞく */
  function outside(time: number, t: number, calm: boolean) {
    const lap = time % 10.5; walker = -9; if (t >= 0) { const k = calm ? 1 : ramp(0.05, 0.8, t), off = ramp(4.6, 5.3, t), near = ramp(1.9, 2.3, t) * (1 - ramp(3.5, 3.9, t)); place(mix(1.5, 0.12, k) - 1.5 * off, 0.15 - 0.10 * ramp(3.6, 3.9, t), -0.24 + 0.05 * near, PI); wear({ ...PEEK, look: calm ? 0 : -0.55 * ramp(0.9, 1.15, t) * (1 - ramp(1.35, 1.5, t)) + 0.55 * ramp(1.35, 1.6, t) * (1 - ramp(1.85, 2.05, t)), tip: 0.20 * near, nod: -0.05 }); walker = hero.all.position.x; return; }
    if (calm || lap < 1.4 || lap > 5.0) return; const x = mix(2.3, -2.3, (lap - 1.4) / 3.6); place(x, 0, -0.55, PI / 2); wear(strut(x * 7.6)); walker = x;
  }
  /** 装備の部屋：槌に手をかけて待っている。机の下の車を押すと、ついて来て、抱き上げられる */
  function ready(time: number, dt: number, t: number, look: number, dust: Smoke, calm: boolean) {
    place(-0.56, 0, -3.92, PI - 0.20); const idle = Math.sin(time * 0.45), sees = ramp(1.0, 1.5, t) * (1 - ramp(3.1, 3.5, t)) + ramp(6.1, 6.5, t) * (1 - ramp(7.6, 8.2, t)), takes = ramp(2.0, 2.45, t) * (1 - ramp(6.9, 7.3, t)), bows = ramp(6.2, 6.6, t) * (1 - ramp(6.9, 7.3, t));
    wear({ ...READY, look: 0.10 * idle + 0.62 * sees, nod: 0.04 + 0.36 * sees, tip: 0.03 * idle + 0.13 * ramp(3.3, 3.6, t) * (1 - ramp(5.8, 6.2, t)), lean: 0.20 * bows, hands: [READY.hands[0], swing(READY.hands[1], [0.215, mix(0.43, 0.16, bows), -0.235], takes)], perk: 1 - 0.25 * takes });
    hammer.visible = true; hammer.position.set(-0.385, 0.64, -0.12); hammer.rotation.set(0, 0, PI + 0.46); // 頭を床につけて、柄を持つ
    car.all.visible = true; const from = u.set(-1.50, 0, -5.06), [gx, gz] = [-0.98, -3.50], go = ramp(1.1, 2.25, t) * (1 - ramp(7.2, 8.35, t)), up = ramp(2.3, 2.85, t) * (1 - ramp(6.35, 6.95, t)); hero.all.updateMatrixWorld(); const hold = hero.all.localToWorld(v.set(0.215, 0.455, -0.27)); const x = mix(from.x, gx, go), z = mix(from.z, gz, go) + 0.35 * Math.sin(go * PI), jig = t < 0 ? 0 : 0.26 * hop(t, 0.12, 0.52) + 0.16 * hop(t, 0.58, 0.90); if (dt && t > 0.52 && t - dt <= 0.52) dust.puff(from, { size: 0.10, grow: 0.35, life: 0.9, dense: 0.35 });
    held = up > 0.02; car.all.position.set(mix(x, hold.x, up), mix(jig + 0.012 * look * Math.abs(Math.sin(time * 19)), hold.y, up) + (calm ? 0 : 0.30 * hop(t, 2.3, 2.85) + 0.12 * hop(t, 6.35, 6.95)), mix(z, hold.z, up)); const back = ramp(7.0, 7.4, t), aim = t < 0 ? PI + 0.42 + 0.10 * Math.sin(time * 0.7) : mix(PI + 0.42, PI - 0.55, ramp(1.0, 1.4, t)) + (PI * 0.92) * back * (1 - ramp(8.0, 8.4, t)); car.all.rotation.set(0, mix(aim, PI - 0.20, up), 0); car.body.rotation.x = -0.30 * jig - 0.10 * look * Math.sin(time * 21);
    rolled += dt * (t < 0 ? 0 : go > 0.01 && go < 0.99 ? 17 : held && t < 6 ? 9 * (1 - ramp(3.2, 4.4, t)) : 0); car.wheels.forEach(one => { one.rotation.x = -rolled; }); car.shine.value = 1 + 0.5 * Math.sin(time * (t >= 0 || look > 0 ? 15 : 2.2)); said.low.copy(car.all.position);
  }
  /** 作品の壁の、テープ */
  function patch(k: number, t: number, look: number, time: number, open: number) {
    nook.visible = open > 0; nook.position.set(-1.08, 0.285, WALLS[k + 1] + 0.064); const down = t < 0 ? 0 : ramp(0.28, 0.85, t) ** 2 * (1 - ramp(5.3, 5.75, t)), rattle = 0.03 * look * Math.sin(time * 34) + (t > 5.75 && t < 6.4 ? 0.04 * Math.max(0, Math.sin((t - 5.75) * 20)) : 0); lid.rotation.x = down * PI / 2 + Math.abs(rattle); lid.position.set(0, -0.21 - 0.062 * down ** 3, 0.018 + 0.05 * down);
    const reach = ramp(2.1, 2.5, t) * (1 - ramp(2.75, 3.15, t)), gone = ramp(2.75, 3.15, t); doll.visible = arm.visible = t > 0.2 && t < 5.7; doll.scale.set(0.98, 0.98, 0.70); doll.position.set(0, -0.03, 0.058 - 0.55 * gone); doll.rotation.set(0, 0, 0.16 * Math.sin(time * 9) * ramp(0.9, 1.1, t) * (1 - ramp(1.7, 2.0, t))); arm.position.set(0.02, -0.03, -0.42 + 0.53 * reach); arm.rotation.z = 0.2 * reach; said.low.copy(nook.position).setY(0.66);
  }
  /** 分析の部屋：見張りのカメラが、こちらを向く。うさぎが、上から下りてきて、付せんで目かくしをする */
  function watch(time: number, dt: number, t: number, look: number, eye: Vector3, calm: boolean) {
    const stare = Math.max(look, t < 0 ? 0 : ramp(0.05, 0.45, t)); v.copy(eye).sub(guard.all.position); const [yaw, pitch] = [Math.atan2(v.x, v.z), -Math.atan2(v.y, Math.hypot(v.x, v.z))], shake = t < 0 ? 0 : 0.5 * Math.sin((t - 6.2) * 17) * ramp(6.2, 6.4, t) * (1 - ramp(7.1, 7.3, t)) * +!calm; guard.neck.rotation.set(mix(0.30, pitch, stare), mix(0.55 * Math.sin(time * 0.5), yaw, stare) + shake, 0, 'YXZ'); guard.all.updateMatrixWorld(true);
    const on = t > 1.2 && t < 6.4; if (on) {
      const low = ramp(1.2, 2.1, t) * (1 - ramp(5.6, 6.4, t)), y = mix(4.6, 3.12, low), touch = ramp(2.15, 2.5, t) * (1 - ramp(2.9, 3.2, t)); place(-1.58, y, FRONT + 0.72, 0.18 * Math.sin(time * 1.3) * low + 2.6 * ramp(3.0, 3.6, t) * (1 - ramp(5.3, 5.8, t)), PI + 0.03 * Math.sin(time * 1.9)); hero.all.updateMatrixWorld(); lens(u); hero.all.worldToLocal(u);
      wear({ ...HUNG, hands: [swing(HUNG.hands[0], [u.x, u.y, u.z], touch), HUNG.hands[1]], tip: 0.14 * ramp(3.2, 3.6, t) * Math.sin(time * 1.6) }); rope.visible = true; rope.position.set(-1.58, y - 0.10, FRONT + 0.72); rope.scale.y = 4;
    }
    slip.visible = t > 1.6 && t < 8.4; if (slip.visible) { lens(v); if (t < 2.5) { hero.all.updateMatrixWorld(true); hero.arms[0].tip.localToWorld(u.set(0, -0.09, -0.02)); slip.position.copy(u); slip.rotation.set(0.2, 0, 0.3); } else { const drop = Math.max(0, t - 7.2); slip.position.copy(v); slip.position.y -= 2.2 * drop * drop; slip.position.x += 0.16 * Math.sin(drop * 6); slip.rotation.set(guard.neck.rotation.x - 1.2 * drop, guard.neck.rotation.y, 0.10 + 0.5 * Math.sin(drop * 6)); } } if (dt < 0) held = false;
  }
  /** 屋外：綱で、逆さにぶら下がっている。メールのボタンを指すと、窓を 2 回たたく */
  function hang(time: number, t: number, calls: number, look: number, calm: boolean) {
    const spin = calm || t < 0 ? 0 : PI * 6 * (1 - (1 - clamp(t / 2.9)) ** 2.4), daze = t < 0 ? 0 : ramp(2.7, 3.1, t) * (1 - ramp(6.4, 7.0, t)), fast = t < 0 || calm ? 0 : ramp(0.1, 0.6, t) * (1 - ramp(1.3, 2.7, t)), sway = 0.030 * Math.sin(time * 0.9) + 0.05 * look * Math.sin(time * 7), beat = time % 1.7, tap = calls * (hop(beat, 0.1, 0.32) + hop(beat, 0.40, 0.62)), top = 5.42, x = SASH.x - 0.80; place(x + 3.4 * Math.sin(sway), top, OUT - 0.45, spin, PI - sway);
    const wall: Vector3Tuple = [-0.43, 0.66, 0.12 + 0.12 * tap], cheek: [Vector3Tuple, Vector3Tuple] = [[-0.30, 0.83, -0.13], [0.30, 0.83, -0.13]]; wear({ ...HUNG, fling: fast, hands: [swing(swing(HUNG.hands[0], wall, calls), cheek[0], daze), swing(HUNG.hands[1], cheek[1], daze)], look: -0.45 * calls * (1 - daze) + 0.16 * Math.sin(time * 0.6), tip: 0.22 * daze * Math.sin(time * 3.1), nod: 0.10 * daze * Math.cos(time * 3.1) }); rope.visible = true; rope.position.set(x + 3.4 * Math.sin(sway), top - 0.12, OUT - 0.45); rope.rotation.z = -sway; rope.scale.y = 5;
  }
  /** お礼：最後の穴のふちに腰かけて、となりに偵察の車。壁を小突くと、れんがが落ちる */
  function sit(time: number, dt: number, t: number, look: number, bricks: { value: number }, dust: Smoke) {
    const [x, z] = [1.86, OUT - 0.34], knocks = t < 0 ? 0 : ramp(0.15, 0.5, t) * (1 - ramp(1.6, 2.0, t)), hits = hop(t, 0.5, 0.75) + hop(t, 0.85, 1.12), scared = t < 0 ? 0 : ramp(1.45, 1.6, t) * (1 - ramp(2.1, 2.6, t)), innocent = t < 0 ? 0 : ramp(2.3, 2.7, t) * (1 - ramp(5.0, 5.6, t)); place(x, 0.19, z, 0.42); hero.all.updateMatrixWorld(); hero.all.worldToLocal(u.set(SLAB.wide / 2 - 0.03, 0.88, OUT + 0.02)); const wall = u.toArray() as Vector3Tuple; wall[0] -= 0.05 * hits;
    wear(between(SITS, { ...SITS, lean: 0.02, hands: [SITS.hands[0], wall], look: 0.7, nod: -0.1 }, knocks)); pose.look += -0.10 + 0.08 * Math.sin(time * 0.5) + 0.75 * scared - 0.55 * innocent * (0.6 + 0.4 * Math.sin(time * 2.4)); pose.nod += 0.30 * scared - 0.22 * innocent; pose.perk = 1 - 0.9 * scared * Math.abs(Math.sin(time * 9)) - 0.35 * innocent; pose.tip += 0.12 * innocent;
    car.all.visible = true; car.all.position.set(1.02, 0.19, OUT - 0.62); car.all.rotation.set(0, -0.35 + 0.18 * Math.sin(time * 0.8) - 0.9 * scared, 0); car.body.rotation.x = 0.06 * look * Math.sin(time * 18); car.shine.value = 1 + 0.4 * Math.sin(time * 2);
    bricks.value = t < 1.35 ? -1 : t < 5.7 ? t - 1.35 : Math.max(-1, 0.75 - (t - 5.7) * 1.3); if (dt && t > 1.95 && t - dt <= 1.95) for (let i = 0; i < 5; i++) dust.puff(v.set(SLAB.wide / 2 - 0.4 - 0.12 * i, 0.12, OUT - 0.35), { go: [-0.3 + 0.12 * i, 0.3, -0.25], size: 0.10, grow: 0.5, life: 1.5, dense: 0.5, tone: 1 });
  }
  return {
    hero, car, guard, said, rope, /** 表紙の外を通る人の、横の場所（いなければ -9） */ get walker() { return walker; }, get held() { return held; },
    draw(p: number, at: number, dt: number, time: number, eggs: Play, dust: Smoke, { eye, calls, bricks, calm, seen }: { eye: Vector3; calls: number; bricks: { value: number }; calm: boolean; seen: number }) {
      hero.all.visible = car.all.visible = nook.visible = rope.visible = slip.visible = hammer.visible = false; guard.all.visible = p > 2.4 && p < 3.5; walker = -9; rope.rotation.z = 0; call += (calls - call) * (1 - Math.exp(-dt * 7)); if (calm) call = calls;
      if (p < 0.31) outside(time, eggs.at('plank'), calm); else if (p < 1.6) ready(time, dt, eggs.at('drone'), eggs.look('drone'), dust, calm); else if (p < 2.45) patch(clamp(Math.round(at), 0, MANY - 1), eggs.at('plush'), eggs.look('plush'), time, seen); else if (p < 3.4) watch(time, dt, eggs.at('camera'), eggs.look('camera'), eye, calm); else if (p < 4.5) hang(time, eggs.at('rope'), call, eggs.look('rope'), calm); else sit(time, dt, eggs.at('knock'), eggs.look('knock'), bricks, dust);
      if (hero.all.visible) { hero.pose(pose, time); hero.all.updateMatrixWorld(true); hero.head.getWorldPosition(said.hero); }
    },
    /** 足もとの陰りの場所 */
    feet: () => hero.all.position,
    table,
    drop() { hero.drop(); },
  };
}
export type Cast = ReturnType<typeof cast>;
