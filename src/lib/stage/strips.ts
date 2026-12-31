/**
 * 撮影所の細長い灯りの映りこみ（自前のシェーダーの世界のため）。金物・革・ガラスは、これがないと、のっぺりして見える。
 * r は、目から見て跳ね返った向き。cold は、天井と縦の灯りの色、warm は、warmWay のほうから来る光の色
 */
export const STRIPS = `
float bar(vec3 r, vec2 way, float wide, float soft, float tall) { float x = r.x * way.y - r.z * way.x; return smoothstep(wide + soft, wide - soft, abs(x)) * smoothstep(-0.1 - soft, 0.1 + soft, dot(r.xz, way)) * smoothstep(tall + soft, tall - soft, abs(r.y - 0.12)) * wide / (wide + soft * 0.5); }
vec3 strips(vec3 r, float gloss, vec3 cold, vec3 warm, vec3 warmWay) {
  float soft = 0.03 + 0.60 * (1.0 - gloss) * (1.0 - gloss); vec2 to = normalize(warmWay.xz + 1e-4);
  return cold * (1.5 * bar(r, vec2(-0.55, 0.835), 0.045, soft, 0.80) + 0.9 * bar(r, vec2(0.88, 0.475), 0.10, soft, 0.62) + 0.7 * bar(r, vec2(-0.95, -0.31), 0.07, soft, 0.70) + 1.3 * smoothstep(0.72 - soft, 0.80 + soft, r.y) + 0.10 * smoothstep(-0.2, 0.5, r.y)) + warm * 0.8 * bar(r, to, 0.16, soft, 0.5);
}`;
