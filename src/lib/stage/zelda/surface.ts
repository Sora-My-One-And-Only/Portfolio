import type { Texture } from 'three';
import canvasArt from '../../../assets/scenes/zelda/canvas.webp';
import cliffArt from '../../../assets/scenes/zelda/cliff.webp';
import hideArt from '../../../assets/scenes/zelda/hide.webp';
import ironArt from '../../../assets/scenes/zelda/iron.webp';
import knitArt from '../../../assets/scenes/zelda/knit.webp';
import ruinArt from '../../../assets/scenes/zelda/ruin.webp';
import woodArt from '../../../assets/scenes/zelda/wood.webp';
import { tiled } from '../load';

/**
 * 物の表面の絵（scripts/make-zelda-surfaces.py）。cliff は崖・山・草原の石、ruin は古い塔と石の壁、wood は板と薪、iron は鍋・箱の金具・鉄の板、canvas・knit・hide は、うさぎの麻布・毛糸・革。
 * 色は持たず、明るさ（r）・面の向き（g が右、b が上）・もう 1 つの色の混ざりぐあい（a）だけを持つ。色は、着せる物ごとに決める
 */
const art = () => ({ value: null as Texture | null });
export const [cliff, ruin, wood, iron, canvas, knit, hide] = Array.from({ length: 7 }, art);
export async function surfaces() { const all = await Promise.all([cliffArt, ruinArt, woodArt, ironArt, canvasArt, knitArt, hideArt].map(url => tiled(url, false))); [cliff, ruin, wood, iron, canvas, knit, hide].forEach((one, i) => { one.value = all[i]; }); }

/**
 * 岩の絵を貼る GLSL。hewn は、絵の 1 点（絵の縦は、下向きに数えるので、裏返して読む）。
 * faced は、場所 p（m）へ、面の向きに合わせて 3 方向から貼る。way を、絵の凹凸の分だけ傾け、明るさともう 1 つの色を返す
 * if の中で貼るときは、となりの画素との差（x・y）を、外で取って渡す（中で取らせると、どの画素でも絵を読んでしまい、省いたことにならない）
 */
export const HEWN = `
uniform sampler2D hewnArt;
vec4 hewn(vec2 q) { return texture2D(hewnArt, vec2(q.x, -q.y)); }
vec4 hewn(vec2 q, vec2 x, vec2 y) { return textureGrad(hewnArt, vec2(q.x, -q.y), vec2(x.x, -x.y), vec2(y.x, -y.y)); }
vec2 blend(vec4 a, vec4 b, vec4 c, inout vec3 way, float deep) {
  vec3 k = abs(way); k = k * k * k; k /= k.x + k.y + k.z; vec2 u = (a.gb - 0.5) * k.x, v = (b.gb - 0.5) * k.z, w = (c.gb - 0.5) * k.y;
  way = normalize(way + 2.0 * deep * vec3(v.x + w.x, u.y + v.y, u.x + w.y));
  return a.ra * k.x + b.ra * k.z + c.ra * k.y;
}
vec2 faced(vec3 p, inout vec3 way, float deep) { return blend(hewn(p.zy), hewn(p.xy), hewn(p.xz), way, deep); }
vec2 faced(vec3 p, vec3 x, vec3 y, inout vec3 way, float deep) { return blend(hewn(p.zy, x.zy, y.zy), hewn(p.xy, x.xy, y.xy), hewn(p.xz, x.xz, y.xz), way, deep); }`;

/** 貼る場所（uv）の付いた物へ、絵を貼る GLSL。p は世界の場所。絵の右と上が、物のどちらを向くかは、となりの画素との差から知る */
export const GRAINED = `
vec2 grained(vec2 uv, vec3 p, inout vec3 way, float deep) {
  vec2 q = vec2(uv.x, -uv.y), qx = dFdx(q), qy = dFdy(q); vec3 a = cross(dFdy(p), way), b = cross(way, dFdx(p)), right = a * qx.x + b * qy.x, up = a * qx.y + b * qy.y;
  vec4 c = hewn(q); way = normalize(way + 2.0 * deep * inversesqrt(max(1e-20, max(dot(right, right), dot(up, up)))) * ((c.g - 0.5) * right + (c.b - 0.5) * up));
  return c.ra;
}`;
