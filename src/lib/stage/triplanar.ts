/**
 * どちらを向いた面にも、くり返しの絵を貼る GLSL（3 つの向きから写して、面の向きで混ぜる）。
 * q は場所（m）、dx・dy はその変わり方（分かれ道の前に取っておく）、w は weigh の重み、k は 1 ÷ くり返しの大きさ
 */
export const TRIPLANAR = `
vec3 weigh(vec3 n, float sharp) { vec3 w = pow(abs(n), vec3(sharp)); return w / (w.x + w.y + w.z); }
vec3 around(sampler2D t, vec3 q, vec3 dx, vec3 dy, vec3 w, vec2 k) { return textureGrad(t, q.zy * k, dx.zy * k, dy.zy * k).rgb * w.x + textureGrad(t, q.xz * k, dx.xz * k, dy.xz * k).rgb * w.y + textureGrad(t, q.xy * k, dx.xy * k, dy.xy * k).rgb * w.z; }
vec3 aroundBend(sampler2D t, vec3 q, vec3 dx, vec3 dy, vec3 w, vec2 k) {
  vec2 x = textureGrad(t, q.zy * k, dx.zy * k, dy.zy * k).xy - 0.5, y = textureGrad(t, q.xz * k, dx.xz * k, dy.xz * k).xy - 0.5, z = textureGrad(t, q.xy * k, dx.xy * k, dy.xy * k).xy - 0.5;
  return (vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z) * 2.0;
}`;
