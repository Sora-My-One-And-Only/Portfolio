import { BoxGeometry, type CanvasTexture, CircleGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, Scene, SphereGeometry } from 'three';
import { part, rock, weld } from '../forge';
import { dice } from '../maths';
import { ground, ink, look } from './ink';
import { papers } from './scraps';
import { ease, recruit, type Barracks } from './soldier';
import { across, type Frame, type Moment } from './view';

/** お礼：日の出。丘の上に、うさぎが旗を立てる */
export function dawn(kit: Barracks, badge: CanvasTexture) {
  const scene = new Scene(), sky = ground(), flat = look({ flat: true }), hill = new Group(), hero = recruit(kit, { wind: 0.8 }), stance = ease(), leaf = papers(badge, 64);
  const mound = weld([part(new SphereGeometry(1, 96, 48), ink('shell', -0.9), { size: [15, 5.4, 6], at: [2, -5.4, 0] }), part(new SphereGeometry(1, 96, 48), ink('shell', -0.7), { size: [16, 3.6, 5], at: [-14, -5.4, -4] }), ...Array.from({ length: 46 }, (_, i) => { const x = -11 + 24 * dice(i, 1), k = 0.10 + 0.30 * dice(i, 2) ** 2; return part(rock(i, 0, 0.7), ink('steel', -0.34), { at: [2 + x * 0.6, -5.4 + 5.4 * Math.sqrt(Math.max(0, 1 - (x * 0.6 / 15) ** 2 - 0.16)), 2.4 + 0.6 * dice(i, 3)], turn: [0, i, 0], size: [k * 1.5, k, k] }); })]);
  const sun = new Mesh(part(new CircleGeometry(3.0, 72), ink('mark')), look({ paint: 'c = vec3(1.0, 0.965, 0.80);' }));
  // 旗：竿と、風になびく布
  const pole = weld([part(new CylinderGeometry(0.045, 0.055, 6.4, 10), ink('shell'), { at: [0, 3.0, 0] }), part(new SphereGeometry(0.13, 16, 12), ink('mark'), { at: [0, 6.25, 0] })]), up = { value: 0 };
  const cloth = new Mesh(part(new PlaneGeometry(3.5, 2.1, 40, 20).translate(1.80, 0, 0), ink('mark', 0.1)), look({ both: true, uniforms: { badge: { value: badge } }, head: 'uniform sampler2D badge;', move: 'float f = uv.x, a = f * 6.2 - time * 4.2 + uv.y * 0.9; p.z += sin(a) * 0.24 * f; p.y += (sin(a * 0.5) * 0.12 - 0.10 * f) * f; n = normalize(vec3(-cos(a) * 0.62 * (0.25 + f), 0.12, 1.0));', paint: 'vec2 q = (vUv - 0.5) * vec2(3.5, 2.1) / 1.72 + 0.5; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && texture2D(badge, q).a > 0.5) c = inks[0]; if (vUv.y < 0.085 || vUv.y > 0.915) c = inks[0];' })); cloth.frustumCulled = false;
  const staff = new Group(); staff.add(new Mesh(pole, flat), cloth);
  // 丘の下で、ほかの兵士たちも、並んで敬礼する
  const crowd = [0, 1, 2, 3].map(i => { const one = recruit(kit, { wind: 0.8 }); one.all.scale.setScalar(1.35 + 0.1 * (i % 2)); hill.add(one.all); return { one, stance: ease() }; });
  hero.all.scale.setScalar(3.3); hill.add(new Mesh(mound, look({ flat: true, paint: 'if (kind == 0) c = inks[0];' })), hero.all, staff); scene.add(sky.sheet, sun, hill, leaf.one); void BoxGeometry;
  return {
    scene, ground: sky, staff,
    cheer() { if (leaf.busy) return false; leaf.drop(hill.position.x - 1, 6.6, 1, 7); return true; },
    /** t：旗を上げ始めてからの秒（始まっていなければ -1） */
    tick({ dt, time, calm, rise }: Moment, { aspect, slim }: Frame, near: number, t: number) {
      const x = slim ? -0.45 : across(0.665, aspect), on = t < 0 ? 0 : Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (6.4 - t) / 0.6)), climb = t < 0 ? 0 : Math.min(1, t / 1.6);
      hill.position.set(x, slim ? -3.0 : -2.35, 0); hill.scale.setScalar(slim ? 0.66 : 1); sun.position.set(x * 1.55, slim ? -1.9 : -0.9, -12); sky.aim.set(slim ? 0.42 : 0.665, (slim ? 0.38 : 0.44) + rise, 0);
      hero.all.position.set(-0.2, 0, 1.0); hero.all.rotation.y = -0.18; stance.salute = on; stance.raise = 0.55; stance.turn = -0.14 + 0.10 * on; stance.nod = 0.5 * near * (1 - on); hero.pose(stance, time);
      staff.position.set(1.02, 0, 0.9); staff.rotation.z = -0.05 + 0.012 * Math.sin(time * 1.1); up.value += ((t < 0 ? 4.55 : 2.2 + 2.95 * climb) - up.value) * (calm ? 1 : 1 - Math.exp(-dt * 9)); cloth.position.y = up.value;
      crowd.forEach(({ one, stance: own }, i) => { one.all.position.set([-5.4, -4.3, 3.1, 4.25][i], [-0.36, -0.22, -0.10, -0.20][i], 1.4); own.salute = t < 0 ? 0 : Math.min(1, Math.max(0, (t - 0.5 - i * 0.14) / 0.3)) * Math.min(1, Math.max(0, (6.4 - t) / 0.6)); own.turn = i < 2 ? 0.35 : -0.35; own.hop = t > 2 && t < 5.6 ? Math.abs(Math.sin((t + i * 0.21) * 5.2)) * 0.5 : 0; one.pose(own, time + i); });
      leaf.tick(dt, aspect * 11, 1.5);
    },
  };
}
