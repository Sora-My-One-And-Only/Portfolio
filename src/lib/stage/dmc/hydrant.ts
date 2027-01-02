import { type BufferGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, Mesh, Quaternion, type Texture, TorusGeometry, TubeGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { bit, fuse } from '../parts';
import { stuff } from './look';

const RED = '#8a0d18', IRON = '#30343c', BRASS = '#a8813a';
/** くり返し 1 回分の大きさ（m） */
const TILE = 0.44;
/**
 * 厚く塗り重ねた、赤いほうろう。はげた所は、縁に下塗りが細く残り、真ん中は鉄のさび。さびは、雨で下へ流れる。
 * 絵（chips）は 1 枚で、塗りの厚みの段も、そこから起こす。キャップの鉄は、角が擦れて光る
 */
const enamel = (chips: Texture) => stuff({
  own: { chips: { value: chips } }, head: 'vec3 edge_;',
  paint: `
    float y = vSpot.y, r = length(vSpot.xz), a = atan(vSpot.x, vSpot.z); bool side = r > 0.150 && y > 0.30 && y < 0.50; vec2 q = (side ? vec2(vSpot.x + vSpot.z, y) : vec2(a * 0.13, y)) / ${TILE.toFixed(2)};
    float safe = smoothstep(0.30, 0.62, n3(vSpot * vec3(9.0, 6.0, 9.0) + 3.0)), c = texture2D(chips, q, 0.6).g, near = texture2D(chips, q, 4.2).g; vec2 g = vec2(texture2D(chips, q + vec2(0.0022, 0.0), 0.6).g, texture2D(chips, q + vec2(0.0, 0.0022), 0.6).g) - c;
    float chip = (1.0 - smoothstep(0.35, 0.65, c)) * (1.0 - safe), run = (1.0 - texture2D(chips, vec2(q.x, q.y * 0.16 + 0.37), 2.4).g) * (1.0 - 0.6 * safe), big = n3(vSpot * vec3(7.0, 4.0, 7.0)), low = smoothstep(0.20, 0.0, y);
    edge_ = vec3(0.0);
    if (metal < 0.5) {
      vec3 primer = vec3(0.105, 0.080, 0.066), rust = mix(vec3(0.046, 0.014, 0.006), vec3(0.190, 0.060, 0.016), smoothstep(0.35, 0.75, n3(vSpot * 46.0)));
      vec3 coat = diffuseColor.rgb * (0.78 + 0.44 * big); coat = mix(coat, coat * vec3(0.46, 0.34, 0.30) + vec3(0.012, 0.004, 0.0), smoothstep(0.15, 0.75, run) * 0.75); coat = mix(coat, vec3(0.020, 0.012, 0.010), low * 0.72);
      diffuseColor.rgb = mix(coat, mix(rust, primer, smoothstep(0.50, 0.74, near)), chip); gloss = mix(mix(0.80, 0.62, run) - 0.22 * low, 0.22, chip); metal = 0.0;
      edge_ = (vec3(cos(a), 0.0, -sin(a)) * g.x + vec3(0.0, g.y, 0.0)) * -1.5 * (1.0 - safe);
    } else { float worn = smoothstep(0.42, 0.70, n3(vSpot * vec3(60.0, 60.0, 60.0)) * 0.5 + big * 0.5); diffuseColor.rgb *= 0.70 + 0.75 * worn; gloss -= 0.16 * (1.0 - worn); }`,
  lean: 'edge_',
});
/** キャップを留める、細い鎖。輪を、1 つおきに 90 度ひねる */
function chain(from: Vector3Tuple, to: Vector3Tuple, sag: number, many: number): BufferGeometry[] {
  const [a, b] = [new Vector3(...from), new Vector3(...to)], line = new CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(t => a.clone().lerp(b, t).add(new Vector3(0, -sag * 4 * t * (1 - t), 0)))), way = new Vector3(), at = new Vector3(), turn = new Quaternion();
  return Array.from({ length: many }, (_, i) => { const t = (i + 0.5) / many; line.getPointAt(t, at); line.getTangentAt(t, way); const ring = new TorusGeometry(0.0085, 0.0024, 5, 9).scale(1.5, 1, 1).rotateX(i % 2 ? Math.PI / 2 : 0).applyQuaternion(turn.setFromUnitVectors(new Vector3(1, 0, 0), way)).translate(at.x, at.y, at.z); return bit(ring, IRON, {}, 0.55, 0.9); });
}
/** 消火栓：赤い鉄。上に、ぴざの箱が載っている。turn は、向き（rad） */
export function hydrant(chips: Texture, turn: number) {
  const drum = (r: number, h: number, y: number) => bit(new CylinderGeometry(r, r, h, 36), RED, { at: [0, y, 0] }, 0.7), out = ([x, y, z]: Vector3Tuple, by: number): Vector3Tuple => [x + Math.sign(x) * by, y, z + Math.sign(z) * by];
  const spout = (at: Vector3Tuple, turn_: Vector3Tuple, r: number, long: number) => [
    bit(new CylinderGeometry(r, r * 1.05, long, 28), RED, { at, turn: turn_ }, 0.7), bit(new CylinderGeometry(r * 1.24, r * 1.24, 0.022, 28), IRON, { at: out(at, long / 2), turn: turn_ }, 0.58, 0.8),
    ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return bit(new CylinderGeometry(r * 0.12, r * 0.12, 0.022, 6).translate(Math.cos(a) * r * 1.24, 0, Math.sin(a) * r * 1.24), IRON, { at: out(at, long / 2), turn: turn_ }, 0.58, 0.8); }),
    bit(new CylinderGeometry(r * 0.62, r * 1.02, 0.014, 28), IRON, { at: out(at, long / 2 + 0.018), turn: turn_ }, 0.6, 0.8), bit(new CylinderGeometry(r * 0.34, r * 0.38, 0.042, 5), BRASS, { at: out(at, long / 2 + 0.042), turn: turn_ }, 0.66, 1),
  ];
  const body = new LatheGeometry([[0.150, 0], [0.152, 0.006], [0.152, 0.038], [0.146, 0.046], [0.118, 0.052], [0.110, 0.066], [0.106, 0.30], [0.110, 0.530], [0.118, 0.546], [0.142, 0.551], [0.147, 0.557], [0.147, 0.572], [0.143, 0.577], [0.143, 0.581], [0.147, 0.586], [0.147, 0.599], [0.141, 0.605], [0.124, 0.610], [0.119, 0.640], [0.106, 0.680], [0.082, 0.712], [0.046, 0.732], [0.0, 0.738]].map(([x, y]) => new Vector2(x, y)), 48);
  // ふたの、縦の筋・継ぎ目のボルト
  const ribs = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2, at = [[0.124, 0.612], [0.121, 0.642], [0.108, 0.684], [0.084, 0.716], [0.050, 0.735]].map(([r, y]) => new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)), one = new TubeGeometry(new CatmullRomCurve3(at), 10, 0.0080, 7); return bit(one, RED, {}, 0.7); });
  const bolts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, at = (y: number): Vector3Tuple => [Math.cos(a) * 0.132, y, Math.sin(a) * 0.132]; return [bit(new CylinderGeometry(0.0115, 0.0115, 0.011, 6), IRON, { at: at(0.611) }, 0.58, 0.9), bit(new CylinderGeometry(0.0115, 0.0115, 0.011, 6), IRON, { at: at(0.546) }, 0.58, 0.9), bit(new CylinderGeometry(0.013, 0.013, 0.012, 6), IRON, { at: [Math.cos(a) * 0.136, 0.050, Math.sin(a) * 0.136] }, 0.5, 0.9)]; }).flat();
  const one = new Mesh(fuse([bit(body, RED, {}, 0.7), drum(0.124, 0.020, 0.105), drum(0.116, 0.012, 0.47), ...ribs, ...bolts, bit(new CylinderGeometry(0.046, 0.054, 0.018, 24), RED, { at: [0, 0.742, 0] }, 0.7), bit(new CylinderGeometry(0.030, 0.036, 0.045, 5), BRASS, { at: [0, 0.760, 0] }, 0.66, 1),
    ...spout([0.145, 0.42, 0], [0, 0, Math.PI / 2], 0.046, 0.09), ...spout([-0.145, 0.42, 0], [0, 0, Math.PI / 2], 0.046, 0.09), ...spout([0, 0.39, 0.15], [Math.PI / 2, 0, 0], 0.060, 0.09),
    ...chain([0.196, 0.372, 0.012], [0.070, 0.330, 0.082], 0.045, 13), ...chain([-0.196, 0.372, 0.012], [-0.070, 0.330, 0.082], 0.045, 13), ...chain([0.040, 0.330, 0.190], [0.050, 0.300, 0.094], 0.035, 9)]), enamel(chips));
  one.geometry.rotateY(turn); one.castShadow = one.receiveShadow = true; return one;
}
