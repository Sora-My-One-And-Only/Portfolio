import type { Surface } from './surfaces';

/** れんが 1 つ分の升目（m。目地を含む）。段ごとに、半分ずつずらして積む */
export const BRICK = { long: 0.225, high: 0.075 };

/** れんがの壁を、stuff に渡す形で。形は平らなままで、1 つずつの色・大きさ・欠けと、奥まった灰色の目地を、画素ごとに決める。土の質感は、れんがごとに、絵の違う所から切り取る（同じ絵のくり返しに見えない）。after は、そのあとに足す GLSL（すす・雨だれ） */
export const masonry = ({ art, mat, gain, size: [size], keep }: Surface, after = '') => ({
  uniforms: { art: { value: art }, mat: { value: mat! } },
  lib: `uniform sampler2D art, mat;
    void bricks(vec2 p, float g, inout vec3 base, inout vec3 n, inout float gloss) {
      const vec2 cell = vec2(${BRICK.long}, ${BRICK.high}); vec2 wide = fwidth(p), gx = dFdx(p) / ${size.toFixed(3)}, gy = dFdy(p) / ${size.toFixed(3)}, q = p / cell; float px = max(wide.x, wide.y), row = floor(q.y); q.x += 0.5 * mod(row, 2.0);
      vec2 id = vec2(floor(q.x), row); vec3 r = h3(id + 0.5), s = h3(id.yx * 1.7 + 31.0); vec2 at = p / ${size.toFixed(3)} + r.zx * 7.0; vec3 clay = textureGrad(art, at, gx, gy).rgb * ${gain.toFixed(3)}, cut = textureGrad(mat, at, gx, gy).rgb;
      // 1 つずつ、大きさと置き場所が、数ミリ違う。角は丸く、やわらかい所から欠けている
      vec2 c = (fract(q) - 0.5) * cell - (s.xy - 0.5) * vec2(0.005, 0.003), far = abs(c) - (cell * 0.5 - 0.0048 - vec2(0.004, 0.0024) * r.xy) + 0.007; float edge = length(max(far, 0.0)) + min(max(far.x, far.y), 0.0) - 0.007 + (0.52 - cut.b) * 0.012 * s.z;
      float near = 1.0 - smoothstep(0.005, 0.018, px), on = smoothstep(px * 0.55 + 0.0010, -px * 0.55 - 0.0010, edge), rim = smoothstep(-0.009, -0.001, edge) * on * near; vec2 way = far.x > far.y ? vec2(sign(c.x), 0.0) : vec2(0.0, sign(c.y));
      vec3 tone = mix(vec3(0.86, 0.94, 1.04), vec3(1.14, 1.00, 0.90), r.x) * (0.62 + 0.66 * r.y); if (s.x > 0.90) tone *= vec3(0.50, 0.56, 0.66); clay = mix(vec3(dot(clay, vec3(0.30, 0.55, 0.15))), clay, ${keep.toFixed(2)}) * tone;
      vec3 joint = vec3(0.235, 0.226, 0.208) * (0.70 + 0.55 * g) * mix(1.0, 0.62 + 0.38 * smoothstep(0.0, 0.004, edge), near); base *= mix(joint, clay * (0.92 + 0.16 * g), on); gloss = mix(0.03, 0.11 + 0.06 * r.z, on);
      n = normalize(n + vec3(way * rim * 0.85 - way * (1.0 - on) * near * 0.35 + (cut.rg * 2.0 - 1.0) * 1.1 * on * near, 0.0));
    }`,
  paint: `bricks(abs(rest.z) > 0.7 ? vSpot.xy : vSpot.zy, g, base, n, gloss); ${after}`,
});
