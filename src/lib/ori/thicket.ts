import bramble from '../../assets/scenes/ori/bramble.webp?url';

/**
 * 四方から真ん中へ伸びてくる枝（scripts/bake/ori-wood.js の bramble）。赤と緑 = 面の向き、青 = 陰り。
 * grow が 0 から 1.1 へ進むと、端から真ん中へ、先のとがった枝が伸びていく。返す色は、透け具合を掛けたあとのもの。使う側で art（sampler2D）と、finale/gl の NOISE を用意する
 */
export const THICKET = `
vec4 thicket(vec2 p, float wide, float grow, float light) { bool tall = wide < 1.0; vec2 q = tall ? vec2(p.y, -p.x) / wide : p; float s = max((tall ? 1.0 / wide : wide) / 2.0, 1.0); q /= s; if (abs(q.x) > 2.0 || abs(q.y) > 1.0) return vec4(0.0); vec4 t = texture(art, vec2(q.x / 2.0, -q.y) * 0.5 + 0.5); if (t.a < 0.01) return vec4(0.0); t.rgb /= t.a;
  vec2 n = t.rg * 2.0 - 1.0; if (tall) n = vec2(-n.y, n.x); float flat0 = length(n), nz = sqrt(max(0.0, 1.0 - flat0 * flat0)), far = length(q * vec2(0.62, 1.0)), when = 1.0 - far / 1.22 + 0.13 * flat0 + 0.24 * (noise(q * 2.6 + 4.0) - 0.5), a = t.a * smoothstep(0.0, 0.035, grow - when); if (a <= 0.0) return vec4(0.0);
  float d = length(p) + 0.001; vec2 to = -p / d; float lit = max(dot(n, to), 0.0), fall = 1.0 / (1.0 + d * d * 2.2), tip = exp(-max(grow - when, 0.0) * 9.0) * step(grow, 1.05);
  vec3 k = vec3(0.115, 0.082, 0.30) * (0.10 + 1.1 * t.b) * (0.55 + 0.45 * n.y) + light * fall * vec3(0.44, 0.60, 1.0) * (t.b * (0.75 * lit + 0.18 * nz) + 0.75 * pow(1.0 - nz, 1.7) * lit) + vec3(0.30, 0.46, 1.0) * tip * 0.35 * light; return vec4(k * a, a); }`;
/** 枝の絵を、描き先へ渡す。texture を渡すと、その中へ入れる */
export async function picture(gl: WebGL2RenderingContext, texture = gl.createTexture()) {
  const image = await createImageBitmap(await (await fetch(bramble)).blob()); gl.bindTexture(gl.TEXTURE_2D, texture); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value); return texture;
}
