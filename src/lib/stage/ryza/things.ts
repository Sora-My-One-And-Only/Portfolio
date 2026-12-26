import { BoxGeometry, type BufferGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, OctahedronGeometry, Quaternion, Shape, SphereGeometry, SplineCurve, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { grid, part, weld } from '../forge';
import { dice } from '../maths';
import { HUES } from './gouache';

const { navy: NAVY, blue: BLUE, leather: LEATHER, bark: BARK, plank: PLANK, yellow: YELLOW, gem: GEM, cream: CREAM, gold: GOLD, copper: COPPER, slate: SLATE } = HUES;
const known = new Map<string, Color>(), hue = (hex: string) => known.get(hex) ?? known.set(hex, new Color(hex)).get(hex)!, UP = new Vector3(0, 1, 0);
/** a から b への、丸い棒 */
export function rod(a: Vector3Tuple, b: Vector3Tuple, r: number, color: string, r2 = r, sides = 12) {
  const [p, q] = [new Vector3(...a), new Vector3(...b)], long = p.distanceTo(q);
  return part(new CylinderGeometry(r2, r, long, sides).translate(0, long / 2, 0).applyQuaternion(new Quaternion().setFromUnitVectors(UP, q.sub(p).normalize())).translate(...a), color);
}
export const ball = (at: Vector3Tuple, r: number, color: string, size: Vector3Tuple = [1, 1, 1], fine = 16) => part(new SphereGeometry(r, fine, Math.round(fine * 0.7)), color, { at, size });
export const box = (at: Vector3Tuple, size: Vector3Tuple, color: string, turn: Vector3Tuple = [0, 0, 0]) => part(new BoxGeometry(...size), color, { at, turn });
export const spun = (line: [number, number][], tint: string | ((x: number, y: number, z: number) => Color), sides = 44) => part(new LatheGeometry(line.map(([r, y]) => new Vector2(r, y)), sides), tint);
/** 角を丸めた、ろくろの線 */
export const smooth = (line: [number, number][], many = 60): [number, number][] => new SplineCurve(line.map(([r, y]) => new Vector2(r, y))).getPoints(many).map(({ x, y }) => [Math.max(0.001, x), y]);
export const ring = (at: Vector3Tuple, r: number, thick: number, color: string, turn: Vector3Tuple = [Math.PI / 2, 0, 0], arc = Math.PI * 2) => part(new TorusGeometry(r, thick, 10, 40, arc), color, { at, turn });
/** 三角の屋根 */
export const gable = (wide: number, high: number, deep: number) => new ExtrudeGeometry(new Shape([new Vector2(-wide / 2, 0), new Vector2(wide / 2, 0), new Vector2(0, high)]), { depth: deep, bevelEnabled: false }).translate(0, 0, -deep / 2);

/** 大きな釜。口の縁は高さ 0.88、口の半径は 0.55 */
export const pot = () => weld([
  spun(smooth([[0.02, 0.07], [0.30, 0.07], [0.50, 0.15], [0.615, 0.32], [0.640, 0.50], [0.605, 0.68], [0.572, 0.78]]), SLATE, 60), spun(smooth([[0.572, 0.775], [0.600, 0.806], [0.662, 0.832], [0.672, 0.862], [0.630, 0.888], [0.575, 0.884], [0.550, 0.860]], 24), GOLD, 60), spun([[0.550, 0.862], [0.538, 0.78], [0.500, 0.62]], '#1f3040', 60), spun([[0.640, 0.462], [0.652, 0.470], [0.652, 0.538], [0.640, 0.546]], COPPER, 60),
  ...[0.5, 2.6, 4.7].map(a => rod([Math.cos(a) * 0.36, 0.14, Math.sin(a) * 0.36], [Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46], 0.050, '#26394f', 0.034)),
  ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return ball([Math.cos(a) * 0.654, 0.504, Math.sin(a) * 0.654], 0.017, GOLD, [1, 1, 1], 8); }),
  ...[-1, 1].flatMap(s => [ball([s * 0.63, 0.66, 0], 0.050, GOLD), ring([s * 0.69, 0.575, 0], 0.090, 0.018, GOLD, [0, Math.PI / 2, 0])]),
  // 正面の、三日月と赤い石の飾り
  ring([0, 0.285, 0.625], 0.092, 0.014, GOLD, [-0.42, 0, 0]), ball([0, 0.285, 0.612], 0.050, GEM, [1, 1.2, 0.7]), ...[-1, 1].flatMap(s => [ring([s * 0.165, 0.300, 0.612], 0.042, 0.012, GOLD, [-0.40, s * 0.28, s > 0 ? -1.2 : 1.2], 4.4), ball([s * 0.235, 0.300, 0.592], 0.017, GOLD, [1, 1, 1], 8)]),
]);
export const stool = (high = 0.44) => weld([part(new CylinderGeometry(0.30, 0.275, 0.060, 28), PLANK, { at: [0, high - 0.03, 0] }), ring([0, high - 0.03, 0], 0.290, 0.016, BARK), ...[0.6, 2.7, 4.8].map(a => rod([Math.cos(a) * 0.30, 0, Math.sin(a) * 0.30], [Math.cos(a) * 0.17, high - 0.05, Math.sin(a) * 0.17], 0.030, LEATHER, 0.036)), ring([0, high * 0.42, 0], 0.235, 0.014, BARK)]);
/** かき混ぜる杖。下の端が原点、長さは 1.9 */
export const staff = () => weld([rod([0, 0, 0], [0, 1.60, 0], 0.023, LEATHER, 0.020), rod([0, 0, 0], [0, 0.13, 0], 0.034, BARK, 0.026), ...[0.96, 1.02, 1.08].map(y => ring([0, y, 0], 0.024, 0.008, NAVY)), ring([0, 1.585, 0], 0.030, 0.014, GOLD), ring([0, 1.735, 0], 0.120, 0.021, GOLD, [0, 0, 0.75], 4.9), ball([0, 1.735, 0], 0.062, GEM, [0.86, 1.15, 0.8]), ball([0.088, 1.850, 0], 0.020, GOLD, [1, 1, 1], 8), ball([-0.116, 1.796, 0], 0.020, GOLD, [1, 1, 1], 8)]);
/** 採ってきたものを入れたかご */
export function basket() {
  const weave = (x: number, y: number, z: number) => hue((Math.floor(y * 34) + Math.floor((Math.atan2(z, x) + 4) * 6.4)) % 2 ? '#dcae66' : '#c08d4a');
  const petal = (x: number, y: number, z: number, color: string, seed: number) => [rod([x * 0.5, 0.16, z * 0.5], [x, y, z], 0.006, '#5f9f52'), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + seed; return ball([x + Math.cos(a) * 0.036, y, z + Math.sin(a) * 0.030], 0.024, color, [1, 0.5, 1], 8); }), ball([x, y + 0.008, z], 0.018, YELLOW, [1, 0.8, 1], 8)];
  return weld([spun([[0.02, 0.01], [0.150, 0.01], [0.205, 0.09], [0.225, 0.19], [0.205, 0.19], [0.150, 0.10]], weave, 40), ring([0, 0.190, 0], 0.218, 0.016, '#b27e3e'), ring([0, 0.185, 0], 0.214, 0.013, '#b27e3e', [0, 0.5, 0], Math.PI), ball([0.075, 0.215, 0.080], 0.068, GEM), rod([0.075, 0.28, 0.080], [0.095, 0.32, 0.085], 0.006, BARK), ball([-0.030, 0.205, 0.120], 0.058, '#f08a3c'), part(new OctahedronGeometry(0.075), '#7fc9ee', { at: [-0.100, 0.245, 0.010], size: [0.55, 1.5, 0.55], turn: [0, 0.4, 0.35] }), part(new OctahedronGeometry(0.060), '#a9def4', { at: [-0.055, 0.225, -0.040], size: [0.55, 1.4, 0.55], turn: [0.2, 0.9, -0.2] }), ...petal(0.030, 0.360, -0.060, '#ffffff', 0), ...petal(0.120, 0.330, -0.040, '#f7a8b8', 0.5), ...petal(-0.050, 0.330, -0.100, '#ffffff', 0.9)]);
}
/** 丘の上の家。lights は、夕方に灯る窓 */
export function cottage() {
  const roof = '#3c63b4', wall = '#fbeccd', pane = '#ffd98a', window_ = (x: number, y: number, z: number, w = 0.20, h = 0.26) => [box([x, y, z], [w + 0.07, h + 0.07, 0.03], BARK), box([x, y - h * 0.68, z + 0.03], [w + 0.10, 0.06, 0.08], LEATHER)];
  const panes = [[-0.15, 0.50], [0.52, 0.50]] as const;
  return {
    walls: weld([box([0.20, 0.44, 0], [1.5, 0.92, 1.05], wall), ...[-0.55, 0.20, 0.95].map(x => box([x, 0.44, 0.53], [0.06, 0.92, 0.04], BARK)), box([0.20, 0.90, 0.53], [1.55, 0.07, 0.05], BARK), box([0.20, 0.04, 0], [1.62, 0.12, 1.15], '#9fa3ad'), part(gable(1.95, 0.86, 1.42), roof, { at: [0.20, 0.88, 0] }), part(gable(1.55, 0.66, 1.08), wall, { at: [0.20, 0.88, 0.05], size: [0.9, 0.9, 1.0] }), box([0.68, 1.50, -0.12], [0.20, 0.62, 0.20], '#c98663'), box([0.68, 1.82, -0.12], [0.26, 0.07, 0.26], '#a9694a'),
      part(new CylinderGeometry(0.37, 0.40, 1.52, 24), wall, { at: [-0.86, 0.76, 0.10] }), part(new ConeGeometry(0.58, 0.96, 28), roof, { at: [-0.86, 1.98, 0.10] }), ball([-0.86, 2.48, 0.10], 0.05, GOLD), ring([-0.86, 1.50, 0.10], 0.42, 0.030, BARK), rod([-0.86, 2.48, 0.10], [-0.86, 2.70, 0.10], 0.012, GOLD),
      part(new CylinderGeometry(0.16, 0.16, 0.05, 20).rotateX(Math.PI / 2), BARK, { at: [0.86, 0.50, 0.54] }), box([0.86, 0.26, 0.54], [0.32, 0.50, 0.05], BARK), ...panes.flatMap(([x, y]) => window_(x, y, 0.545)), ...window_(-0.86, 1.08, 0.50, 0.17, 0.26)]),
    lights: weld([...panes.map(([x, y]) => box([x, y, 0.565], [0.20, 0.26, 0.02], pane)), box([-0.86, 1.08, 0.52], [0.17, 0.26, 0.02], pane), part(new CylinderGeometry(0.12, 0.12, 0.02, 20).rotateX(Math.PI / 2), pane, { at: [0.20, 1.24, 0.60] })]),
  };
}
/** 木の幹と、枝 */
export const trunk = (high: number, seed: number) => weld([rod([0, -0.2, 0], [0.10, high * 0.6, 0], 0.30, BARK, 0.19, 9), rod([0.10, high * 0.58, 0], [0.02, high, 0.1], 0.19, BARK, 0.10, 9), ...[0, 1, 2].map(i => { const a = dice(i, 1, seed) * 6.28, y = high * (0.5 + 0.13 * i); return rod([0.08, y, 0], [Math.cos(a) * 0.9, y + 0.7, Math.sin(a) * 0.6], 0.11, BARK, 0.05, 8); })]);
/** 野の花を、まとめて 1 つに。spots は、足もとの場所 */
export const flowers = (spots: Vector3Tuple[], seed: number): BufferGeometry => weld(spots.flatMap(([x, y, z], i) => {
  const h = 0.13 + 0.13 * dice(i, 0, seed), k = 0.026 + 0.012 * dice(i, 1, seed), color = ['#ffffff', '#ffe08a', '#ffffff', '#f7a9b9', '#9fc4f4'][Math.floor(dice(i, 2, seed) * 5)], lean = (dice(i, 3, seed) - 0.5) * 0.08, top: Vector3Tuple = [x + lean, y + h, z];
  return [rod([x, y, z], top, 0.005, '#5f9f52', 0.004, 5), ...Array.from({ length: 5 }, (_, n) => { const a = n / 5 * Math.PI * 2 + i; return part(new SphereGeometry(k, 7, 5), color, { at: [top[0] + Math.cos(a) * k * 1.25, top[1] + Math.sin(a) * k * 1.05, z + 0.006], size: [1, 1, 0.35] }); }), part(new SphereGeometry(k * 0.75, 7, 5), color === '#ffe08a' ? '#e89a3a' : YELLOW, { at: [top[0], top[1], z + 0.016], size: [1, 1, 0.5] })];
}));
/** 手描きの帯のような、平たいリボン（1 枚） */
export const strap = (path: [number, number, number][], wide: number, color: string, edge = color) => { const many = path.length - 1; return grid((u, v) => { const f = u * many, i = Math.min(many - 1, Math.floor(f)), k = f - i, [a, b] = [path[i], path[i + 1]], dx = b[0] - a[0], dz = b[2] - a[2], long = Math.hypot(dx, dz) || 1; return [a[0] + dx * k - dz / long * (v - 0.5) * wide, a[1] + (b[1] - a[1]) * k, a[2] + dz * k + dx / long * (v - 0.5) * wide]; }, many * 3, 4, (_, v) => (Math.abs(v - 0.5) > 0.36 ? edge : color)); };
export { BARK, BLUE, COPPER, CREAM, GEM, GOLD, hue, LEATHER, NAVY, PLANK, SLATE, YELLOW };
