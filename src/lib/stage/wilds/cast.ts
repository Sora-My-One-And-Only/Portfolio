import { Color, ConeGeometry, CylinderGeometry, Group, type Scene, type ShaderMaterial, TorusGeometry, Vector3 } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import { hop } from '../reel';
import { KIND } from '../weave';
import type { Beast } from './beast';
import type { camp } from './camp';
import { GRAIN } from './clad';
import type { Smoke } from './dust';
import type { feast } from './feast';
import { HERO, hunter, type Kit, type Makings, type Pose, relaxed } from './hunter';
import { height, STOPS } from './land';
import { light } from './look';
import { band, bit, fuse, slab, solid } from './make';
import type { Play } from './play';
import { flaregun } from './weapons';
import { barrel, lash, pole } from './woodwork';

const PALS: Kit[] = [{ cloth: '#2f6f78', lining: '#3f8f93', ruff: '#efe3c6', coat: '#c9925a', arm: 'bow' }, { cloth: '#c8892c', lining: '#d9a441', ruff: '#7a5a3c', coat: '#8d8f96', arm: 'hammer' }, { cloth: '#5c7a38', lining: '#83a04a', ruff: '#d8bb8a', coat: '#6b4a34', arm: 'blade' }];
type Arms = Pose['arms'];
const lerpArms = (a: Arms, b: Arms, k: number): Arms => [0, 1].map(i => [mix(a[i][0], b[i][0], k), mix(a[i][1], b[i][1], k)]) as Arms;
const DOWN: Arms = [[0.12, 0.22], [0.12, 0.22]], UP: Arms = [[2.75, 0.35], [2.75, 0.35]], LAP: Arms = [[0.62, 0.34], [0.62, 0.34]], EARS: Arms = [[2.55, 0.95], [2.55, 0.95]];

