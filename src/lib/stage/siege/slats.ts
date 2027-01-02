import { CylinderGeometry, Mesh, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { bit, fuse, slab, solid } from '../parts';
import { olive, RED, WAVY, YELLOW } from './coats';
import { type Den, stuff } from './look';
import { FLY, type Shard, slabs, splinter } from './shards';
import type { Skins } from './surfaces';

/** ページの切り替えで、画面に打ちつけられる板と、両側から閉まる波板。塗りも傷みも、表紙の戸口の板・作品の壁の鉄板と同じもの。props が、1 回だけ絵に起こす */
export const PLANK = [6.2, 0.56] as const, SHEET = [2, 4] as const;
/** 釘の場所：真ん中から、左右に・上下に（m） */
const NAIL = { x: [2.20, 2.34], y: 0.11 }, near = (x: number) => `length(vec2(abs(vSpot.x) - ${x.toFixed(2)}, abs(across) - ${NAIL.y}))`;
export function slats(room: Den, skins: Skins) {
  const own = { burst: { value: -1 } }, metal = stuff(room, { dirt: 0.14 }), timber = (paint: string) => stuff(room, { skin: skins.plank, size: 1.3, bump: 1.2, lay: true, dirt: 0.07, before: FLY.before, sway: FLY.sway, uniforms: own, lib: 'varying float vRim;', paint: `${paint} if (vRim > 0.5) { base = vec3(0.42, 0.27, 0.12) * (0.7 + 0.5 * g); gloss = 0.05; n = normalize(vN); }` });
  const plain = timber(olive(`min(${NAIL.x.map(near).join(', ')})`)), yolk = timber(YELLOW);
  return {
    /** 両端の割れた、長い板。1 は、ばってんに使う、黄色い板 */
    plank(i: number) {
      const [l, h] = [PLANK[0] / 2 - 0.14, PLANK[1] / 2 - 0.048], k = Math.round(255 * (0.78 + 0.22 * dice(i, 5))), poly: Shard['poly'] = [...splinter([-l, -h], [l, -h], [0, 0.005], i * 5 + 1, 24), ...splinter([l, -h], [l, h], [0.10, 0], i * 5 + 2, 9), ...splinter([l, h], [-l, h], [0, 0.005], i * 5 + 3, 24), ...splinter([-l, h], [-l, -h], [0.10, 0], i * 5 + 4, 9)];
      // 長いほうの 2 辺は、もとからの横の面（塗ってある）。短いほうの 2 辺だけが、割れ口
      const whole = Array.from({ length: poly.length }, (_, n) => n).filter(n => n < 24 || (n > 34 && n < 59)), one = new Mesh(slabs([{ poly, at: 99, rough: true, whole, tint: `rgb(${k}, ${k}, ${k})`, gloss: i === 1 ? 0.32 : 0.20, metal: h, lay: [0, 0.31 * i, 2 + 3 * i] }], 0, 0.06), i === 1 ? yolk : plain);
      one.add(solid(fuse(NAIL.x.flatMap((x, n) => [-1, 1].map(s => bit(new CylinderGeometry(0.013, 0.015, 0.014, 12).rotateX(Math.PI / 2), '#77736e', { at: [s * x + 0.02 * (dice(n, i, s + 2) - 0.5), (n % 2 ? -1 : 1) * NAIL.y + 0.02 * (dice(n, i + 4, s + 2) - 0.5), 0.034] }, 0.5, 0.8)))), metal)); return one;
    },
    /** 波板 1 枚。赤い押さえは、合わさる縁（右）と、上下。交わる所は、ボルトで留めてある */
    sheet() {
      const [w, h] = SHEET, [iron, red] = ['#9aa3aa', '#bb3f2b'], box = (wide: number, high: number, deep: number, at: Vector3Tuple, tint: string) => bit(slab(wide, high, deep, 0.006), tint, { at }, 0.44, tint === iron ? 0.55 : 0.1), posts = [w / 2 - 0.055], bars = [-1.55, 1.55];
      return solid(fuse([box(w, h, 0.03, [0, 0, 0], iron), ...posts.map(x => box(0.10, h, 0.07, [x, 0, 0.055], red)), ...bars.map(y => box(w, 0.11, 0.06, [0, y, 0.048], red)), ...posts.flatMap(x => bars.flatMap(y => [-1, 1].flatMap(s => [-1, 1].map(t => bit(new CylinderGeometry(0.013, 0.014, 0.018, 6).rotateX(Math.PI / 2), '#8b9196', { at: [x + s * 0.027, y + t * 0.030, 0.098] }, 0.6, 0.8)))))]), stuff(room, { skin: skins.steel, size: 2.6, bump: 0.5, dirt: 0.07, paint: `if (vTint.r > 2.0 * vTint.b) { ${RED} } else if (rest.z > 0.5 && metal > 0.5 && metal < 0.6) { ${WAVY} }` }));
    },
  };
}
