import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { grid } from '../forge';
import { dice, mix } from '../maths';
import type { Dress } from '../skins';
import { pole } from './camp';
import { height, STOPS } from './land';
import { stuff } from './look';
import { bit, fuse, solid } from './make';

const [BONE, IRON] = ['#e6d8b8', '#4c4743'];
/** 掲示板の、板の広さ（m。真ん中からの半分の幅と、下・上の高さ） */
export const PANEL = { half: 3.9, low: 0.5, high: 4.9 } as const;
/** 鳥の止まり木（板の真ん中を原点にした x・地面からの高さ・板からの張り出し） */
const PERCH = [3.05, PANEL.high - 0.70, 0.34] as const;
/** クエスト掲示板：太い丸太の柱に、板を渡し、骨で屋根を葺いてある。依頼書は、画面の部品が、この板の上に重なる */
export function board(wood: Dress) {
  const [x, z, y] = STOPS.board, all = new Group(), { half, low, high } = PANEL, grain = stuff({ dirt: 0.10, uniforms: { woodArt: { value: wood.art }, woodNor: { value: wood.nor } }, head: 'uniform sampler2D woodArt, woodNor;', paint: `vec2 q = vSpot.yx * vec2(0.70, 0.52) + vTint.b * 3.0; vec3 a = texture2D(woodArt, q).rgb * ${wood.gain.toFixed(3)}; vec2 b = texture2D(woodNor, q).xy * 2.0 - 1.0; if (n.z > 0.5) n = normalize(n + vec3(b.x, b.y, 0.0) * 0.9); base = a * vTint.r * vec3(1.05, 0.90, 0.72); gloss = 0.12; metal = 0.0;` });
  const planks = Array.from({ length: 11 }, (_, i) => { const h = (high - low) / 11, k = 0.62 + 0.34 * dice(i, 3), slip = (dice(i, 7) - 0.5) * 0.28; return bit(new BoxGeometry(half * 2 - 0.12 + slip, h - 0.022, 0.11), () => new Color().setRGB(k, 0, dice(i, 9)), { at: [slip * 0.5, low + h * (i + 0.5), (dice(i, 5) - 0.5) * 0.045] }); });
  const frame = fuse([
    ...[-1, 1].flatMap(s => [pole([s * (half + 0.16), -0.4, 0.05], [s * (half + 0.10), high + 0.85, 0.0], 0.21, '#6d4a2d', 0.17), ...[0.95, 4.25].flatMap(h => [0, 1, 2].map(i => bit(new TorusGeometry(0.215, 0.030, 6, 18).rotateX(Math.PI / 2), '#b3936a', { at: [s * (half + 0.13), h + i * 0.062, 0.03], turn: [0.1 * (i - 1), 0, 0] }))), bit(new ConeGeometry(0.13, 0.95, 6), BONE, { at: [s * (half + 0.42), high + 1.05, 0.05], turn: [0, 0, s * -0.95] }, 0.42), bit(new ConeGeometry(0.10, 0.7, 6), BONE, { at: [s * (half + 0.18), high + 1.22, 0.05], turn: [0, 0, s * -0.38] }, 0.42)]),
    pole([-half - 0.5, high + 0.12, 0.12], [half + 0.5, high + 0.16, 0.12], 0.135, '#6d4a2d', 0.125), pole([-half - 0.3, low - 0.10, 0.08], [half + 0.3, low - 0.12, 0.08], 0.11, '#6d4a2d', 0.10), pole([-half - 0.45, high + 0.62, 0.72], [half + 0.45, high + 0.60, 0.72], 0.075, '#7a5534', 0.07), pole([-half - 0.45, high + 0.98, -0.1], [half + 0.45, high + 0.98, -0.1], 0.085, '#7a5534', 0.08),
    ...[-0.86, -0.3, 0.3, 0.86].map(k => pole([k * half, high + 1.02, -0.2], [k * half, high + 0.56, 0.86], 0.05)), ...Array.from({ length: 22 }, (_, i) => bit(new SphereGeometry(0.030, 8, 6), IRON, { at: [(i % 2 ? 1 : -1) * (half - 0.22 - 0.05 * dice(i, 2)), low + 0.2 + Math.floor(i / 2) * 0.4, 0.065], size: [1, 1, 0.5] }, 0.6, 0.8)),
    // 右上に突き出した、鳥の止まり木
    pole([PERCH[0] - 0.05, PERCH[1] - 0.10, 0.02], [PERCH[0] + 0.02, PERCH[1] - 0.03, 0.62], 0.040, '#6d4a2d', 0.032), pole([PERCH[0] - 0.30, PERCH[1] - 0.045, 0.34], [PERCH[0] + 0.30, PERCH[1] - 0.035, 0.36], 0.032, '#7a5534', 0.028),
  ]);
  // 屋根の布と、軒につるした旗
  const roof = grid((u, v) => [(u - 0.5) * (half * 2 + 1.0), mix(high + 1.06, high + 0.60, v) - 0.05 * Math.sin(u * 25.1) ** 2 * v, mix(-0.55, 1.08, v)], 60, 10, () => '#ffffff'), skirt = grid((u, v) => [(u - 0.5) * (half * 2 + 1.0), high + 0.60 - 0.05 * Math.sin(u * 25.1) ** 2 - v * (0.62 + 0.16 * Math.abs(Math.sin(u * 25.1))), 1.08 + 0.03 * v], 120, 5, () => '#ffffff');
  const cloth = stuff({ side: DoubleSide, dirt: 0.12, sway: 'float loose = step(1.075, position.z) * uv.y; vec2 g = gust((modelMatrix * vec4(position, 1.0)).xz); p.z += loose * (0.10 * sin(time * 3.1 + position.x * 2.3 + wind.z) + 0.30 * abs(g.x)) * 0.6; p.x += loose * g.x * 0.22;', paint: `
    vec2 q = vec2(vUv.x * 14.0, vUv.y); float e = fwidth(q.x) + 0.004, zig = abs(fract(q.x) * 2.0 - 1.0); gloss = 0.05; metal = 0.0; vec3 red = vec3(0.40, 0.050, 0.026), cream = vec3(0.78, 0.63, 0.40); float d = q.y - 0.30 - 0.36 * zig; base = mix(red, cream, smoothstep(-0.05 - e, -0.05 + e, d + 0.05) - smoothstep(-e, e, d - 0.08)); base = mix(base, vec3(0.055, 0.035, 0.030), step(0.90, q.y));` });
  all.add(solid(fuse(planks), grain), solid(frame, stuff()), solid(fuse([bit(roof, '#ffffff'), bit(skirt, '#ffffff')].map((one, i) => { one.setAttribute('uv', (i ? skirt : roof).toNonIndexed().getAttribute('uv')); return one; })), cloth)); all.position.set(x, y, z);
  return { all, /** 鳥の止まり木 */ perch: new Vector3(x + PERCH[0], y + PERCH[1], z + PERCH[2]), ground: height(x, z) };
}

