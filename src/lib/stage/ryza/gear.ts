import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, OctahedronGeometry, type ShaderMaterial, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { grid, part, weld } from '../forge';
import { dice, mix } from '../maths';
import { type Air, cast, paint, pens } from './gouache';
import { ball, BARK, BLUE, box, COPPER, CREAM, GEM, GOLD, hue as colors, LEATHER, NAVY, ring, rod, spun, strap, YELLOW } from './things';

/** 真上から見る、机の上のもの。on：指している強さ（0〜1）。どれも、だいたい 1 の大きさ */
export interface Thing { all: Group; tick(on: number, time: number): void }
type Make = (sky: Air) => Thing;
const steel = '#a9b8c8';

/** 麦わら帽子：自己紹介 */
const hat: Make = sky => {
  const draw = pens(sky, { grain: 7, rag: 0.16, thick: 0.0011 }), all = new Group(), straw = (r: number) => (Math.floor(r * 46) % 2 ? '#edca80' : '#dcae5c');
  const brim = grid((u, v) => { const a = u * Math.PI * 2, r = mix(0.205, 0.485 + 0.014 * Math.sin(a * 5 + 1), v); return [Math.cos(a) * r, 0.030 + 0.026 * Math.sin(a * 3 + 0.6) * v * v, Math.sin(a) * r]; }, 80, 14, (_, v) => (v > 0.93 ? '#c4914a' : straw(v * 0.42)));
  const crown = spun([[0.222, 0.028], [0.216, 0.080], [0.206, 0.135], [0.178, 0.178], [0.120, 0.198], [0.050, 0.203], [0.001, 0.203]], (x, _, z) => colors(straw(Math.hypot(x, z) + 0.08)), 48);
  const band = weld([spun([[0.225, 0.034], [0.224, 0.062], [0.219, 0.092], [0.214, 0.100]], NAVY, 48), spun([[0.227, 0.052], [0.2262, 0.062]], BLUE, 48)]);
  const bow = weld([...[0.9, -0.9].map((a, i) => part(new SphereGeometry(0.075, 16, 10), i ? NAVY : NAVY, { at: [0.255 + 0.055 * Math.cos(a), 0.085, 0.095 * Math.sin(a) - 0.02], size: [0.95, 0.34, 1.25], turn: [0, a * 0.7, 0] })), ball([0.232, 0.092, -0.02], 0.034, BLUE, [1, 0.8, 1])]), tails = weld([strap([[0.235, 0.080, 0.01], [0.330, 0.062, 0.085], [0.440, 0.056, 0.120], [0.545, 0.018, 0.200]], 0.070, NAVY, BLUE), strap([[0.235, 0.080, -0.01], [0.300, 0.066, 0.160], [0.330, 0.058, 0.300], [0.390, 0.024, 0.440]], 0.070, NAVY, BLUE)].map(one => part(one, (x: number) => colors(x > 0.50 ? COPPER : NAVY))));
  for (const one of [brim, crown, band, bow]) all.add(draw(one)); const flat = new Mesh(tails, paint(sky, { grain: 9, rag: 0.14, thin: true })); all.add(flat, pens(sky, { thin: false, thick: 0.0010 })(tails).children[1]); return { all, tick: (on, time) => { all.rotation.y = 0.10 * on * Math.sin(time * 1.6) - 0.12 * on; } };
};

