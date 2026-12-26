import { BoxGeometry, Group, Vector3 } from 'three';
import { part, weld } from '../forge';
import { mix } from '../maths';
import type { Body } from './crew';
import { solid, tone, water } from './paint';
import { type Cue, lake, palm, type Panel, type Rest, type Shot, skyline, studio } from './studio';

const NEAR: Shot = { eye: [0.05, 0.18, 6.4], at: [0.02, 0.18, 0], wide: 1.06, high: 1.30 }, FLAT: Shot = { eye: [0.05, 0.10, 6.4], at: [0.02, 0.10, 0], wide: 1.5, high: 1.12 };

/** 海辺の 2 羽の、肩を寄せた写真。めがねに、椰子が流れていく。連絡先の章では、電話をかけている */
export async function duo(rest: Rest, pal: Body, lady: Body): Promise<Panel & { photo(aspect: number): void; back(): void }> {
  const set = studio({ sun: [0.80, 0.16, 0.10], key: [-0.50, 0.55, 0.67], back: [0.70, 0.30, -0.65] }), { scene } = set, group = new Group();
  lady.root.position.set(-0.44, 0.02, 0.10); lady.root.rotation.y = 0.24; pal.root.position.set(0.52, 0.12, -0.32); pal.root.rotation.y = -0.30; group.add(lady.root, pal.root); scene.add(group, lake(water(), -2.6)); await rest();
  const phone = solid(weld([part(new BoxGeometry(0.17, 0.34, 0.035), '#ff8a4c'), part(new BoxGeometry(0.145, 0.29, 0.01), '#2a0d40', { at: [0, 0, 0.02] })]), tone('GLOSS', { gloss: 0.5 })); scene.add(phone);
  const trees = [[-3.6, -9, 1, 6.2, 1.2], [4.4, -12, 2, 7.2, -1.1], [-7.4, -16, 3, 7, 0.8], [8.6, -15, 5, 6.6, 0.9]].map(([x, z, seed, tall, lean]) => { const one = palm(seed, { tall, lean, dark: 0.30 }); one.all.position.set(x, -2.9, z); scene.add(one.all); return one; }), city = skyline(5, 16, 34, [3, 9], 1.5); city.position.set(4, -3, -48); scene.add(city);
  let call = 0; const at = new Vector3();
  const pose = ({ time, dt, hot, px, py, stop }: Cue) => {
    call += ((stop === 4 ? 1 : 0) - call) * Math.min(1, dt * 4); const breath = Math.sin(time * 1.5) * 0.012, turn = mix(0.10, 0.22, hot);
    lady.root.position.y = 0.02 + breath; pal.root.position.y = 0.12 + Math.sin(time * 1.5 + 0.9) * 0.012; lady.look(px * 0.34 + Math.sin(time * 0.47) * 0.10 - call * 0.10, -py * 0.16 + Math.sin(time * 0.61) * 0.03, turn + 0.03 * Math.sin(time * 0.8)); pal.look(px * 0.34 + Math.sin(time * 0.41 + 2) * 0.10 - 0.05 - call * 0.35, -py * 0.16 + 0.02, -turn - 0.02 * Math.sin(time * 0.7));
    // 指されると、片方のめがねを、指で少し下げる
    lady.shades.position.set(0, -0.055 * hot * (1 - call), 0.02 * hot); lady.shades.rotation.x = 0.20 * hot * (1 - call);
    lady.hand(0, mix(mix(-0.50, -0.27, hot), -0.66, call), mix(mix(-1.52, 0.02, hot), -0.08, call), mix(mix(0.20, 0.60, hot), 0.16, call), [-1, -0.5, 0.2]); lady.hand(1, 0.50, -1.5, 0.16); pal.hand(0, -0.52, -1.5, 0.20); pal.hand(1, 0.55, -1.48, 0.18); lady.wind(0.04, -0.05, time * 0.35, 0.05); pal.wind(0.05, -0.04, time * 0.35 + 1, 0.05);
    phone.visible = call > 0.35; if (phone.visible) { at.set(-0.62, 0.02, 0.16).applyMatrix4(lady.root.matrixWorld); phone.position.copy(at); phone.rotation.set(0.1, 1.2, 0.22); }
    trees.forEach(one => one.sway(time, 0.7));
  };
  return {
    studio: set, tick(cue) { pose(cue); set.aim(cue.aspect > 1.15 ? FLAT : NEAR, cue); },
    /** 免許証の写真：1 羽だけを、正面から */
    photo(aspect) { pal.root.visible = city.visible = false; trees.forEach(one => { one.all.visible = false; }); const cue: Cue = { time: 0, dt: 1, aspect, hot: 0, px: 0, py: 0, stop: 1, since: 0 }; pose(cue); lady.look(-0.24, 0, 0.02); lady.root.updateMatrixWorld(true); set.aim({ eye: [-0.42, 0.14, 6.2], at: [-0.42, 0.14, 0], wide: 0.80, high: 1.16 }, cue, 0); },
    back() { pal.root.visible = city.visible = true; trees.forEach(one => { one.all.visible = true; }); },
  };
}
