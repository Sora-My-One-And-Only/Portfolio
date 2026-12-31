import { BoxGeometry, Color, CylinderGeometry, DoubleSide, Group, type ShaderMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { grid } from '../forge';
import { dice, mix } from '../maths';
import type { Hair } from '../pelt';
import type { Dress } from '../skins';
import { KIND, type Wear } from '../weave';
import { furry } from './hunter';
import { height, STOPS } from './land';
import { stuff } from './look';
import { bit, fuse, leaf, slab, solid } from './make';
import { BRASS, fang, HIDE } from './outfit';
import { BONE, lash, pole } from './woodwork';

/** 掲示板の、板の広さ（m。真ん中からの半分の幅と、下・上の高さ） */
export const PANEL = { half: 3.9, low: 0.5, high: 4.9 } as const;
/** 鳥の止まり木（板の真ん中を原点にした x・地面からの高さ・板からの張り出し） */
const PERCH = [3.05, PANEL.high - 0.70, 0.34] as const;
/** クエスト掲示板：太い丸太の柱に、板を渡し、骨で屋根を葺いてある。依頼書は、画面の部品が、この板の上に重なる */
export function board(wood: Dress, goods: ShaderMaterial, wear: Wear) {
  const [x, z, y] = STOPS.board, all = new Group(), { half, low, high } = PANEL, grain = stuff({ dirt: 0.10, uniforms: { woodArt: { value: wood.art }, woodNor: { value: wood.nor } }, head: 'uniform sampler2D woodArt, woodNor;', paint: `vec2 q = vSpot.yx * vec2(0.70, 0.52) + vTint.b * 3.0; vec3 a = texture2D(woodArt, q).rgb * ${wood.gain.toFixed(3)}; vec2 b = texture2D(woodNor, q).xy * 2.0 - 1.0; if (n.z > 0.5) n = normalize(n + vec3(b.x, b.y, 0.0) * 0.9); base = a * vTint.r * vec3(1.05, 0.90, 0.72); gloss = 0.12; metal = 0.0;` });
  const planks = Array.from({ length: 11 }, (_, i) => { const h = (high - low) / 11, k = 0.62 + 0.34 * dice(i, 3), slip = (dice(i, 7) - 0.5) * 0.28; return bit(new BoxGeometry(half * 2 - 0.12 + slip, h - 0.022, 0.11), () => new Color().setRGB(k, 0, dice(i, 9)), { at: [slip * 0.5, low + h * (i + 0.5), (dice(i, 5) - 0.5) * 0.045] }); });
  const frame = fuse([
    ...[-1, 1].flatMap(s => [pole([s * (half + 0.16), -0.4, 0.05], [s * (half + 0.10), high + 0.85, 0.0], 0.21, '#7d5533', 0.17), ...[0.95, 4.25].flatMap(h => lash([s * (half + 0.13), h + 0.06, 0.03], 0.205, 4, 0.030)), fang([s * (half + 0.06), high + 0.92, 0.05], [s * (half + 0.55), high + 1.10, 0.05], [s * (half + 0.88), high + 1.52, 0.12], 0.13, BONE), fang([s * (half + 0.10), high + 0.95, 0.05], [s * (half + 0.24), high + 1.35, 0.05], [s * (half + 0.16), high + 1.78, 0.16], 0.10, BONE)]),
    pole([-half - 0.5, high + 0.12, 0.12], [half + 0.5, high + 0.16, 0.12], 0.135, '#7d5533', 0.125), pole([-half - 0.3, low - 0.10, 0.08], [half + 0.3, low - 0.12, 0.08], 0.11, '#7d5533', 0.10), pole([-half - 0.45, high + 0.62, 0.72], [half + 0.45, high + 0.60, 0.72], 0.075, '#8b613b', 0.07), pole([-half - 0.45, high + 0.98, -0.1], [half + 0.45, high + 0.98, -0.1], 0.085, '#8b613b', 0.08),
    ...[-0.86, -0.3, 0.3, 0.86].map(k => pole([k * half, high + 1.02, -0.2], [k * half, high + 0.56, 0.86], 0.05)), ...Array.from({ length: 22 }, (_, i) => bit(new SphereGeometry(0.030, 14, 10), '#7a726a', { at: [(i % 2 ? 1 : -1) * (half - 0.22 - 0.05 * dice(i, 2)), low + 0.2 + Math.floor(i / 2) * 0.4, 0.065], size: [1, 1, 0.5] }, 0.6, 0.9 + KIND.steel)),
    // 右上に突き出した、鳥の止まり木
    pole([PERCH[0] - 0.05, PERCH[1] - 0.10, 0.02], [PERCH[0] + 0.02, PERCH[1] - 0.03, 0.62], 0.040, '#7d5533', 0.032), pole([PERCH[0] - 0.30, PERCH[1] - 0.045, 0.34], [PERCH[0] + 0.30, PERCH[1] - 0.035, 0.36], 0.032, '#8b613b', 0.028), ...lash([PERCH[0], PERCH[1] - 0.05, 0.35], 0.045, 3, 0.010),
  ]);
  // 屋根の布と、軒につるした旗
  const roof = grid((u, v) => [(u - 0.5) * (half * 2 + 1.0), mix(high + 1.06, high + 0.60, v) - 0.05 * Math.sin(u * 25.1) ** 2 * v, mix(-0.55, 1.08, v)], 60, 10, () => '#ffffff'), skirt = grid((u, v) => [(u - 0.5) * (half * 2 + 1.0), high + 0.60 - 0.05 * Math.sin(u * 25.1) ** 2 - v * (0.62 + 0.16 * Math.abs(Math.sin(u * 25.1))), 1.08 + 0.03 * v], 120, 5, () => '#ffffff');
  const cloth = stuff({ side: DoubleSide, dirt: 0.12, wear, sheet: ['vec3(vUv.x * 3.1, vUv.y * 0.36, 0.0)', KIND.wool], crumple: '0.8', sway: 'float loose = step(1.075, position.z) * uv.y; vec2 g = gust((modelMatrix * vec4(position, 1.0)).xz); p.z += loose * (0.10 * sin(time * 3.1 + position.x * 2.3 + wind.z) + 0.30 * abs(g.x)) * 0.6; p.x += loose * g.x * 0.22;', paint: `
    vec2 q = vec2(vUv.x * 14.0, vUv.y); float e = fwidth(q.x) + 0.004, zig = abs(fract(q.x) * 2.0 - 1.0); gloss = 0.05; metal = 0.0; vec3 red = vec3(0.40, 0.050, 0.026), cream = vec3(0.78, 0.63, 0.40); float d = q.y - 0.30 - 0.36 * zig; base = mix(red, cream, smoothstep(-0.05 - e, -0.05 + e, d + 0.05) - smoothstep(-e, e, d - 0.08)); base = mix(base, vec3(0.055, 0.035, 0.030), step(0.90, q.y));` });
  all.add(solid(fuse(planks), grain), solid(frame, goods), solid(fuse([bit(roof, '#ffffff'), bit(skirt, '#ffffff')].map((one, i) => { one.setAttribute('uv', (i ? skirt : roof).toNonIndexed().getAttribute('uv')); return one; })), cloth)); all.position.set(x, y, z);
  return { all, /** 鳥の止まり木 */ perch: new Vector3(x + PERCH[0], y + PERCH[1], z + PERCH[2]), ground: height(x, z) };
}

/** 手紙を運ぶ、まるい鳥。くちばしに依頼書をくわえたまま、寝てしまった。体と頭は、短い綿毛 */
export function postbird(goods: ShaderMaterial, mane: Hair) {
  const all = new Group(), body = new Group(), head = new Group(), wings = [new Group(), new Group()], under = stuff({ dirt: 0.1, paint: 'base *= 0.6; gloss = 0.05; metal = 0.0;' }), fluff = 0.40;
  const plume = (_: number, y: number) => new Color('#e9dcc2').lerp(new Color('#5f7f9e'), Math.min(1, Math.max(0, y * 3.4 + 0.45))), quill = (at: [number, number, number], turn: [number, number, number], long: number, wide: number, tint: string) => bit(leaf((u, v) => { const w = wide * Math.sin(Math.min(1, v * 0.9 + 0.12) * Math.PI) ** 0.5, x = u * 2 - 1; return [x * w, v * long - 0.3 * w * Math.abs(x), 0.10 * long * v * v - 0.2 * w * Math.abs(x)]; }, 6, 12, 0.005), (_x, y) => new Color(tint).multiplyScalar(Math.sin(y * 150) > 0.2 ? 1 : 0.72), { at, turn }, 0.2);
  furry(body, bit(new SphereGeometry(0.24, 32, 24), plume, { size: [1.02, 1.0, 1.1] }, fluff), under, mane);
  body.add(solid(fuse([...[0, 1, 2, 3, 4].map(i => quill([(i - 2) * 0.030, -0.03, 0.20], [1.35, 0, (i - 2) * -0.13], 0.30, 0.034, i % 2 ? '#43586e' : '#566f8a')), ...[-1, 1].flatMap(s => [bit(new CylinderGeometry(0.014, 0.017, 0.10, 10), '#c9822e', { at: [s * 0.075, -0.255, 0.0] }, 0.3, KIND.leather), ...[-0.5, 0, 0.5].map(k => fang([s * 0.075 + k * 0.02, -0.300, -0.01], [s * 0.075 + k * 0.05, -0.296, -0.045], [s * 0.075 + k * 0.065, -0.318, -0.075], 0.010, '#c9822e'))]), bit(slab(0.30, 0.20, 0.09, 0.032), HIDE, { at: [0.0, -0.05, -0.245], turn: [0.2, 0, 0] }, 0.28, KIND.leather), bit(slab(0.31, 0.095, 0.10, 0.030), '#8a552c', { at: [0.0, -0.005, -0.252], turn: [0.2, 0, 0] }, 0.30, KIND.leather), bit(slab(0.066, 0.046, 0.026, 0.008), BRASS, { at: [0, -0.045, -0.306], turn: [0.2, 0, 0] }, 0.6, 0.9 + KIND.steel)]), goods));
  const lids = solid(fuse([-1, 1].map(s => bit(new TorusGeometry(0.036, 0.0085, 8, 18, Math.PI), '#23303d', { at: [s * 0.098, 0.048, -0.146], turn: [0, s * -0.55, Math.PI] }))), goods), eyes = solid(fuse([-1, 1].flatMap(s => [bit(new SphereGeometry(0.038, 18, 14), '#140f0c', { at: [s * 0.098, 0.045, -0.136] }, 1), bit(new SphereGeometry(0.011, 10, 8), '#ffffff', { at: [s * 0.106, 0.062, -0.168] }, 0)])), goods);
  furry(head, bit(new SphereGeometry(0.165, 30, 22), plume, {}, fluff * 0.7), under, mane);
  head.add(solid(fuse([fang([0, 0.012, -0.150], [0, 0.004, -0.235], [0, -0.030, -0.315], 0.052, '#d98a2c'), ...[0, 1, 2].map(i => quill([0, 0.150 - i * 0.012, 0.01 + i * 0.045], [0.35 + i * 0.35, 0, 0], 0.17 - i * 0.03, 0.020, '#b3331c'))]), goods), lids, eyes);
  const note = solid(fuse([bit(leaf((u, v) => [(u - 0.5) * 0.30, (0.5 - v) * 0.215 - 0.02, 0.012 * Math.sin(u * 5) + 0.006 * Math.sin(v * 7)], 10, 8, 0.004), '#efe0bd', {}, 0.1), ...[0.055, 0.025, -0.005, -0.035].map((y, i) => bit(leaf((u, v) => { const x = (u - 0.5) * (i === 3 ? 0.11 : 0.22) - (i === 3 ? 0.055 : 0); return [x, y + v * 0.007, 0.012 * Math.sin((x / 0.30 + 0.5) * 5) + 0.006 * Math.sin((0.5 - (y + 0.02) / 0.215) * 7) - 0.0045]; }, 10, 1, 0.0006), '#6b4a2c', {}, 0.05)), bit(new CylinderGeometry(0.026, 0.031, 0.012, 22), '#a5221a', { at: [0.07, -0.06, -0.017], turn: [Math.PI / 2, 0, 0] }, 0.7)]), goods); note.position.set(0.02, -0.075, -0.300); note.rotation.set(0.15, 0.1, 0.12); head.add(note);
  wings.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.215, 0.06, 0.02); one.add(solid(fuse([...[0, 1, 2, 3, 4, 5].map(k => quill([s * 0.030, -0.06 + k * 0.012, -0.03 + k * 0.026], [Math.PI - 0.12 - k * 0.13, s * Math.PI / 2 * 0.98, 0], 0.27 - k * 0.012, 0.036, k % 2 ? '#3c5168' : '#4c6680')), ...[0, 1, 2, 3].map(k => quill([s * 0.042, 0.02 + k * 0.006, -0.02 + k * 0.034], [Math.PI - 0.10 - k * 0.16, s * Math.PI / 2 * 0.98, 0], 0.15, 0.034, '#6d8aa8'))]), goods)); });
  head.position.set(0, 0.245, -0.095); body.position.y = 0.30; body.add(head, ...wings); all.add(body);
  return { all, body, head, wings, note, wake(open: boolean) { eyes.visible = open; lids.visible = !open; } };
}
