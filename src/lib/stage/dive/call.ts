import { BoxGeometry, type CanvasTexture, CylinderGeometry, Group, Mesh, PlaneGeometry, Scene, SphereGeometry } from 'three';
import { clay } from '../clay';
import { part, weld } from '../forge';
import { ground, ink, look } from './ink';
import { chip, plain } from './parts';
import { ease, recruit, type Barracks } from './soldier';
import { across, type Frame, type Moment } from './view';

/** 連絡先：募集の海報。うさぎの兵士が、こちらを指さしている */
export async function call(kit: Barracks, badge: CanvasTexture, rest: () => Promise<void>) {
  const scene = new Scene(), sky = ground(), one = recruit(kit, { wind: 0.65 }), stance = ease(), hold = new Group(), point = new Group();
  // 指さす腕：肩から、こちらへ、まっすぐ
  const [SUIT, HULL] = [ink('steel', -0.32), ink('shell')], soft = look();
  const [GLOVE, TIP] = [ink('mark', -0.06), ink('mark', 0.62)];
  const sleeve = plain(await clay([{ a: [-0.172, 0.418, 0.02], b: [-0.268, 0.330, 0.13], r: 0.056, color: SUIT }, { a: [-0.268, 0.330, 0.13], b: [-0.212, 0.346, 0.29], r: 0.054, r2: 0.052, color: SUIT }], 0.012, rest));
  const guard = plain(await clay([{ a: [-0.214, 0.346, 0.28], b: [-0.194, 0.360, 0.385], r: 0.064, r2: 0.078, color: HULL }], 0.012, rest));
  // 手袋は黄色、こちらを指す指だけを明るくして、根もとに黒い輪を入れる（同じ色だと、指だと分からない）
  const hand = plain(await clay([{ a: [-0.186, 0.368, 0.460], r: 0.090, size: [1, 0.96, 0.92], color: GLOVE }, ...[0, 1, 2].map(i => ({ a: [-0.196 + i * 0.044, 0.306 - 0.004 * i, 0.510] as [number, number, number], r: 0.035, color: GLOVE, k: 0.010 }))], 0.011, rest));
  const finger = plain(await clay([{ a: [-0.226, 0.392, 0.50], b: [-0.292, 0.372, 0.70], r: 0.042, r2: 0.037, color: TIP }, { a: [-0.112, 0.406, 0.46], b: [-0.106, 0.470, 0.485], r: 0.033, color: TIP }], 0.010, rest));
  const cuff = part(new CylinderGeometry(0.049, 0.049, 0.018, 24), ink('shell', -1), { at: [-0.236, 0.389, 0.535], turn: [1.50, 0, 0.31] });
  point.add(new Mesh(sleeve, soft), new Mesh(guard, soft), new Mesh(hand, soft), new Mesh(finger, soft), new Mesh(cuff, soft));
  hold.add(one.all, point); scene.add(sky.sheet, hold);
  // 足もとの、助けを呼ぶ玉。上へ、赤い光が立つ
  const orb = new Group(); orb.add(new Mesh(part(new SphereGeometry(0.42, 24, 16), ink('shell')), soft), new Mesh(weld([part(new CylinderGeometry(0.44, 0.44, 0.10, 12), ink('mark')), ...[0, 1, 2].map(i => part(new BoxGeometry(0.10, 0.5, 0.10), ink('steel'), { at: [Math.cos(i * 2.1) * 0.36, -0.22, Math.sin(i * 2.1) * 0.36] }))]), look({ flat: true })));
  const beam = new Mesh(part(new CylinderGeometry(1, 1, 30, 24, 1, true).translate(0, 15, 0), ink('mark')), look({ paint: 'c = abs(n.x) < 0.42 ? vec3(1.0, 0.92, 0.86) : vec3(0.86, 0.17, 0.09);' })); scene.add(beam);
  // 頭の上へ落ちてくる、補給の箱。上に、かぶとが 1 つ残る
  const crate = new Group(), lone = new Group(), flat = look({ flat: true });
  crate.add(new Mesh(weld([part(chip(6.4, 7.4, 4.2, 0.9), ink('shell')), part(chip(6.7, 0.7, 4.5, 0.2), ink('steel'), { at: [0, -2.9, 0] }), part(chip(4.6, 0.9, 3.4, 0.3), ink('shell', -0.3), { at: [0, -4.1, 0] }), ...[-1, 1].map(s => part(chip(0.7, 6.2, 0.2, 0.25), ink('steel', 0.1), { at: [s * 2.6, 0.3, 2.15] })), ...[0, 1, 2, 3, 4, 5].map(i => part(chip(0.42, 0.9, 0.12, 0.05), ink(i % 2 ? 'shell' : 'mark', i % 2 ? -0.6 : 0), { at: [-1.62 + i * 0.65, -1.7, 2.14], turn: [0, 0, -0.5] }))]), flat),
    new Mesh(part(new PlaneGeometry(2.7, 2.7), ink('fur', 0.4), { at: [0, 0.95, 2.13] }), look({ uniforms: { badge: { value: badge } }, head: 'uniform sampler2D badge;', paint: 'if (texture2D(badge, vUv).a < 0.5) discard;' })), lone);
  lone.add(new Mesh(kit.helmet, soft), new Mesh(kit.crest, soft)); lone.scale.setScalar(6.4); scene.add(crate);
  let near = 0;
  return {
    scene, ground: sky, one, hold,
    /** look：指されている（0〜1）。crush：上から押しつぶされる・away：もういない・salute：敬礼（0〜1）。red：赤い光の太さ・crate：箱の高さ（1 は画面の上、0 は着いた）・spin：残ったかぶとの揺れ */
    tick({ dt, time, calm, rise }: Moment, { aspect, slim }: Frame, act: { look: number; crush: number; away: boolean; salute: number; red: number; slide: number; crate: number; spin: number }) {
      const x = slim ? 0.2 : across(0.735, aspect), size = slim ? 6.6 : 8.9; near += (act.look - near) * (calm ? 1 : 1 - Math.exp(-dt * 8));
      hold.visible = !act.away; hold.position.set(x + act.slide * 9, slim ? -5.6 : -6.25, -1.5); hold.scale.set(size * (1 + 0.55 * act.crush), size * (1 - 0.86 * act.crush), size); hold.rotation.y = 0.10; if (act.crush > 0) hold.position.y -= act.crush * 1.2;
      stance.salute = act.salute; stance.turn = -0.05 + 0.03 * Math.sin(time * 0.6); stance.nod = 0.25 + 0.5 * near; stance.raise = 0; one.pose(stance, time);
      // 指さす間は、ふつうの右腕を隠す
      const aim = act.salute < 0.5; one.arms[0].visible = !aim; point.visible = aim; point.position.set(0, 0.006 * Math.sin(time * 1.9), 0.035 * near + 0.012 * Math.sin(time * 1.3)); point.rotation.x = 0.03 * near;
      beam.visible = act.red > 0.001; beam.position.set(x, -14, -3); beam.scale.set(0.30 * act.red, 1, 0.30 * act.red);
      crate.visible = act.crate < 1; crate.position.set(x, (slim ? -2.6 : -1.5) + act.crate * 15, 3); crate.scale.setScalar(slim ? 0.62 : 0.86); lone.position.set(0, 3.45 + 1.6 * act.spin, 0); lone.rotation.set(0.2 * act.spin, 1.4 + act.spin * 7, 0.34 * act.spin * Math.cos(act.spin * 16));
      sky.aim.set(slim ? 0.5 : 0.735, (slim ? 0.42 : 0.60) + rise, 0);
    },
  };
}
