import { Group, type Mesh, type ShaderMaterial, Vector3 } from 'three';
import { link } from '../../control/link';
import { ramp } from '../maths';
import { hop } from '../reel';
import { between, STAND, type Stance } from './director';
import { beam, phone, pipe, projector, pyramid } from './props';
import { own, ride, type Room, slam, span, stand, type Stock } from './room';
import type { Rect } from './tiles';

const WORK: Stance = { ...STAND, hands: [[-0.27, 0.62, -0.06], [0.20, 0.80, -0.40]], look: 0.18, nod: 0.12, lean: 0.10, droop: 0.64, wind: [0, 0, 0.1] };
/** 分析：映写機の係。スライドを替えると、皿がひと枠まわり、光がいったん切れる。彩蛋は、映写機（うさぎが、絵の中へ入っていく） */
export function dark({ me: [, me], looks, covers }: Stock): Room {
  const group = new Group(), sheet = new Group(), kit = projector(looks), base = new Vector3(5.30, 1.44, 1.72), lens = new Vector3(); kit.all.scale.setScalar(1.25); kit.all.rotation.set(0, -0.20, 0.10); sheet.scale.z = 0.3; group.add(kit.all, sheet); let ray = beam([0, 0, 0], { x0: 0, y0: 0, x1: 1, y1: 1 }, 0), screen: Rect = { x0: -8.2, y0: -2.03, x1: 2.9, y1: 1.555 }, [shown, clock, spin] = [-1, 9, 0]; const off = new Vector3(), room: Room = {
    group, egg: 'slide', spot: new Vector3(5.3, 1.75, 1.8), r: 0.60, mouth: new Vector3(6.2, 3.95, 1.4),
    place(rects, slim) { screen = rects.screen; off.set(slim ? -4.15 : 0, rects.ledge.y1 - 1.44, 0); base.set(5.30, 1.44, 1.72).add(off); kit.all.position.copy(base); room.spot.set(5.3, 1.75, 1.8).add(off); room.mouth.set(slim ? 1.1 : 5.6, slim ? 3.2 : 3.95, 1.4); kit.all.updateMatrixWorld(true); lens.set(-0.46, 0.155, 0).applyMatrix4(kit.all.matrixWorld); lens.z -= group.position.z; group.remove(ray.one); ray.one.geometry.dispose(); (ray.one.material as ShaderMaterial).dispose(); ray = beam([lens.x, lens.y, lens.z], screen, 0.03, slim ? -99 : rects.text.y1); group.add(ray.one); },
    tick({ time, dt, wall, at, look, calm }) {
      ride(group, wall, 'ledge', 2.3); const next = link.tale, { picA, picB, picAt, picIs } = wall.own, art = covers(next); clock += dt; if (next !== shown) { if (shown >= 0) clock = 0; shown = next; } if (art && picA.value !== art && (clock > 0.3 || calm)) { picA.value = picB.value = art; picIs.value.set(1920 / 620, 1920 / 620); picAt.value.set(screen.x0, screen.y0, screen.x1, screen.y1); }
      spin += ((shown * Math.PI / 12) - spin) * (calm ? 1 : 1 - Math.exp(-dt * 14)); kit.drum.rotation.y = spin; const t = at('slide'), go = t >= 0, dark = clock < 0.6 ? span(clock, 0.02, 0.44, 0.08) : 0, on = (1 - dark) * (calm ? 1 : 0.94 + 0.06 * Math.sin(time * 7) * Math.sin(time * 3.1)) * (1 + 0.8 * (go ? hop(t, 0.7, 1.3) + hop(t, 4.6, 5.2) : 0) + 0.5 * look('slide')); ray.now.value = time; kit.light.uniforms.power.value = on;
      const inside = go && t > 1.0 && t < 4.85, size = 1.0, at0 = [6.28 + off.x, 1.44 + off.y, 1.42] as const, bare = go && t > (calm ? 0 : 0.85) && t < 4.95 && !!art; document.documentElement.toggleAttribute('data-inside', bare); ray.power.value = on * (bare ? 0.3 : 1);
      // 絵の中のうさぎ：ぺたんこになって、右から左へ歩いて、手を振って、走って戻る
      if (inside) {
        const wide = screen.x1 - screen.x0, tall = (screen.y1 - screen.y0) / 3.585, away = t < 4.0 ? 0.10 + 0.42 * ramp(1.05, 3.0, t) : 0.52 - 0.50 * slam(t, 4.0, 4.8), step = t < 3.0 || t > 4.0 ? (t < 3 ? t * 6.4 : t * 13) : 0, s = Math.sin(step), c = Math.cos(step), back = t > 4.0, wave = span(t, 3.05, 4.0, 0.15);
        if (me.all.parent !== sheet) sheet.add(me.all); sheet.position.set(screen.x1 - wide * away, screen.y0 + 0.02 + Math.abs(s) * 0.05 * tall, 0.06 - group.position.z); me.all.visible = true; me.all.position.set(0, 0, 0); me.all.rotation.set(0, back ? -1.35 : t > 3.0 ? 2.8 : 1.35, 0); me.all.scale.setScalar(1.45 * tall);
        me.pose(between({ ...STAND, hip: [0, 0.69, 0], lean: back ? 0.28 : 0.10, hands: [[-0.24, 0.72, -0.26 * s], [0.24, 0.72, 0.26 * s]], feet: [[-0.09, 0.06 + 0.13 * Math.max(0, c), 0.26 * s], [0.09, 0.06 + 0.13 * Math.max(0, -c), -0.26 * s]], droop: 0.5, wind: [0, 0, back ? 0.8 : 0.25] }, { ...STAND, hands: [[-0.28, 0.62, -0.05], [0.46 + 0.10 * Math.sin(t * 13), 1.30, -0.06]], elbow: [0.3, 0.8], droop: 0.3, tip: 0.08 }, wave), time); return;
      }
      const leap = go ? (t < 1.0 ? slam(t, 0.42, 0.98) : 1 - ramp(4.72, 5.10, t)) : 0, me0 = me.all; stand(me, group, [at0[0], at0[1], at0[2]], 2.05, size); if (go && leap > 0) { me0.position.lerp(off.clone().set(lens.x, lens.y - 0.05, lens.z), leap); me0.position.y += Math.sin(leap * Math.PI) * 0.55; me0.scale.setScalar(Math.max(0.02, size * (1 - 0.93 * leap))); } me0.visible = true;
      const tap = clock < 0.6 ? hop(clock, 0, 0.36) : 0, p: Stance = { ...WORK, look: 0.18 + 0.06 * Math.sin(time * 0.5) }; if (leap < 0.01) p.hands = [p.hands[0], own(me, [base.x + 0.30, base.y + 0.50 - 0.09 * tap, base.z + 0.10])];
      me.pose(go && t < 1.05 ? between(p, { ...p, hip: [0, 0.52, 0], lean: 0.34, hands: [[-0.30, 0.52, 0.20], [0.30, 0.52, 0.20]], droop: 0.8 }, ramp(0, 0.35, t)) : go && t > 4.7 ? between({ ...p, hip: [0, 0.56, 0], lean: 0.2, hands: [[-0.42, 0.95, -0.1], [0.42, 0.95, -0.1]] }, p, ramp(5.15, 5.7, t)) : p, time);
    }, drop() { document.documentElement.removeAttribute('data-inside'); },
  }; group.add(ray.one); return room;
}

