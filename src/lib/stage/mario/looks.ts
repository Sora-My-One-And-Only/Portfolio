import type { Texture } from 'three';
import { furs } from '../furs';
import { pelt } from '../pelt';
import { stuff } from '../stuff';
import { weaves } from '../weave';
import { SUIT } from './hare';
import { pit, type Press, pressed } from './ink';

/**
 * この世界の材料ひとそろい。1 は、手のひらほどの幅なので、布や革の目は細かくする。
 * どれも、刷られた姿にもなれるように、物ごとに press を掛けて使う（dressed）
 */
export async function looks(small: boolean, env: Texture, album: Texture) {
  const wear = await weaves(['leather', 'canvas', 'wool', 'steel', 'fur'], small ? 4 : 8), fur = furs(wear, small, '#ffe3c4', { shaded: 0.35 });
  const all = {
    ...fur,
    /** 帽子の毛織り：深い赤と、短いけば */
    felt: stuff({ wear, sheen: '#c23a20', fine: '1.15', crumple: '0.22', paint: 'much = 0.85; gloss = 0.10;' }),
    nap: pelt({ long: 0.0085, layers: small ? 3 : 6, every: true, lie: 1.4, thick: 0.30, streak: 2.2, root: 0.80, comb: 'vec3(0.25, -0.6, 0.6)', sheen: '#c23a20', shaded: 0.6, paint: '' }),
    /** 革・布・金物。どれになるかは、部品の番号（KIND）で決まる */
    kit: stuff({ wear, env, shiny: 0.9, fine: '1.1', crumple: '0.25', paint: 'if (kind == 5) much = 0.55;' }),
    /** うさぎの胴（上着・シャツ・ズボンの色分け） */
    suit: stuff({ wear, fine: '1.35', crumple: '0.45', paint: SUIT }),
    /** 焼き付けた塗りの鉄板。つやの下に、ごくわずかなうねりがある */
    paint: stuff({ env, shiny: 1.0, coat: 1, bump: '(n3(vSpot * 7.0) - 0.5) * 0.0016', paint: 'metal = 0.0; diffuseColor.rgb *= 0.94 + 0.10 * n3(vSpot * 2.4 + 3.0);' }),
    /** 黄色い車の塗り。部品の metal が 1 の車体には、市松の帯と、扉のすき間を描く */
    cab: stuff({ env, shiny: 1.0, coat: 1, paint: `float body_ = metal; metal = 0.0; if (body_ > 0.5) { vec2 q = vec2(vSpot.z, vSpot.y - 0.555) / 0.045; float side = smoothstep(0.55, 0.80, abs(normalize(vFace).x)), in_ = smoothstep(0.0, 0.08, q.y) * smoothstep(2.0, 1.92, q.y) * smoothstep(1.02, 1.00, abs(vSpot.z)), black = step(0.5, fract((floor(q.x) + floor(q.y)) * 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.86, 0.78, 0.60), vec3(0.012, 0.013, 0.018), black), side * in_);
      float gap = min(min(abs(vSpot.z - 0.36), abs(vSpot.z + 0.10)), abs(vSpot.z + 0.56)); gap = mix(1.0, gap, step(0.30, vSpot.y)); gap = min(gap, abs(vSpot.y - 0.30) + step(0.36, vSpot.z) + step(vSpot.z, -0.56)); float hood = abs(abs(vSpot.x) - 0.43) + step(vSpot.z, 0.42) + step(normalize(vFace).y, 0.5); float line = max(side * smoothstep(0.009, 0.004, gap), smoothstep(0.009, 0.004, hood)); diffuseColor.rgb *= 1.0 - 0.86 * line; gloss *= 1.0 - 0.7 * line; }` }),
    /** 磨いためっき */
    chrome: stuff({ env, shiny: 1.15, paint: 'metal = 1.0; gloss = 0.92; diffuseColor.rgb *= 0.96 + 0.05 * n3(vSpot * 9.0);' }),
    /** 電球：1 つずつの明るさは、instanceColor で決まる */
    bulb: stuff({ env, shiny: 0.8, paint: 'metal = 0.0; gloss = 0.8;', shine: 'lit += diffuseColor.rgb * dot(diffuseColor.rgb, vec3(0.9));' }),
    /** 絵はがき。頂点の色に、1 枚の中の場所、uv に番号が入っている（rack.ts）。絵は album に並べてある */
    card: stuff({ env, shiny: 0.35, own: { album: { value: album } }, paint: `float i = floor(gloss + 0.5), face = metal; vec2 q = (vColor.rg - vec2(0.0245, 0.0662)) / vec2(0.951, 0.8676); float in_ = face * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); vec2 cell = vec2(mod(i, 2.0), 5.0 - floor(i / 2.0)), u = (cell + clamp(q, vec2(0.004), vec2(0.996))) / vec2(2.0, 6.0); vec3 art = textureGrad(album, u, dFdx(vColor.rg) / vec2(2.0, 6.0), dFdy(vColor.rg) / vec2(2.0, 6.0)).rgb; diffuseColor.rgb = mix(vec3(0.86, 0.80, 0.68), art * 0.92, in_); gloss = 0.42 * face; metal = 0.0;` }),
    glass: stuff({ env, shiny: 1.5, paint: 'metal = 0.0; gloss = 0.95;' }), bead: stuff({ env, shiny: 1.3, coat: 1, paint: 'metal = 0.0;' }),
  };
  return {
    ...all, wear, env, /** 物 1 つぶんの材料。刷られた姿と、本物の姿を行き来する */ dressed: (press: Press) => ({ ...(Object.fromEntries(Object.entries(all).map(([name, look]) => [name, pressed(look, press)])) as typeof all), /** 奥の物だけを隠す面 */ hole: pit(press) }),
    /** 1 枚の紙に刷った絵。色の赤と緑が、紙の中の場所。fade が 0 で、まだ何も写っていない */
    page: (map: Texture, fade: { value: number }, press: Press) => pressed(stuff({ env, shiny: 0.35, own: { page: { value: map }, fade }, head: 'vec3 ink = vec3(0.0);', paint: 'metal = 0.0; gloss = 0.34; ink = mix(vec3(0.60, 0.55, 0.46), textureGrad(page, vColor.rg, dFdx(vColor.rg), dFdy(vColor.rg)).rgb, fade); diffuseColor.rgb = ink * 0.94;', shine: 'lit += ink * 0.42;' }), press),
    drop() { Object.values(all).forEach(one => one.dispose()); wear.drop(); },
  };
}
export type Looks = Awaited<ReturnType<typeof looks>>;
export type Dressed = ReturnType<Looks['dressed']>;