/** 登場するうさぎたち：猟師と、3 人の仲間。章ごとの居場所と、彩蛋の芝居 */
export async function cast(scene: Scene, parts: Makings, goods: ShaderMaterial, sets: { perch: Vector3; camp: ReturnType<typeof camp>; feast: ReturnType<typeof feast> }, rest: () => Promise<void>) {
  const hero = hunter(parts, HERO), pals: ReturnType<typeof hunter>[] = []; for (const kit of PALS) { await rest(); pals.push(hunter(parts, kit)); } await rest();
  const pose = relaxed(), moves = pals.map(() => relaxed()), gun = solid(flaregun(), parts.gear), at = new Vector3(), v = new Vector3();
  const tuft = solid(fuse(Array.from({ length: 22 }, (_, i) => bit(new ConeGeometry(0.016, 0.46 + 0.22 * dice(i, 1), 3), (_x, y) => new Color('#8a5a1e').lerp(new Color('#e6bd62'), ramp(-0.2, 0.25, y)), { at: [(i - 10.5) * 0.024, 0.14, (dice(i, 2) - 0.5) * 0.08], turn: [0.1 * (dice(i, 3) - 0.5), 0, (10.5 - i) * 0.045] }))), goods);
  // 荷車：板を渡した台と、車軸・輻のある車輪
  const METAL = 0.9 + KIND.steel, cart = new Group(); cart.add(solid(fuse([...[-2, -1, 0, 1, 2].map(i => bit(slab(0.138, 0.045, 1.10, 0.010), new Color('#a06f40').multiplyScalar(0.80 + 0.3 * dice(i + 3, 5)).getStyle(), { at: [i * 0.144, 0.32, 0] }, 0.14 + 0.011 * (i + 2), GRAIN.deep)), bit(new CylinderGeometry(0.022, 0.022, 0.92, 12).rotateZ(Math.PI / 2), '#6a635c', { at: [0, 0.21, -0.12] }, 0.5, METAL), ...[-1, 1].flatMap(s => [bit(slab(0.040, 0.20, 1.10, 0.012), '#8a5c36', { at: [s * 0.365, 0.42, 0] }, 0.16, GRAIN.deep), pole([s * 0.26, 0.32, 0.5], [s * 0.24, 0.60, 1.25], 0.028), ...lash([s * 0.26, 0.335, 0.56], 0.034, 3, 0.008, [Math.PI / 2 - 0.35, 0, 0]),
    bit(new TorusGeometry(0.205, 0.024, 10, 36).rotateY(Math.PI / 2), '#8a5f38', { at: [s * 0.42, 0.21, -0.12], size: [1.35, 1, 1] }, 0.17, GRAIN.up), bit(band(0.225, 0.052, 0.006, 40).rotateZ(Math.PI / 2), '#6a635c', { at: [s * 0.42, 0.21, -0.12] }, 0.5, METAL), bit(new CylinderGeometry(0.042, 0.042, 0.10, 20).rotateZ(Math.PI / 2), '#6a635c', { at: [s * 0.42, 0.21, -0.12] }, 0.5, METAL), ...[0, 1, 2, 3].map(i => bit(slab(0.026, 0.40, 0.030, 0.008), '#96683c', { at: [s * 0.42, 0.21, -0.12], turn: [i * 0.785, 0, 0] }, 0.14 + 0.01 * i, GRAIN.up))])]), goods)); scene.add(cart);
  const keg = solid(fuse(barrel([0, 0, 0], 0.9, [0, 0, 0], '#a0602c')), goods); scene.add(keg);
  hero.sling(); pals.forEach(one => one.sling()); hero.torso.add(tuft); hero.arms[1].add(gun); gun.position.set(0, -0.26, 0); gun.rotation.set(Math.PI, 0, 0); scene.add(hero.all, ...pals.map(one => one.all)); tuft.position.set(0, 0.98, -0.02); tuft.rotation.x = 0.06;
  let soot = 0; const said = { hero: new Vector3(), pals: new Vector3(), bird: new Vector3() };
  const put = (one: typeof hero, x: number, z: number, turn: number, lift = 0) => { one.all.position.set(x, height(x, z) + lift, z); one.all.rotation.y = turn; };

  return {
    hero, pals, pose, said, wind: { x: 0, y: 0 },
    /** いま、うさぎの足もとの場所（草を踏む） */
    feet: () => hero.all.position,
    draw(p: number, dt: number, time: number, eggs: Play, dust: Smoke, giants: { alpha: Beast; sleeper: Beast }) {
      Object.assign(pose, relaxed()); moves.forEach(one => Object.assign(one, relaxed())); pals.forEach(one => { one.all.visible = false; }); cart.visible = keg.visible = tuft.visible = gun.visible = false; hero.all.visible = true; const wind = light.wind.value, blow = { x: wind.x, y: wind.y };
      const glance = 0.35 * Math.sin(time * 0.31) * ramp(0.2, 0.9, Math.sin(time * 0.17)); let soften = 0;
      if (p < 0.62) {
        // 岩棚：崖の縁で足をぶらつかせて、群れを眺めている
        const t = eggs.at('sneeze'); hero.all.position.copy(sets.perch); hero.all.rotation.y = -0.42; pose.sit = 1; pose.arms = LAP; pose.look = 0.30 + glance * 0.5; pose.tip = 0.12 * eggs.look('sneeze'); pose.perk = 0.35 * eggs.look('sneeze');
        if (t >= 0) {
          const build = ramp(0.1, 1.35, t) * (1 - ramp(1.42, 1.5, t)), snap = hop(t, 1.42, 1.95), hide = ramp(2.7, 3.2, t) * (1 - ramp(7.0, 7.6, t)); pose.look = mix(0.30, 0.05, hide); pose.nod = -0.42 * build + 0.75 * snap + 0.10 * hide; pose.bow = -0.16 * build + 0.36 * snap; pose.perk = Math.max(0.9 * build, ramp(1.8, 2.0, t) * (1 - ramp(2.8, 3.4, t))); pose.arms = lerpArms(LAP, EARS, hide); pose.perk *= 1 - hide; tuft.visible = hide > 0.05; tuft.scale.set(1.7, 1.7 * Math.max(0.05, hide), 1.7);
          pose.look += hide * 0.35 * Math.sin((t - 3.2) * 1.4) * +(t > 4.4) + 0.5 * hop(t, 2.0, 2.7) * Math.sin((t - 2.0) * 9);
          if (dt && t > 1.45 && t - dt <= 1.45) for (let i = 0; i < 6; i++) dust.puff(v.copy(hero.all.position).add(at.set(0.3, 0.72, -0.4)), { go: [0.8 + i * 0.35, 0.1 + 0.12 * i, -1.6 - 0.3 * i], size: 0.05, grow: 0.22, life: 1.3, dense: 0.5, tone: 2 });
        }
      } else if (p < 1.55) {
        // キャンプ：切り株にすわって、肉の焼けるのを待つ
        const { seat } = sets.camp, t = eggs.at('roast'), burnt = eggs.times('roast') % 2 === 0; hero.all.position.copy(seat); hero.all.rotation.y = 1.36; pose.sit = 1; pose.arms = [[1.05, 0.05], [1.15, 0.05]]; pose.nod = 0.12 + 0.03 * Math.sin(time * 1.1); pose.look = glance * 0.4; pose.arms[1][0] += 0.12 * Math.sin(time * 1.3);
        if (t >= 0) { const turn = ramp(0, 0.5, t) * (1 - ramp(3.1, 3.4, t)), cheer = ramp(3.4, 3.8, t) * (1 - ramp(7.0, 7.6, t)); pose.arms = lerpArms([[1.15 + 0.25 * Math.sin(t * 19) * turn, 0.02], [1.25 + 0.25 * Math.cos(t * 19) * turn, 0.02]], burnt ? [[1.35, -0.05], [1.35, -0.05]] : UP, cheer); pose.nod = burnt ? 0.36 * cheer : -0.25 * cheer; pose.sit = 1 - (burnt ? 0 : cheer); pose.perk = burnt ? 0 : cheer; hero.all.position.y += burnt ? 0 : cheer * 0.02 + 0.10 * Math.abs(Math.sin(t * 6)) * cheer * (1 - ramp(4.6, 5.2, t)); pose.look = 0.5 * cheer; }
      } else if (p < 2.5) hero.all.visible = false;
      else if (p < 3.5) {
        // 嵐：風に向かって、ふんばっている
        const [x, z] = STOPS.storm, t = eggs.at('roar'), home = [x + 3.5, z - 4.4]; put(hero, home[0], home[1], -0.42); pose.crouch = 0.55; pose.bow = 0.16; pose.arms = [[0.9, 0.35], [1.9, 0.10]]; pose.nod = -0.12; blow.y = Math.max(blow.y, 0.9);
        if (t >= 0) {
          const cover = ramp(0.75, 1.0, t) * (1 - ramp(1.65, 1.8, t)), fly = clamp((t - 1.6) / 0.95), flat = ramp(2.5, 2.6, t) * (1 - ramp(5.6, 5.8, t)), rides = ramp(5.7, 6.1, t); pose.arms = lerpArms(pose.arms, EARS, Math.max(cover, +(t > 1.6 && t < 2.6))); pose.perk = 0;
          if (t > 1.6 && t < 5.7) { put(hero, home[0] - fly * 0.7, home[1] + fly * 2.0, -0.42, 1.25 * Math.sin(fly * Math.PI)); pose.bow = -5.4 * fly * (1 - flat); pose.squash = flat * 0.75; pose.crouch = 0; pose.arms = lerpArms(EARS, [[1.5, 1.5], [1.5, 1.5]], flat); }
          // 仲間が、荷車で運んでいく
          if (t > 3.7 && t < 10.2) {
            const come = ramp(3.8, 5.6, t), go = ramp(6.3, 9.8, t), cx = home[0] - 0.7 + mix(7.5, 0.55, come) + go * 10, cz = home[1] + 1.9 + 0.15 * Math.sin(t * 3), turn = -Math.PI / 2, step = t * 11, still_ = come > 0.99 && go < 0.01; cart.visible = true; cart.position.set(cx, height(cx, cz) + 0.02 * Math.abs(Math.sin(t * 13)) * +!still_, cz); cart.rotation.y = go > 0 ? turn : -turn; const back = go > 0 ? -1 : 1;
            [pals[0], pals[1]].forEach((one, i) => { const m = moves[i], ox = cx + back * (i ? -1.0 : 1.35), oz = cz + (i ? -0.1 : 0.05); one.all.visible = true; put(one, ox, oz, go > 0 ? turn : -turn); m.step = step + i; m.stride = still_ ? 0 : 0.9; m.arms = still_ ? [[1.4, 0.3], [1.4, 0.3]] : i ? [[-0.5, 0.2], [-0.5, 0.2]] : [[1.05, 0.05], [1.05, 0.05]]; m.bow = still_ ? 0.35 * hop(t, 5.5, 6.2) : 0.14; });
            if (rides > 0) { hero.all.position.set(cx, cart.position.y + 0.36 + 0.55 * hop(t, 5.6, 6.15), cz); hero.all.rotation.y = turn; pose.squash = 0; pose.bow = -1.45; pose.crouch = 0; pose.arms = [[0.4, 0.8], [2.9, 0.5 + 0.3 * Math.sin(t * 9)]]; }
            if (go > 0.98) hero.all.visible = false;
          }
          if (t >= 10.2) { const k = ramp(10.2, 12.0, t); put(hero, home[0] + 5.5 * (1 - k), home[1], mix(Math.PI / 2, -0.42, ramp(0.88, 1, k))); pose.step = t * 12; pose.stride = k < 0.98 ? 0.9 : 0; pose.arms = lerpArms(DOWN, pose.arms, ramp(0.9, 1, k)); }
        }
      } else if (p < 4.5) {
        // 連絡先：信号弾を、空へ向けている
        const [x, z] = STOPS.signal, t = eggs.at('flare'); put(hero, x, z, 0.55 + Math.PI); gun.visible = true; pose.arms = [[0.18, 0.42], [2.98, 0.12]]; pose.nod = -0.34; pose.look = 0.12 + glance * 0.3; pose.bow = -0.05; pose.perk = 0.25 * eggs.look('flare');
        if (t >= 0) {
          const kick = hop(t, 0.5, 0.95), shot = t > 0.5 && t - dt <= 0.5; pose.bow -= 0.22 * kick; pose.crouch = 0.35 * kick; pose.nod = t < 2.4 ? -0.5 : -0.05; pose.look = 0.6 * hop(t, 2.6, 4.4) - 0.5 * hop(t, 4.4, 6.0); if (dt && shot) for (let i = 0; i < 10; i++) dust.puff(this.muzzle(v), { go: [0.2 * Math.sin(i * 2), 5 + i * 1.6, 0.2 * Math.cos(i * 2)], size: 0.10, grow: 0.5, life: 2.4, dense: 0.8, tone: 1 });
          pals.forEach((one, i) => {
            const [ox, oz, turn] = [[-1.15, -0.55, 2.75], [1.25, -0.35, 3.75], [0.35, -1.75, 3.2]][i], down = 1.5 + i * 0.45, m = moves[i], fall = clamp((t - down) / 0.55), leave = clamp((t - 7.3 - i * 0.18) / 0.8); if (t < down || leave >= 1) return; one.all.visible = true;
            put(one, x + ox, z + oz, turn, 13 * (1 - fall ** 1.6) + 13 * leave ** 1.7); m.squash = 0.55 * hop(t, down + 0.52, down + 0.86); m.arms = fall < 1 || leave > 0 ? UP : ([[[2.9, 0.25], [1.1, 1.1]], [[1.0, 1.0], [2.5, 0.9]], [[2.2, 1.0], [2.2, 1.0]]] as Arms[])[i]; m.tip = [0.15, -0.18, 0][i]; m.side = [0.10, -0.12, 0][i]; m.crouch = i === 2 ? 0.8 : 0.2; m.look = [-0.3, 0.3, 0][i]; m.perk = 1 - fall * 0.6;
            if (dt && t > down + 0.52 && t - dt <= down + 0.52) for (let k = 0; k < 6; k++) dust.puff(v.copy(one.all.position).add(at.set(0, 0.1, 0)), { go: [Math.cos(k * 1.05) * 1.8, 0.5, Math.sin(k * 1.05) * 1.8], size: 0.22, grow: 0.4, life: 1.5, dense: 0.4 });
          });
        }
      } else {
        // 宴：食卓のまわりで、乾杯
        const { seats, mid } = sets.feast, t = eggs.at('barrel'); pals.forEach((one, i) => { const { at: seat, turn } = seats[i], m = moves[i], beat = Math.sin(time * 2.2 + i * 1.7); one.all.visible = true; one.all.position.copy(seat); one.all.rotation.y = turn; m.sit = 1; m.arms = [[0.95, 0.10], [1.5 + 0.75 * ramp(0.2, 0.9, Math.sin(time * 0.6 + i * 2.1)), 0.18]]; m.look = [0.55, -0.5, 0.3][i] + 0.15 * beat; m.tip = 0.07 * beat; m.nod = 0.05; });
        const base = [mid.x - 2.35, mid.z + 0.55]; put(hero, base[0], base[1], -1.15); pose.arms = [[0.5, 0.5], [2.5 + 0.12 * Math.sin(time * 2), 0.35]]; pose.look = 0.35 + glance; pose.bow = -0.04; pose.perk = 0.2;
        if (t >= 0) {
          // 寝ている獣の鼻先へ、そっと樽を置いてくる
          const { sleeper } = giants; v.set(0, 0, -5.7).applyMatrix4(sleeper.all.matrixWorld); const nose = [v.x, v.z], go = ramp(0.4, 3.4, t), back = ramp(3.7, 4.3, t), run = ramp(5.2, 5.75, t), gone = ramp(9.7, 11.2, t), spot = [mix(mix(mix(base[0], nose[0], go), mix(nose[0], base[0], 0.24), back), mix(nose[0], base[0], 0.32), run), mix(mix(mix(base[1], nose[1], go), mix(nose[1], base[1], 0.24), back), mix(nose[1], base[1], 0.32), run)], to = Math.atan2(-(nose[0] - base[0]), -(nose[1] - base[1])), roll = ramp(4.55, 5.5, t), after = t > 5.75, x = mix(spot[0], base[0], gone), z = mix(spot[1], base[1], gone);
          put(hero, x, z, gone > 0 ? to + Math.PI : to); pose.step = t * 5.2; pose.stride = (go > 0.02 && go < 0.98 ? 0.55 : 0) + (gone > 0.02 && gone < 0.98 ? 0.7 : 0); pose.crouch = t < 4.6 ? 0.4 : 0; pose.arms = t < 3.5 ? [[1.35, -0.05], [1.35, -0.05]] : after ? [[0.4, 0.5], [0.4, 0.5]] : [[0.5, 0.4], [0.5, 0.4]]; pose.perk = t > 4.6 && t < 7 ? 1 : 0.1; pose.look = 0; if (after && gone === 0) { pose.sit = 0.95; pose.bow = -0.10; pose.tip = 0.10 * Math.sin(time * 3) * (1 - ramp(6, 8, t)); }
          keg.visible = t < 5.72; const held = t < 3.4; keg.rotation.set(0, 0, 0); if (held) keg.position.set(x, hero.all.position.y + 0.66, z).addScaledVector(at.set(-Math.sin(to), 0, -Math.cos(to)), 0.42); else { const kx = mix(nose[0], x, roll * 0.86), kz = mix(nose[1], z, roll * 0.86); keg.position.set(kx, height(kx, kz) + mix(0.40, 0.30, ramp(0, 0.1, roll)), kz); keg.rotation.set(0, to, 0); keg.rotateZ(Math.PI / 2 * ramp(0, 0.12, roll)); keg.rotateY(-roll * 14); }
          if (dt && t > 5.7 && t - dt <= 5.7) for (let i = 0; i < 26; i++) dust.puff(v.set(x, hero.all.position.y + 0.5, z), { go: [(dice(i, 1) - 0.5) * 5, 1 + 3 * dice(i, 2), (dice(i, 3) - 0.5) * 5], size: 0.4, grow: 0.9, life: 2.0 + dice(i, 4), dense: 0.75, tone: i % 3 ? 2 : 3 });
          soften = t > 5.75 && t < 9.4 ? 1 : 0;
        }
      }
      // 煤だらけ
      soot += (soften - soot) * (1 - Math.exp(-dt * (soften ? 30 : 2))); hero.all.traverse(one => { const look = (one as { material?: { uniforms?: { dye?: { value: Color } } } }).material?.uniforms?.dye; if (look) look.value.set(HERO.coat).lerp(v3, soot * 0.86); });
      hero.pose(pose, time, blow); pals.forEach((one, i) => { if (one.all.visible) one.pose(moves[i], time, blow); });
      hero.all.updateMatrixWorld(); said.hero.set(0, 1.28, 0).applyMatrix4(hero.head.matrixWorld).setY(hero.all.position.y + (pose.squash > 0.4 ? 0.7 : pose.sit > 0.5 ? 1.32 : 1.55)); said.pals.copy(pals[0].all.position).setY(pals[0].all.position.y + 1.5);
    },
    /** 信号弾の、筒の先 */
    muzzle(out: Vector3) { return out.set(0, -0.56, 0).applyMatrix4(hero.arms[1].matrixWorld); },
    drop() { hero.drop(); pals.forEach(one => one.drop()); },
  };
}
const v3 = new Color('#2a2522');
