import type { Texture } from 'three';
import table from '../../assets/surfaces/gpt/table.json';
import { skinUrl, tiling } from './skins';

/** 物の生地の種類。parts の bit に渡す metal に足す（metal は 0〜1 のまま。stuff が、読むときに分ける） */
export const KIND = { plain: 0, leather: 2, canvas: 4, wool: 6, knit: 8, steel: 10, bone: 12, fur: 14 } as const;
export type Weave = Exclude<keyof typeof KIND, 'plain'>;
const FILE: Record<Weave | 'fold', string> = { leather: 'leather-worn', canvas: 'cloth-canvas', wool: 'cloth-wool', knit: 'cloth-knit', steel: 'metal-worn', bone: 'bone-old', fur: 'fur-plush', fold: 'cloth-folds' };
/** くり返し 1 回分の、うさぎの上での大きさ（m）。人形なので、布の目は、ほんものより大きく見せる */
const TILE: Record<Weave | 'fold', number> = { leather: 0.34, canvas: 0.22, wool: 0.21, knit: 0.26, steel: 0.52, bone: 0.46, fur: 0.30, fold: 0.62 };
/** 種類ごとの、凹凸の強さ・明暗の強さ・照りの直し方（s は、むら。0.5 が平均） */
const FEEL: Record<Weave, [bend: number, shade: number, gloss: string]> = {
  leather: [0.85, 0.85, 'gloss = clamp(gloss + (s - 0.5) * 0.55, 0.05, 0.8);'], canvas: [0.80, 0.80, 'gloss = min(gloss, 0.16);'], wool: [0.70, 0.80, 'gloss = min(gloss, 0.14);'], knit: [0.95, 0.90, 'gloss = min(gloss, 0.10);'],
  steel: [0.60, 0.55, 'gloss = clamp(gloss + (s - 0.5) * 0.8, 0.12, 0.92);'], bone: [0.90, 0.95, 'gloss = clamp(gloss + (s - 0.5) * 0.4, 0.05, 0.7);'], fur: [0.80, 0.85, 'gloss = min(gloss, 0.14);'],
};

const open = new Map<string, Promise<Texture>>(), users = new Map<string, number>();
/** 使う生地。own と head を stuff に渡すと、部品の種類ごとに、その生地を着せる */
export interface Wear { own: Record<string, { value: unknown }>; head: string; on: string; drop(): void }
/**
 * GPT の生地（R・G = 面の向き、B = 明暗のむら）を、形の中の場所で、三方向から貼る。色は、部品の色のまま。
 * 布と革には、大きな折りじわ（fold）も重ねる
 */
export async function weaves(kinds: Weave[], sharp = 8): Promise<Wear> {
  const names = [...kinds, 'fold' as const], maps = await Promise.all(names.map(one => { users.set(one, (users.get(one) ?? 0) + 1); if (!open.has(one)) open.set(one, tiling(skinUrl(FILE[one], 'mat'), false, sharp)); return open.get(one)!; }));
  const per = (one: Weave | 'fold') => { const [w, h] = (table as unknown as Record<string, { size: [number, number] }>)[FILE[one]].size; return `vec2(${(1 / TILE[one]).toFixed(4)}, ${(w / h / TILE[one]).toFixed(4)})`; }, soft = (one: Weave) => ['leather', 'canvas', 'wool'].includes(one);
  return {
    own: Object.fromEntries(names.map((one, i) => [`${one}Mat`, { value: maps[i] }])),
    head: `vec3 matBend; float matShade;
void lay3(sampler2D t, vec3 p, vec3 dx, vec3 dy, vec3 w, vec2 k, float much) { vec3 a = textureGrad(t, p.zy * k, dx.zy * k, dy.zy * k).rgb, b = textureGrad(t, p.xz * k, dx.xz * k, dy.xz * k).rgb, c = textureGrad(t, p.xy * k, dx.xy * k, dy.xy * k).rgb; matBend += (vec3(0.0, a.y - 0.5, a.x - 0.5) * w.x + vec3(b.x - 0.5, 0.0, b.y - 0.5) * w.y + vec3(c.x - 0.5, c.y - 0.5, 0.0) * w.z) * 2.0 * much; matShade = a.b * w.x + b.b * w.y + c.b * w.z; }`,
    // spot（m）・face（形の中の面の向き）・kind・much（生地の濃さ）・crumple（折りじわの強さ）を使い、色・照りを直し、matBend を残す
    on: `{ matBend = vec3(0.0); matShade = 0.5; vec3 w = pow(abs(face), vec3(6.0)), dx = dFdx(spot), dy = dFdy(spot); w /= w.x + w.y + w.z; float s = 0.5;
${kinds.map(one => `if (kind == ${KIND[one] / 2}) { lay3(${one}Mat, spot, dx, dy, w, ${per(one)}, ${FEEL[one][0].toFixed(2)} * much); s = mix(0.5, matShade, much); diffuseColor.rgb *= mix(1.0, s * 2.0, ${FEEL[one][1].toFixed(2)}); ${FEEL[one][2]}${soft(one) ? ` if (crumple > 0.0) { lay3(foldMat, spot + 0.13, dx, dy, w, ${per('fold')}, crumple); diffuseColor.rgb *= mix(1.0, matShade * 2.0, 0.55 * min(crumple, 1.0)); }` : ''} }`).join('\n')} }`,
    drop() { names.forEach(one => { const left = (users.get(one) ?? 1) - 1; users.set(one, left); if (!left) { void open.get(one)?.then(map => map.dispose()); open.delete(one); } }); },
  };
}
/** 縫い目。seam は、線からの離れ d と、線に沿った長さ s（どちらも m）から、溝と糸の濃さを返す。sew で、色と照りに縫い付ける */
export const SEAM = `vec2 seam(float d, float s) { float t = abs(fract(s * 30.0) - 0.5) / 30.0; return vec2(smoothstep(0.0055, 0.0010, abs(d)), smoothstep(0.0046, 0.0026, length(vec2(abs(d) - 0.0125, max(0.0, t - 0.0095))))); }
void sew(inout vec3 c, inout float shine, vec2 k, vec3 thread) { c = mix(c * (1.0 - 0.72 * k.x), thread, k.y); shine = mix(shine, 0.18, k.y); }`;
/** 毛の、目と鼻のまわりだけ短くする長さ（lib/stage/doll の face に合わせる）。near が、いちばん近い縁までの離れ */
export const FACE = 'float near = min(length(vec3(abs(position.x), position.yz) - vec3(0.0975, 0.018, -0.214)) - 0.050, length(position - vec3(0.0, -0.050, -0.246)) - 0.014);';
/** 耳の内側の、うすい桃色。vStuff が、耳の幅と長さ */
export const PINK = 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.21, 0.23), smoothstep(0.34, 0.20, abs(vStuff.x - 0.5)) * smoothstep(0.05, 0.16, vStuff.y) * smoothstep(0.92, 0.72, vStuff.y) * 0.85);';
/** 帯の形（strip）で、uv に貼った生地の傾き by を、面 p の上の向きに直す */
export const ALONG = 'vec3 along(vec3 n, vec3 p, vec2 q, vec2 by) { vec3 a = cross(dFdy(p), n), b = cross(n, dFdx(p)), t = a * dFdx(q.x) + b * dFdy(q.x), u = a * dFdx(q.y) + b * dFdy(q.y); return (t * by.x + u * by.y) * inversesqrt(max(max(dot(t, t), dot(u, u)), 1e-20)); }';
