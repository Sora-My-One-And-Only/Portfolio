import { DataTexture, LinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import table from '../../../assets/surfaces/gpt/table.json';
import { skinUrl, tiling } from '../skins';

/** 絵で敷く地面：葉の草地・丸石・色紙のかけら。art は色だけ、mat は R=右への傾き・G=上への傾き・B=すき間ほど暗い。くり返し 1 回分の長さ（星球の半径が 10）と、色の平均は、絵の表にある */
const LAID = { lawn: 'toy-lawn', stone: 'toy-pebbles', flake: 'toy-flakes' } as const;
const per = (id: keyof typeof LAID) => (10 / table[LAID[id]].size[0]).toFixed(4);
/** 絵が届くまでと、届かなかったときの、1 色の絵（色は、絵の平均） */
function plain(rgb: [number, number, number], colour: boolean) {
  const one = new DataTexture(new Uint8Array([...rgb, 255]), 1, 1);
  if (colour) one.colorSpace = SRGBColorSpace;
  one.minFilter = one.magFilter = LinearFilter; one.wrapS = one.wrapT = RepeatWrapping; one.needsUpdate = true;
  return one;
}

/** 地面の絵を読みこむ。待たなくても、平らな 1 色の地面として描ける。届いた分から、順に入れ替わる */
export function soils() {
  const flat: [number, number, number] = [128, 128, 255];
  const maps: Record<string, { value: Texture }> = {
    lawnArt: { value: plain([85, 172, 16], true) }, lawnMat: { value: plain(flat, false) }, stoneArt: { value: plain([238, 165, 92], true) }, stoneMat: { value: plain(flat, false) },
    flakeArt: { value: plain([190, 172, 245], true) }, flakeMat: { value: plain(flat, false) }, sandMat: { value: plain(flat, false) },
  };
  const take = async (name: string, url: string, colour: boolean) => { try { const one = await tiling(url, colour, 2), old = maps[name].value; maps[name].value = one; old.dispose(); } catch { /* 届かなければ、1 色のまま */ } };
  const ready = Promise.all([...Object.entries(LAID).flatMap(([id, file]) => [take(`${id}Art`, skinUrl(file), true), take(`${id}Mat`, skinUrl(file, 'mat'), false)]), take('sandMat', skinUrl('sand-ripple', 'nor'), false)]);
  return { maps, ready, stop() { Object.values(maps).forEach(one => one.value.dispose()); } };
}

/**
 * 章ごとの地面の材質を出す GLSL。p は、章の真ん中を真上（+Y）にした、球の上の向き。q は、玩具の球そのものの向き（横に回しても、模様が付いてくる）。
 * 出したもの：earth（色）・lean（面の傾き。p か q の座標）・rough・coat・open（すき間の暗さ。1 で、開けている）
 */
export const SOILS = `
uniform sampler2D lawnArt, lawnMat, stoneArt, stoneMat, flakeArt, flakeMat, sandMat;
uniform float tide;
vec3 earth, lean; float rough, coat, open;
/** k 番の章の絵を読む。読むのは、その章の 1 枚だけ */
vec3 inkOf(int k, vec2 u, vec2 x, vec2 y) { if (k == 0) return textureGrad(lawnArt, u, x, y).rgb; if (k == 1) return textureGrad(stoneArt, u, x, y).rgb; return textureGrad(flakeArt, u, x, y).rgb; }
vec3 matOf(int k, vec2 u, vec2 x, vec2 y) { if (k == 0) return textureGrad(lawnMat, u, x, y).rgb; if (k == 1) return textureGrad(stoneMat, u, x, y).rgb; return textureGrad(flakeMat, u, x, y).rgb; }
/** i 番（横・上・前後）の向きから写すときの座標。xy が絵の向き、z が奥行き */
vec3 facet(int i, vec3 v) { return i == 0 ? v.zyx : i == 1 ? v.xzy : v; }
/** 絵を読む所（u）と、画面の 1 画素あたりの動き（x・y）。中心からの角度をそのまま長さにするので、端でも伸びない */
void aimed(int i, vec3 p, vec3 px, vec3 py, float k, out vec2 u, out vec2 x, out vec2 y) {
  vec3 t = facet(i, p), a = facet(i, px), b = facet(i, py); float h = abs(t.z), s = sign(t.z); vec2 r = k / (t.xy * t.xy + h * h);
  u = atan(t.xy, vec2(h)) * k + float(i) * 0.37; x = (h * a.xy - t.xy * s * a.z) * r; y = (h * b.xy - t.xy * s * b.z) * r;
}
/** 球の面に、上・横・前後のうち、いちばん正面の向きから絵を写す。境でだけ、2 番めの向きも読み、盛り上がっているほうを見せる（溶けた模様にしない） */
void lay(int id, vec3 p, vec3 px, vec3 py, float k) {
  vec3 a = abs(p), w = pow(a, vec3(9.0)); w /= w.x + w.y + w.z;
  int i = w.y >= w.x && w.y >= w.z ? 1 : w.x >= w.z ? 0 : 2, j = i == 1 ? (w.x >= w.z ? 0 : 2) : i == 0 ? (w.y >= w.z ? 1 : 2) : (w.y >= w.x ? 1 : 0);
  float best = max(w.x, max(w.y, w.z)), least = min(w.x, min(w.y, w.z)), next = 1.0 - best - least;
  vec2 u, x, y; aimed(i, p, px, py, k, u, x, y);
  vec3 m = matOf(id, u, x, y); vec2 n = m.xy * 2.0 - 1.0; open = m.z; earth = inkOf(id, u, x, y); lean = facet(i, vec3(n, 0.0));
  // 高さの差（0.25）と、境のぼかし（0.14）を足しても見えてこない所では、2 番めは読まない
  if (next > best - 0.39) {
    aimed(j, p, px, py, k, u, x, y); m = matOf(id, u, x, y); n = m.xy * 2.0 - 1.0;
    float gap = best + open * 0.25 - next - m.z * 0.25, on = clamp(0.5 - gap / 0.28, 0.0, 1.0) * smoothstep(0.0, 0.1, next - least);
    if (on > 0.0) { open = mix(open, m.z, on); earth = mix(earth, inkOf(id, u, x, y), on); lean = mix(lean, facet(j, vec3(n, 0.0)), on); }
  }
}
/** ゆるい波を重ねた、-1〜1 の起伏 */
float drift(vec3 p) { return sin(p.x * 5.1 + 1.3 + sin(p.z * 3.7) * 0.9) * sin(p.z * 4.6 + 0.8 + sin(p.x * 4.1) * 0.8) * 0.8 + sin(p.x * 11.0 - p.z * 6.0 + p.y * 4.0) * 0.14; }
/** やわらかい六角の敷物。正二十面体の面を、同じ大きさの升に分ける（球のどこでも、升がそろう）。mid は、いまいる升の真ん中の向き、tall は、縁で 0、真ん中で 1 */
void pads(vec3 q, out vec3 mid, out float tall) {
  const float G = 1.6180340; vec3 s = vec3(q.x < 0.0 ? -1.0 : 1.0, q.y < 0.0 ? -1.0 : 1.0, q.z < 0.0 ? -1.0 : 1.0), a = abs(q), A, B, C;
  vec4 d = vec4(a.x + a.y + a.z, a.y / G + a.z * G, a.x * G + a.z / G, a.x / G + a.y * G); float top = max(max(d.x, d.y), max(d.z, d.w));
  if (d.x >= top) { A = vec3(0.0, G, 1.0); B = vec3(G, 1.0, 0.0); C = vec3(1.0, 0.0, G); }
  else if (d.y >= top) { A = vec3(1.0, 0.0, G); B = vec3(0.0, G, 1.0); C = vec3(-1.0, 0.0, G); }
  else if (d.z >= top) { A = vec3(G, 1.0, 0.0); B = vec3(1.0, 0.0, G); C = vec3(G, -1.0, 0.0); }
  else { A = vec3(0.0, G, 1.0); B = vec3(G, 1.0, 0.0); C = vec3(0.0, G, -1.0); }
  vec3 na = normalize(cross(B, C)), nb = normalize(cross(C, A)), nc = normalize(cross(A, B));
  vec3 t = abs(asin(clamp(vec3(dot(a, na), dot(a, nb), dot(a, nc)), -1.0, 1.0))); t *= 15.0 / (t.x + t.y + t.z);
  vec3 r = floor(t + 0.5), e = abs(t - r); if (e.x > e.y && e.x > e.z) r.x = 15.0 - r.y - r.z; else if (e.y > e.z) r.y = 15.0 - r.x - r.z; else r.z = 15.0 - r.x - r.y;
  vec3 f = t - r, g = vec3(f.x - f.y, f.y - f.z, f.z - f.x), h = abs(g); float far = max(h.x, max(h.y, h.z));
  vec3 way = h.x >= far ? (A - B) * sign(g.x) : h.y >= far ? (B - C) * sign(g.y) : (C - A) * sign(g.z);
  mid = normalize(A * r.x + B * r.y + C * r.z) * s; tall = 1.0 - far; lean = normalize(way) * s;
}
/** k 番の章の地面。near は、次の章との境までの道のり（ラジアン）。low は、その章の色、inked は、作品の色が届いた升の色を返す所。計算するのは、その章の分だけ */
void soil(int k, vec3 p, vec3 px, vec3 py, vec3 q, float near, vec3 low) {
  switch (k) {
  case 0: case 1: case 5: {
    lay(k, p, px, py, k == 0 ? ${per('lawn')} : k == 1 ? ${per('stone')} : ${per('flake')});
    if (k == 0) {
      // 星球が遠くて、葉が数画素しかないときは、1 枚ずつの明暗をやわらげる（細かい斑点に見えるため）
      float tiny = 0.6 * smoothstep(0.014, 0.036, length(px)); earth = mix(earth, vec3(${table[LAID.lawn].mean.join(', ')}), tiny); open = mix(open, 0.9, tiny); lean *= 1.0 - tiny;
      // 広い目で見た、草の濃い所と薄い所
      float wide = drift(p * 0.9 + 0.4); earth *= mix(vec3(0.80, 0.90, 0.95), vec3(1.16, 1.06, 0.95), smoothstep(-0.6, 0.6, wide)); earth *= mix(vec3(0.50, 0.58, 0.60), vec3(0.84, 0.86, 0.80), open);
      lean *= 0.85; rough = mix(0.85, 0.58, open); coat = 0.12 * open;
    } else if (k == 1) {
      float lid = smoothstep(0.5, 0.9, open); earth *= mix(0.86, 1.06, lid); lean *= mix(0.3, 0.95, lid); rough = mix(0.88, 0.3, lid); coat = lid;
    } else {
      earth *= mix(0.66, 1.04, open); rough = 0.36; coat = 0.55 * open; lean *= 1.1;
    }
    break;
  }
  case 2: {
    vec3 mid, way; float tall; pads(q, mid, tall); way = lean;
    float tone = sin(mid.x * 37.0) * sin(mid.y * 41.0 + 1.3) * sin(mid.z * 43.0 + 2.1);
    // 作品の色は、カプセルの足もとから、升ごとに入れ替わって広がる。入れ替わる瞬間だけ、升が明るい
    float far = acos(clamp(dot(mid, hub), -1.0, 1.0)) + tone * 0.05, hit = smoothstep(dyed + 0.02, dyed - 0.02, far), flash = hit * smoothstep(0.34, 0.0, dyed - far);
    earth = mix(old, dye, hit) * (1.0 + tone * 0.045); earth = mix(earth, vec3(1.0), 0.05 + 0.34 * flash);
    lean = way * (0.38 * smoothstep(0.3, 0.02, tall) + 0.05 * (1.0 - tall)); open = smoothstep(0.0, 0.16, tall); earth *= mix(0.78, 1.0, open); rough = mix(0.7, 0.46, open); coat = 0.6 * smoothstep(0.04, 0.3, tall);
    break;
  }
  case 3: {
    // 風紋は、波打ちぎわと平行に並べる（3 つの向きから写すと、筋の向きが途中で変わって、継ぎはぎに見える）。筋の集まる極は、画面に出ない向き（手前の 120°）へ逃がす
    const vec3 D = vec3(0.0, -0.5, 0.866), E = vec3(0.0, 0.866, 0.5); float d = clamp(dot(p, D), -1.0, 1.0), e = dot(p, E), s = max(p.x * p.x + e * e, 0.01), c = sqrt(s); vec2 g = vec2(atan(p.x, e), asin(d)) * 2.2;
    vec3 m = textureGrad(sandMat, g, vec2((e * px.x - p.x * dot(px, E)) / s, dot(px, D) / c) * 2.2, vec2((e * py.x - p.x * dot(py, E)) / s, dot(py, D) / c) * 2.2).rgb * 2.0 - 1.0;
    lean = (vec3(e, 0.0, 0.0) - p.x * E) / c * m.x + (D - d * p) / c * m.y;
    // 海へ近づくほど、ぬれて色が濃く、つやが出る。いちばん先には、白い泡の帯
    float wet = smoothstep(0.30, 0.06, near), foam = smoothstep(0.052, 0.040, near + 0.006 * sin(p.x * 60.0)) ; earth = low * (1.0 + 0.10 * drift(p * 1.3)); earth = mix(earth, earth * vec3(0.86, 0.72, 0.78), wet); earth = mix(earth, vec3(1.0, 0.96, 0.97), foam);
    lean *= 0.55 * (1.0 - wet * 0.7) * (1.0 - foam); rough = mix(0.9, 0.34, wet); rough = mix(rough, 0.8, foam); coat = 0.7 * wet * (1.0 - foam); open = 1.0;
    break;
  }
  case 4: {
    vec3 w = p * 8.0 + vec3(tide * 0.4, 0.0, tide * 0.3); w += sin(w.yzx * 0.9 + tide) * 0.55; w += sin(w.zxy * 1.3 - tide * 0.7) * 0.5;
    float net = abs(sin(w.x) * cos(w.z)) + 0.25 * abs(sin(w.y * 1.3 + w.x)), line = smoothstep(0.20, 0.02, net);
    earth = mix(low * mix(0.80, 1.05, smoothstep(0.0, 1.0, net)), vec3(0.80, 1.0, 0.97), line * 0.6); lean = vec3(cos(w.x), 0.0, sin(w.z)) * 0.07; rough = 0.07; coat = 1.0; open = 1.0;
    break;
  }
  default: {
    // 雪の原と、磨いたように平らな氷。雪の縁は、厚くてまるい
    float h = drift(p), e = 0.012; vec3 up = vec3(drift(p + vec3(e, 0.0, 0.0)) - h, 0.0, drift(p + vec3(0.0, 0.0, e)) - h) / e; float ice = smoothstep(0.418, 0.430, h), rim = smoothstep(0.33, 0.425, h) * (1.0 - ice);
    // 風がなでた、浅いうねり。ところどころで、雪の粒が光る
    vec3 w = p * vec3(9.0, 9.0, 17.0) + sin(p.zxy * 6.0) * 1.5, puff = vec3(cos(w.x) * sin(w.z), 0.0, 1.5 * sin(w.x) * cos(w.z)); float heap = sin(w.x) * sin(w.z), shine = 0.0;
    vec3 c = p * 46.0, i = floor(c), f = fract(c) - 0.5; float r = fract(sin(dot(i, vec3(12.99, 78.23, 37.72))) * 43758.5); if (r > 0.9) shine = smoothstep(0.16, 0.04, length(f + (fract(vec3(r * 91.0, r * 57.0, r * 23.0)) - 0.5) * 0.5)) * (0.5 + 0.5 * sin(tide * 1.6 + r * 300.0));
    float vein = smoothstep(0.05, 0.0, abs(sin(p.x * 9.0 + sin(p.z * 7.0) * 1.4) * sin(p.z * 8.0 + sin(p.x * 6.0)))) * ice;
    earth = mix(mix(low * vec3(0.95, 0.98, 1.0), vec3(0.86, 0.91, 0.96), 0.56 + 0.26 * heap), low * vec3(0.55, 0.84, 1.0), ice); earth = mix(earth, vec3(0.92, 0.99, 1.0), vein * 0.55);
    earth = mix(earth, earth * vec3(0.52, 0.74, 0.92), smoothstep(0.50, 0.43, h) * ice); earth += shine * (1.0 - ice) * 0.9;
    lean = (up * (0.02 + 0.16 * rim * rim) + puff * 0.13) * (1.0 - ice); rough = mix(0.86, 0.06, ice); coat = mix(0.1, 1.0, ice); open = 1.0;
  }
  }
}`;