const WAIT: Stance = { ...STAND, hands: [[-0.10, 0.66, 0.17], [0.10, 0.64, 0.18]], elbow: [0.9, 0.9], look: 0.18, nod: 0.10, droop: 0.66, wind: [0, 0, 0.06] };
/** 連絡先：高いくぼみの、赤い電話の番。ボタンを指すと、手紙の筒が、ガラスの管を走っていく。彩蛋は、その電話 */
export function hotline({ me: [me], looks, edge }: Stock): Room {
  const group = new Group(), line = phone(looks), tube = pipe(looks, -14, 2.35), board = pyramid(edge), top = new Vector3(4.72, -1.30, -1.55), ear = new Vector3(), rest = new Vector3(0, 0.232, 0); line.all.position.copy(top); line.all.scale.setScalar(2.15); line.all.rotation.y = 0.22; tube.all.position.set(0, -3.50, -0.24); group.add(line.all, board.all); const pipes = new Group(); pipes.add(tube.all); let [run, was] = [9, false]; const cable: Mesh = line.receiver;
  const room: Room = {
    group, egg: 'hotline', spot: new Vector3(4.72, -0.95, -1.3), r: 0.62, mouth: new Vector3(5.25, 0.80, -1.6),
    tick({ time, dt, wall, at, look, calm, slim }) {
      ride(group, wall, 'cave', -3.65); if (pipes.parent !== group.parent && group.parent) group.parent.add(pipes); const z = wall.height('pipe'); pipes.visible = !slim && group.visible && z > -30; pipes.position.z = z + 0.62; run += dt; if (link.call && !was && run > 1.1) run = 0; was = link.call; const go2 = run < 1.0; tube.capsule.visible = go2 || calm; tube.capsule.position.x = calm ? -5.2 : 2.2 - 13.5 * slam(run, 0.02, 0.78); tube.capsule.rotation.x = run * 9;
      const t = at('hotline'), go = t >= 0, ring = go ? span(t, 0, 0.75, 0.08) : look('hotline') * 0.5, hold = go ? ramp(0.75, 1.20, t) * (1 - ramp(5.15, 5.60, t)) : 0; line.all.rotation.z = ring * 0.05 * Math.sin(time * 62);
      stand(me, group, [6.86, -3.9, -1.55], 2.30 - 0.25 * hold, 1.72); const breathe = Math.sin(time * 0.6), p: Stance = { ...WAIT, look: 0.18 + 0.10 * Math.sin(time * 0.37) + (go2 ? 0.55 * hop(run, 0, 1) : 0), nod: 0.10 + 0.02 * breathe }; if (!go) { me.pose(p, time); cable.position.copy(rest); cable.rotation.set(0, 0, 0); board.all.visible = false; return; }
      // 受話器を取ると、くぼみの上から、逆さの三角が下りてくる
      me.head.updateWorldMatrix(true, false); ear.set(0.285, -0.055, -0.045).applyMatrix4(me.head.matrixWorld); const grip = own(me, ear); me.pose(between(between(p, { ...p, hands: [p.hands[0], own(me, line.all.localToWorld(new Vector3(0, 0.27, 0.03)))], lean: 0.22, look: 0.42, nod: 0.12, elbow: [0.9, 0.4] }, ramp(0.35, 0.72, t) * (1 - ramp(5.6, 5.95, t))), { ...p, hands: [p.hands[0], grip], elbow: [0.9, 0.9], look: 0.12, nod: -0.20, tip: 0.10, droop: 0.30 }, hold), time);
      me.head.updateWorldMatrix(true, false); ear.set(0.262, -0.045, -0.020).applyMatrix4(me.head.matrixWorld); line.all.worldToLocal(ear); cable.position.copy(rest).lerp(ear, hold); cable.rotation.set(0.2 * hold, 1.2 * hold, 1.35 * hold); cable.scale.setScalar(1 - 0.12 * hold);
      const down = ramp(0.95, 2.0, t) * (1 - slam(t, 5.0, 5.7)); board.all.visible = down > 0.01; board.all.position.set(5.25, 6.4 - 3.75 * down + 0.03 * Math.sin(time * 2.1), -2.0); board.all.rotation.y = 0.16 * Math.sin(time * 0.5); board.all.scale.setScalar(1.05); board.cap.position.y = 0.03 + 0.03 * Math.sin(time * 3.3);
    },
    hide() { pipes.visible = false; }, drop() { pipes.removeFromParent(); },
  }; return room;
}

