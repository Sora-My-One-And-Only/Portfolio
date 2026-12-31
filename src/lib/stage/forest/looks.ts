import type { Texture } from 'three';
import { dress, per, undress, worn } from '../skins';
import { DoubleSide, stuff } from '../stuff';
import { TRIPLANAR } from '../triplanar';
import { weaves } from '../weave';

/** 部品の metal に足す番号（lib/stage/stuff の kind の 2 倍。14 までは、生地 lib/stage/weave の KIND）。木は、木目の走る向きごと。照りを 0.3 より上げると、塗った木になる */
export const GRAIN = { x: 16, y: 18, z: 20 } as const, /** 潮と日にさらされた、灰色の木 */ OLD = { x: 22, y: 24, z: 26 } as const, STONE = 28, /** 自分で光るもの。照りが、明るさになる */ LIT = 30, /** 雪の積もらない、ふつうの面 */ BARE = 32;
/** 島の物の材料。1 つの材料で、木・石・布・灯りを、部品の番号で塗り分ける。上を向いた面には、冬、雪が積もる */
export async function looks(small: boolean, env: Texture) {
  const sharp = small ? 4 : 8, [pine, timber, rock, wear] = await Promise.all([dress('wood-pine', 0.86, sharp), dress('wood-timber', 0.86, sharp), dress('boulder-lichen', 0.80, sharp), weaves(['canvas', 'wool', 'knit', 'leather'], sharp)]);
  const own = { ...worn('pine', pine), timberArt: { value: timber.art }, rockArt: { value: rock.art }, rockNor: { value: rock.nor }, snow: { value: 0 }, /** 灯りのともり具合 */ glow: { value: 1 } };
  const paint = `vec3 face_ = normalize(vFace), q_ = vSpot, dx_ = dFdx(vSpot), dy_ = dFdy(vSpot), w_ = weigh(face_, 6.0); float big_ = n3(vSpot * 1.7 + 4.0); bend_ = vec3(0.0); bool bare_ = kind == ${BARE / 2}; metal = clamp(metal, 0.0, 1.0);
if (kind >= 8 && kind <= 10) { vec3 q = kind == 8 ? q_ : kind == 9 ? q_.yxz : q_.zyx, a = kind == 8 ? dx_ : kind == 9 ? dx_.yxz : dx_.zyx, b = kind == 8 ? dy_ : kind == 9 ? dy_.yxz : dy_.zyx, w = kind == 8 ? w_ : kind == 9 ? w_.yxz : w_.zyx; w.x *= 0.6; w /= w.x + w.y + w.z; vec3 art = around(pineArt, q, a, b, w, ${per(pine)} * 1.25) * ${pine.gain.toFixed(3)}; float coat = smoothstep(0.26, 0.52, gloss); diffuseColor.rgb *= mix(art, vec3(dot(art, vec3(0.34, 0.5, 0.16))) * 0.5 + 0.5, coat * 0.85) * (0.94 + 0.12 * big_); ${small ? '' : `vec3 n = aroundBend(pineNor, q, a, b, w, ${per(pine)} * 1.25); bend_ = (kind == 8 ? n : kind == 9 ? n.yxz : n.zyx) * mix(0.75, 0.22, coat);`} metal = 0.0; kind = 0; }
if (kind >= 11 && kind <= 13) { vec3 q = kind == 12 ? q_ : kind == 11 ? q_.yxz : q_.xzy, a = kind == 12 ? dx_ : kind == 11 ? dx_.yxz : dx_.xzy, b = kind == 12 ? dy_ : kind == 11 ? dy_.yxz : dy_.xzy, w = kind == 12 ? w_ : kind == 11 ? w_.yxz : w_.xzy; diffuseColor.rgb *= around(timberArt, q, a, b, w, ${per(timber)} * 0.95) * ${timber.gain.toFixed(3)}; metal = 0.0; kind = 0; }
if (kind == ${STONE / 2}) { vec3 art = around(rockArt, q_, dx_, dy_, w_, ${per(rock)} * 2.2); float grey = dot(art, vec3(0.2, 0.3, 0.5)) * 3.1; diffuseColor.rgb *= mix(vec3(grey), art * ${rock.gain.toFixed(3)}, 0.16) * (0.90 + 0.2 * big_); bend_ = aroundBend(rockNor, q_, dx_, dy_, w_, ${per(rock)} * 2.2) * 0.9; gloss = 0.16; metal = 0.0; kind = 0; }
if (kind == ${LIT / 2}) { glow_ = gloss; gloss = 0.4; metal = 0.0; kind = 0; } if (bare_) kind = 0;
float cap = bare_ || glow_ > 0.0 ? 0.0 : snow * smoothstep(0.62, 0.86, face_.y + 0.22 * (n3(vSpot * 6.0) - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.855, 0.925), cap); if (cap > 0.5) kind = 0; gloss = mix(gloss, 0.16, cap); metal *= 1.0 - cap; bend_ *= 1.0 - cap;`;
  const base = { env, own: { ...wear.own, ...own }, wear, head: `${TRIPLANAR} float glow_ = 0.0; vec3 bend_ = vec3(0.0);`, paint, shine: 'lit += diffuseColor.rgb * glow_ * 6.0 * glow; normal = normalize(normal + normalMatrix * bend_);', shaded: 0.86 };
  const all = {
    kit: stuff({ ...base, shiny: 0.55 }),
    /** 両面の見える、薄いもの（布・紙・帆） */
    thin: stuff({ ...base, shiny: 0.4, side: DoubleSide }),
    /** 住人の服と顔。雪は積もらない */
    cloth: stuff({ env, wear, shiny: 0.5, shaded: 0.8, fine: '1.35', crumple: '0.30' }),
    glass: stuff({ env, shiny: 0.8, clear: 0.16, paint: 'metal = 0.0; gloss = 0.96;' }),
  };
  return { ...all, own, env, wear, drop() { Object.values(all).forEach(one => one.dispose()); undress({ pine, timber, rock }); wear.drop(); } };
}
export type Looks = Awaited<ReturnType<typeof looks>>;