/** 手紙を運ぶ、まるい鳥。くちばしに依頼書をくわえたまま、寝てしまった */
export function postbird() {
  const all = new Group(), body = new Group(), head = new Group(), wings = [new Group(), new Group()], look = stuff({ dirt: 0.12 });
  const plume = (_: number, y: number) => new Color('#e9dcc2').lerp(new Color('#6d86a0'), Math.min(1, Math.max(0, y * 3.4 + 0.45)));
  body.add(solid(fuse([bit(new SphereGeometry(0.24, 24, 18), plume, { size: [1.02, 1.0, 1.1] }), ...[0, 1, 2].map(i => bit(new ConeGeometry(0.055, 0.32, 4), '#43586e', { at: [(i - 1) * 0.055, -0.02, 0.33], turn: [1.25, 0, 0], size: [1, 1, 0.3] })), ...[-1, 1].map(s => bit(new CylinderGeometry(0.014, 0.014, 0.10, 6), '#c9822e', { at: [s * 0.075, -0.255, 0.0] })), bit(new BoxGeometry(0.30, 0.20, 0.09), '#8d5a30', { at: [0.0, -0.05, -0.235], turn: [0.2, 0, 0] }, 0.25), bit(new BoxGeometry(0.07, 0.05, 0.03), '#c79a4a', { at: [0, -0.02, -0.285] }, 0.6, 0.9)]), look));
  const lids = solid(fuse([-1, 1].map(s => bit(new TorusGeometry(0.036, 0.0075, 5, 12, Math.PI), '#23303d', { at: [s * 0.094, 0.048, -0.137], turn: [0, s * -0.55, Math.PI] }))), look), eyes = solid(fuse([-1, 1].flatMap(s => [bit(new SphereGeometry(0.036, 12, 9), '#140f0c', { at: [s * 0.094, 0.045, -0.128] }, 1), bit(new SphereGeometry(0.011, 6, 5), '#ffffff', { at: [s * 0.102, 0.062, -0.158] }, 0)])), look);
  head.add(solid(fuse([bit(new SphereGeometry(0.17, 20, 15), plume), bit(new ConeGeometry(0.050, 0.17, 6), '#d98a2c', { at: [0, -0.005, -0.225], turn: [-Math.PI / 2, 0, 0], size: [1.2, 1, 0.8] }, 0.4), ...[0, 1, 2].map(i => bit(new ConeGeometry(0.020, 0.17 - i * 0.03, 4), '#b3331c', { at: [0, 0.185 - i * 0.012, 0.02 + i * 0.045], turn: [0.35 + i * 0.35, 0, 0] }))]), look), lids, eyes);
  const note = solid(fuse([bit(new BoxGeometry(0.30, 0.215, 0.006), '#efe0bd', { at: [0, -0.02, 0] }), bit(new CylinderGeometry(0.030, 0.030, 0.010, 12), '#a5221a', { at: [0.07, -0.06, -0.006], turn: [Math.PI / 2, 0, 0] }, 0.6)]), look); note.position.set(0.02, -0.075, -0.300); note.rotation.set(0.15, 0.1, 0.12); head.add(note);
  wings.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.205, 0.06, 0.02); one.add(solid(fuse([bit(new SphereGeometry(0.17, 14, 10), '#5b7590', { at: [s * 0.02, -0.09, 0.05], size: [0.28, 1, 0.86] }), ...[0, 1, 2].map(k => bit(new ConeGeometry(0.040, 0.24, 4), '#3c5168', { at: [s * 0.03, -0.215 + k * 0.03, 0.09 + k * 0.05], turn: [Math.PI - 0.55, 0, 0], size: [0.4, 1, 1] }))]), look)); });
  head.position.set(0, 0.245, -0.095); body.position.y = 0.30; body.add(head, ...wings); all.add(body);
  return { all, body, head, wings, note, wake(open: boolean) { eyes.visible = open; lids.visible = !open; } };
}