/** 留め金の付いた日記：自問自答 */
const diary: Make = sky => {
  const draw = pens(sky, { grain: 6, rag: 0.16, thick: 0.0011 }), all = new Group(), lid = new Group(), [w, h] = [0.66, 0.88], cover = '#3459ad';
  const corner = (x: number, z: number) => [box([x, 0.018, z], [0.105, 0.040, 0.105], GOLD), ball([x, 0.040, z], 0.018, COPPER, [1, 0.6, 1], 10)];
  all.add(draw(weld([box([0, 0.014, 0], [w, 0.028, h], cover), box([0.012, 0.068, 0], [w - 0.05, 0.085, h - 0.05], '#fff4d8'), ...[0, 1, 2, 3].map(i => box([0.014, 0.045 + i * 0.017, 0], [w - 0.046, 0.003, h - 0.046], '#dcc69a')), rod([-w / 2 + 0.01, 0.062, -h / 2], [-w / 2 + 0.01, 0.062, h / 2], 0.060, '#27407f', 0.060, 16), ...[-0.3, 0, 0.3].map(z => ring([-w / 2 + 0.01, 0.062, z], 0.061, 0.008, GOLD, [0, 0, 0]))])), draw(part(strap([[0.05, 0.030, h / 2 - 0.04], [0.06, 0.026, h / 2 + 0.05], [0.03, 0.014, h / 2 + 0.16]], 0.060, YELLOW), YELLOW)));
  lid.position.set(-w / 2, 0.118, 0); lid.add(draw(weld([box([w / 2, 0.010, 0], [w, 0.026, h], cover), box([w / 2, 0.024, 0], [w - 0.13, 0.006, h - 0.13], '#3f69c4'), ...[[0.05, -h / 2 + 0.05], [w - 0.05, -h / 2 + 0.05], [w - 0.05, h / 2 - 0.05], [0.05, h / 2 - 0.05]].flatMap(([x, z]) => corner(x, z)), ring([w / 2, 0.030, -0.02], 0.150, 0.011, GOLD), ring([w / 2, 0.030, -0.02], 0.105, 0.006, GOLD), ball([w / 2, 0.034, -0.02], 0.052, GEM, [1, 0.6, 1.15]), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return ball([w / 2 + Math.cos(a) * 0.128, 0.032, -0.02 + Math.sin(a) * 0.128], 0.012, CREAM, [1, 0.6, 1], 8); }), box([w - 0.05, 0.034, -0.02], [0.17, 0.016, 0.090], LEATHER), box([w - 0.015, 0.048, -0.02], [0.060, 0.020, 0.110], GOLD), ball([w - 0.015, 0.062, -0.02], 0.014, NAVY, [1, 0.5, 1], 10)])));
  all.add(lid); all.rotation.y = 0.16; return { all, tick: on => { lid.rotation.z = 0.62 * on; } };
};

