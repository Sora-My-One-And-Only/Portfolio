import { DoubleSide } from 'three';
import { type Cut, type Hair, hairs } from '../pelt';
import { type Look, NEAR, skin } from './look';

/** 毛の材料。生え方は lib/stage/pelt と同じで、光だけを、この夜のものにする。gust は、風で毛先がなびく強さ */
export function pelt({ uniforms = {}, head = '', lib = '', paint = '', shade = false, stray = 0.7, gust = 1, ...cut }: Cut & Pick<Look, 'uniforms' | 'head' | 'lib' | 'paint' | 'shade'> & { stray?: number; gust?: number }): Hair {
  const set = hairs(cut, 'vRest'), one = skin({
    ...NEAR, shade, side: cut.sheet ? DoubleSide : undefined, uniforms: { ...uniforms, ...set.own }, head: `${set.head}\n${head}`, lib: `uniform sampler2D strands; ${set.lib}\n${lib}`,
    move: `vec3 objectNormal = n, transformed = p; ${set.vertex} p = transformed; vec3 blow = transpose(mat3(m)) * vec3(0.55 + 0.45 * sin(time * 2.1 + p.y * 7.0 + p.x * 3.0), 0.10 * sin(time * 3.7 + p.x * 9.0), 0.25); p += blow * vLong * vHigh * vHigh * ${(0.42 * gust).toFixed(3)}; vRay = transpose(mat3(m)) * ((m * vec4(p, 1.0)).xyz - cameraPosition);`,
    paint: `vec4 diffuseColor = vec4(base, 1.0); ${set.fragment} gloss = 0.0; metal = 0.0; ${paint} ${set.tone} base = diffuseColor.rgb; alpha = diffuseColor.a;
  vec3 flat_ = n; n = normalize(n + ${stray.toFixed(2)} * (lieBy.x * vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) + lieBy.y * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]))); ${shade ? 'open = sunlit(vAt + flat_ * 0.06 + v * 0.05);' : ''}`,
  });
  one.alphaToCoverage = true; const drop = one.dispose.bind(one); one.dispose = () => { drop(); set.drop(); };
  return Object.assign(one, { many: set.many });
}
