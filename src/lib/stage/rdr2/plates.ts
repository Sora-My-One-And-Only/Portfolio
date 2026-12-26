import { type Group as G, Group, Mesh, type ShaderMaterial } from 'three';
import { type Cutout, cutout } from './land';
import { BONE, flat, INK, RED, RUST, SUN } from './print';

const TONES = { dark: '#2a1310', ink: INK, coal: '#1d0f0c', rust: RUST, red: RED, sun: SUN, bone: BONE };
export type Plate = keyof typeof TONES;
let inks: Record<Plate, ShaderMaterial> | null = null;
const ink = (tone: Plate) => (inks ??= Object.fromEntries(Object.entries(TONES).map(([name, tone]) => [name, flat(tone)])) as Record<Plate, ShaderMaterial>)[tone];
/** 描き終えたら、色を手放す（次に来たとき、別の画布で作り直す） */
export const washInks = () => { inks = null; };

/** 色ごとに 1 枚ずつ版を重ねて、影絵を刷る。あとの色ほど、手前 */
export function plates() {
  const cuts = Object.fromEntries(Object.keys(TONES).map(name => [name, cutout()])) as Record<Plate, Cutout>;
  return {
    ...cuts,
    box(tone: Plate, x: number, y: number, x2: number, y2: number) { cuts[tone].quad([x, y], [x2, y], [x2, y2], [x, y2]); },
    round(tone: Plate, x: number, y: number, r: number, inner = 0, from = 0, to = Math.PI * 2, many = 30) { for (let i = 0; i < many; i++) { const [a, b] = [from + (to - from) * i / many, from + (to - from) * (i + 1) / many], at = (t: number, k: number): [number, number] => [x + Math.cos(t) * k, y + Math.sin(t) * k]; cuts[tone].quad(at(a, inner), at(a, r), at(b, r), at(b, inner)); } },
    poly(tone: Plate, points: [number, number][]) { for (let i = 1; i < points.length - 1; i++) cuts[tone].tri(points[0], points[i], points[i + 1]); },
    group(depth = 0.02): G { const root = new Group(); (Object.keys(TONES) as Plate[]).forEach((name, i) => { const shape = cuts[name].done(i * depth); if (shape.getAttribute('position').count) { const one = new Mesh(shape, ink(name)); one.frustumCulled = false; root.add(one); } }); return root; },
  };
}