/** 懐中時計：プレイ履歴。針は、いまの時刻を指す */
const watch: Make = sky => {
  const draw = pens(sky, { grain: 6, rag: 0.14, thick: 0.0011 }), all = new Group(), lid = new Group(), hand = (long: number, w: number) => { const one = new Group(); one.add(new Mesh(weld([box([0, 0, -long / 2], [w, 0.008, long], NAVY), part(new OctahedronGeometry(w * 1.35), NAVY, { at: [0, 0, -long], size: [1, 0.3, 1.7] }), ball([0, 0, 0], w * 1.3, GOLD, [1, 0.4, 1], 10)]), paint(sky, { rag: 0.05 }))); return one; };
  const links = Array.from({ length: 17 }, (_, i): Vector3Tuple => { const t = i / 16; return [mix(0.02, 0.60, t) + 0.10 * Math.sin(t * 7), 0.022, -0.43 + 0.92 * t * t + 0.14 * Math.sin(t * 6.2)]; });
  all.add(draw(weld([spun([[0.001, 0.0], [0.300, 0.0], [0.345, 0.030], [0.340, 0.070], [0.315, 0.084], [0.292, 0.074]], GOLD, 56), part(new CylinderGeometry(0.296, 0.296, 0.012, 56), '#fff6dd', { at: [0, 0.062, 0] }), ring([0, 0.074, 0], 0.292, 0.012, COPPER), ring([0, 0.069, 0], 0.205, 0.0028, GOLD), rod([0, 0.040, -0.335], [0, 0.040, -0.395], 0.030, GOLD, 0.034), ring([0, 0.040, -0.430], 0.046, 0.011, GOLD), ...links.map((at, i) => part(new TorusGeometry(0.026, 0.0068, 6, 16).scale(1.35, 1, 1), GOLD, { at, turn: [i % 2 ? 0.5 : 1.45, 0, Math.sin(i * 0.8)] })), part(new OctahedronGeometry(0.075), GEM, { at: [0.665, 0.040, 0.530], size: [0.6, 0.45, 1.15], turn: [0, 0.4, 0] }), ring([0.625, 0.030, 0.445], 0.022, 0.007, GOLD)])));
  all.add(new Mesh(weld([...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, k = i % 3 ? 0.030 : 0.056; return box([Math.sin(a) * 0.246, 0.070, -Math.cos(a) * 0.246], [i % 3 ? 0.009 : 0.016, 0.004, k], NAVY, [0, -a, 0]); }), part(new CylinderGeometry(0.070, 0.070, 0.004, 30), BLUE, { at: [0, 0.071, 0.110] }), ball([0.018, 0.074, 0.096], 0.020, YELLOW, [1, 0.3, 1], 12), ...[[-0.030, 0.092], [-0.012, 0.136], [0.034, 0.130]].map(([x, z]) => ball([x, 0.074, z], 0.006, CREAM, [1, 0.4, 1], 6))]), paint(sky, { rag: 0.05 })));
  const [hour, minute, tick] = [hand(0.135, 0.016), hand(0.205, 0.011), hand(0.225, 0.004)]; hour.position.y = 0.084; minute.position.y = 0.092; tick.position.y = 0.099; all.add(hour, minute, tick);
  lid.position.set(-0.335, 0.045, 0); lid.add(draw(weld([spun([[0.001, -0.010], [0.330, -0.018], [0.340, -0.008], [0.310, 0.004], [0.200, 0.014], [0.001, 0.016]], '#e6b95a', 56), ring([0, 0.018, 0], 0.235, 0.006, COPPER), ring([0, 0.020, 0], 0.120, 0.007, COPPER, [Math.PI / 2, 0, 0.9], 4.6), part(new OctahedronGeometry(0.052), CREAM, { at: [0.018, 0.022, 0], size: [0.8, 0.3, 1.25] })]).translate(-0.335, 0, 0))); all.add(lid);
  const whole = new Group(); all.scale.setScalar(0.80); all.position.set(0.10, 0, -0.02); whole.add(all);
  return { all: whole, tick(on) { const now = new Date(), s = now.getSeconds(), m = now.getMinutes() + s / 60, h = now.getHours() % 12 + m / 60; hour.rotation.y = -h / 12 * Math.PI * 2; minute.rotation.y = -m / 60 * Math.PI * 2; tick.rotation.y = -s / 60 * Math.PI * 2; lid.rotation.z = -0.10 - 0.52 * on; } };
};

