import { DoubleSide, type ShaderMaterial } from 'three';
import { type Cut, type Hair, hairs } from '../pelt';
import { stuff } from './look';

export interface Pelt extends Cut { uniforms?: ShaderMaterial['uniforms']; head?: string; /** 色の側だけの下ごしらえ */ lib?: string; paint?: string; /** 1 本ごとの向きのばらつき。日が斜めに当たる薄いものでは、小さくする（まだらに見えるため） */ stray?: number }
/** 毛の材料。生え方は lib/stage/pelt と同じで、光と空気と風だけを、この土地のものにする。peltOn で、形に生やす */
export function pelt({ uniforms = {}, head = '', lib = '', paint = '', stray = 0.7, ...cut }: Pelt): Hair {
  const set = hairs(cut, 'vRest'), one = stuff({
    side: cut.sheet ? DoubleSide : undefined, dirt: 0.10, uniforms: { ...uniforms, ...set.own }, head: `${set.head}\n${head}`, lib: `uniform sampler2D strands; ${set.lib}\n${lib}`,
    // 毛先は、風に押される
    sway: `vec3 objectNormal = n, transformed = p; ${set.vertex} p = transformed; vec3 blow = transpose(mat3(m)) * vec3(gust((m * vec4(p, 1.0)).xz), 0.0).xzy; p += blow * vLong * vHigh * vHigh * 0.45; vRay = transpose(mat3(m)) * ((m * vec4(p, 1.0)).xyz - cameraPosition);`,
    paint: `vec4 diffuseColor = vec4(base, 1.0); ${set.fragment} gloss = 0.05; metal = 0.0; ${paint} ${set.tone} base = diffuseColor.rgb; clear = diffuseColor.a;
      vec3 flat_ = n; n = normalize(n + ${stray.toFixed(2)} * (lieBy.x * vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) + lieBy.y * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]))); sun = sunlit(at + flat_ * 0.05 + sunWay * 0.05);`,
  });
  one.alphaToCoverage = true; const drop = one.dispose.bind(one); one.dispose = () => { drop(); set.drop(); };
  return Object.assign(one, { many: set.many });
}