const GAZE: Stance = { ...STAND, hands: [[-0.25, 0.62, 0.02], [0.25, 0.62, 0.02]], nod: -0.42, droop: 0.72, wind: [0.42, 0.10, 0.12], lean: -0.04 };
/** お礼：白い所に浮いた、逆さの三角を見上げる。彩蛋は、その三角（世界が、さかさまになる） */
export function blank({ me: [, me], edge }: Stock): Room {
  const group = new Group(), board = pyramid(edge), hub = new Vector3(3.9, 0.2, 0), turn = (one: { rotation: { z: number }; position: Vector3 }, a: number) => { one.rotation.z = a; one.position.x = hub.x - hub.x * Math.cos(a) + hub.y * Math.sin(a); one.position.y = hub.y - hub.x * Math.sin(a) - hub.y * Math.cos(a); }; board.all.scale.setScalar(1.95); group.add(board.all);
  return {
    group, egg: 'board', spot: new Vector3(3.9, 1.95, -6), r: 1.5, mouth: new Vector3(3.9, 0.30, -3),
    tick({ time, wall, at, look }) {
      const t = at('board'), a = t < 0 ? 0 : Math.PI * (slam(t, 0.25, 1.35) - slam(t, 4.45, 5.45)); ride(group, wall, 'stand', 0.35); turn(group, a); turn(wall.mesh, a); board.all.position.set(3.9, 1.95 + 0.07 * Math.sin(time * 0.7), -6); board.all.rotation.y = 0.12 + time * 0.05; board.cap.position.y = 0.035 + 0.03 * Math.sin(time * 1.1) + 0.05 * look('board');
      for (let i = 0; i < wall.slabs.length; i++) if (wall.slabs[i].of === null) wall.float(i, Math.sin(time * 0.17 + i * 1.7) * 0.18, Math.sin(time * 0.23 + i * 2.9) * 0.22);
      stand(me, group, [3.9, -3.0, -0.95], 0.16, 1.24); me.pose({ ...GAZE, look: 0.06 * Math.sin(time * 0.4), droop: 0.72 - (t > 0 ? 0.5 * span(t, 0.4, 5.2, 0.4) : 0), nod: -0.42 + 0.03 * Math.sin(time * 0.5) }, time);
    },
  };
}