/** 道具を巻いた革：できること */
const tools: Make = sky => {
  const draw = pens(sky, { grain: 6, rag: 0.18, thick: 0.0011 }), all = new Group(), kit: Group[] = [], put = (x: number, parts: Parameters<typeof weld>[0]) => { const one = new Group(); one.position.set(x, 0.034, 0); one.add(draw(weld(parts))); kit.push(one); all.add(one); };
  const hide = grid((u, v) => { const x = mix(-0.50, 0.50, u), z = mix(0.36, -0.24, v); return [x + 0.010 * Math.sin(v * 9), 0.012 + 0.006 * Math.sin(u * 14 + v * 3), z + 0.012 * Math.sin(u * 8)]; }, 30, 14, (u, v) => (u < 0.02 || u > 0.98 || v < 0.03 || v > 0.97 ? BARK : '#c4854c'));
  all.add(draw(hide), draw(weld([box([0, 0.040, 0.200], [0.96, 0.040, 0.300], LEATHER), box([0, 0.062, 0.062], [0.98, 0.010, 0.030], '#d79a5e'), ...[-0.29, -0.10, 0.10, 0.29].map(x => box([x, 0.062, 0.205], [0.010, 0.006, 0.290], '#e7bd84')), rod([0.545, 0.075, -0.25], [0.545, 0.075, 0.37], 0.070, '#b0713f', 0.070, 20), ring([0.545, 0.075, -0.255], 0.040, 0.010, BARK, [0, 0, 0]), ring([0.545, 0.075, 0.375], 0.040, 0.010, BARK, [0, 0, 0])])), draw(weld([part(strap([[0.56, 0.150, 0.06], [0.68, 0.060, 0.02], [0.80, 0.014, 0.10], [0.92, 0.012, 0.06]], 0.050, NAVY, BLUE), NAVY), ball([0.56, 0.150, 0.06], 0.030, GOLD, [1, 0.5, 1], 12)])));
  put(-0.385, [rod([0, 0, 0.12], [0, 0, -0.26], 0.020, '#e2b06a', 0.024), rod([0, 0, -0.26], [0, 0, -0.31], 0.027, GOLD, 0.031), part(new ConeGeometry(0.036, 0.13, 14).rotateX(-Math.PI / 2), '#7a4a33', { at: [0, 0, -0.372] }), ball([0, 0, -0.41], 0.014, BLUE, [1, 1, 2.2], 8)]);
  put(-0.195, [rod([0, 0, 0.12], [0, 0, -0.27], 0.022, YELLOW, 0.022, 6), part(new ConeGeometry(0.022, 0.06, 6).rotateX(-Math.PI / 2), '#f6dcae', { at: [0, 0, -0.30] }), part(new ConeGeometry(0.009, 0.026, 6).rotateX(-Math.PI / 2), NAVY, { at: [0, 0, -0.330] })]);
  put(0.000, [...[-1, 1].flatMap(s => [ring([s * 0.040, 0, -0.300], 0.036, 0.011, GEM), rod([s * 0.024, 0, -0.262], [-s * 0.010, 0, 0.06], 0.012, steel, 0.006)]), ball([0, 0.006, -0.18], 0.013, GOLD, [1, 1, 1], 8)]);
  put(0.195, [rod([0, 0, 0.12], [0, 0, -0.24], 0.018, BARK, 0.020), ball([0, 0.004, -0.300], 0.058, steel, [0.9, 0.42, 1.25]), ball([0, 0.022, -0.300], 0.040, '#6c7f93', [0.9, 0.3, 1.25])]);
  put(0.385, [rod([0, 0, 0.12], [0, 0, -0.20], 0.024, '#d2935a', 0.024), rod([0, 0, -0.20], [0, 0, -0.23], 0.028, GOLD), part(new BoxGeometry(0.052, 0.008, 0.19), steel, { at: [0, 0, -0.325] }), part(new ConeGeometry(0.037, 0.07, 4).rotateX(-Math.PI / 2).rotateZ(0.785), steel, { at: [0, 0, -0.450], size: [1, 0.16, 1] })]);
  all.rotation.y = -0.10; return { all, tick(on, time) { kit.forEach((one, i) => { one.position.z = -on * (0.045 + 0.030 * Math.sin(i * 2.3)) + 0.004 * on * Math.sin(time * 3 + i); one.rotation.y = 0.05 * on * Math.sin(i * 1.7 + 1); }); } };
};

export const THINGS: Make[] = [hat, diary, watch, tools].map(make => sky => { const one = make(sky); cast(one.all); return one; });

/** とげとげの栗の実：海のものに見えて、海のものではない */
export function burr(sky: Air, skin: ShaderMaterial | null = null) {
  const core = new IcosahedronGeometry(1, 2), at = core.getAttribute('position'), seen = new Set<string>(), spikes = [ball([0, 0, 0], 0.115, '#7a4b2c')];
  for (let i = 0; i < at.count; i++) { const v: Vector3Tuple = [at.getX(i), at.getY(i), at.getZ(i)], key = v.map(n => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); const long = 0.185 + 0.045 * dice(i, 2, 9); spikes.push(rod([v[0] * 0.10, v[1] * 0.10, v[2] * 0.10], [v[0] * long, v[1] * long, v[2] * long], 0.017, dice(i, 3) > 0.4 ? '#8d6a34' : '#a98a44', 0.001, 5)); }
  const shape = weld(spikes); return skin ? new Mesh(shape, skin) : cast(pens(sky, { grain: 8, rag: 0.2, thick: 0.0011 })(shape), -0.19);
}

/** 作品ごとの、ひとつまみの材料：水晶・かぶと・弾・積み木・星のびん。どれも、だいたい 1 の大きさ */
export const INGREDIENTS: (() => ReturnType<typeof weld>)[] = [
  () => weld([[0, 0.02, 0, 0.17, 0.44, 0], [-0.17, -0.10, 0.06, 0.11, 0.28, 0.42], [0.18, -0.08, 0.04, 0.12, 0.30, -0.40], [0.05, -0.20, 0.14, 0.09, 0.19, -0.12]].map(([x, y, z, r, h, a], i) => part(new CylinderGeometry(r * 0.001, r, h * 0.62, 6).translate(0, h * 0.31, 0), i % 2 ? '#9fe0f7' : '#6db7f2', { at: [x, y, z], turn: [0, 0.3 * i, a] })).concat([[0, 0.02, 0, 0.17, 0.44, 0], [-0.17, -0.10, 0.06, 0.11, 0.28, 0.42], [0.18, -0.08, 0.04, 0.12, 0.30, -0.40], [0.05, -0.20, 0.14, 0.09, 0.19, -0.12]].map(([x, y, z, r, h, a], i) => part(new CylinderGeometry(r, r * 0.7, h * 0.66, 6).translate(0, -h * 0.33, 0), i % 2 ? '#6db7f2' : '#3f7fdc', { at: [x, y, z], turn: [0, 0.3 * i, a] })))),
  () => weld([part(new SphereGeometry(0.30, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), steel, { at: [0, 0.02, 0], size: [0.95, 1.08, 1.05] }), box([0, -0.10, 0.02], [0.56, 0.10, 0.56], steel), box([0, -0.02, 0.29], [0.40, 0.055, 0.06], NAVY), box([0, -0.14, 0.31], [0.055, 0.24, 0.05], GOLD), ring([0, 0.055, 0], 0.300, 0.018, GOLD), ...[0, 1, 2, 3, 4].map(i => ball([0, 0.36 - i * i * 0.012, 0.10 - i * 0.10], 0.072, GEM, [0.55, 1.1, 1])), ...[-1, 1].map(s => ball([s * 0.285, 0.02, 0.02], 0.045, GOLD, [0.5, 1, 1], 10))]),
  () => weld([spun([[0.001, -0.36], [0.150, -0.36], [0.168, -0.34], [0.150, -0.30], [0.150, 0.06], [0.118, 0.12]], GOLD, 26), spun([[0.118, 0.11], [0.112, 0.20], [0.082, 0.31], [0.036, 0.39], [0.001, 0.41]], COPPER, 26), ring([0, -0.05, 0], 0.152, 0.010, '#a9732c'), ring([0, -0.27, 0], 0.152, 0.010, '#a9732c')]).rotateZ(-0.5).rotateX(0.3),
  () => weld([[-0.13, -0.19, 0.02, '#4a7fe0'], [0.15, -0.19, -0.02, '#f0b93c'], [0.01, 0.07, 0, '#e2604a']].flatMap(([x, y, z, color], i) => [part(new BoxGeometry(0.26, 0.26, 0.26), color as string, { at: [x as number, y as number, z as number], turn: [0, 0.35 - i * 0.4, 0] }), part(new CylinderGeometry(0.06, 0.06, 0.05, 16), color as string, { at: [x as number, (y as number) + 0.145, z as number] })])),
  () => weld([spun([[0.001, -0.34], [0.180, -0.34], [0.235, -0.24], [0.225, -0.04], [0.130, 0.10], [0.090, 0.16], [0.105, 0.20], [0.080, 0.21]], '#bfe6ef', 32), part(new CylinderGeometry(0.080, 0.070, 0.12, 18), '#b98450', { at: [0, 0.255, 0] }), ring([0, 0.13, 0], 0.100, 0.014, GOLD), ...[[-0.07, -0.20, 0.20], [0.09, -0.12, 0.20], [0.00, -0.02, 0.17]].map(([x, y, z], i) => part(new OctahedronGeometry(0.052 + 0.012 * (i % 2)), YELLOW, { at: [x, y, z], size: [1, 1.25, 0.5], turn: [0, 0, i * 0.5] }))]),
];
