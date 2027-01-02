/** 道の幅の半分（建物の壁まで。m） */
export const HALF = 5.6;
/** ガス灯の場所：道のどちら側（-1 が左）と、奥行き（m） */
export const POSTS: [side: number, z: number][] = [[-1, 0.4], [1, -4.5], [-1, -9.5], [1, -14.5], [-1, -20], [1, -26], [-1, -33]];
/** 道のまん中から、灯りまで・足もとの高さ・炎の高さ（m） */
export const POST_X = 3.55, POST_Y = 0.12, FLAME_Y = 3.43;

const row = (side: number) => `vec4(${[...POSTS.filter(([s]) => s === side).map(([, z]) => z), 90, 90].slice(0, 4).map(z => z.toFixed(1)).join(', ')})`;
/**
 * ガス灯の光を、場所から計算する GLSL。明かりを灯りの数だけ置くと、材料がぜんぶ重くなるので、街の石だけが、自分で受け取る。
 * gas(場所, 面の向き, どちら側の灯り)。side は -1 か 1
 */
export const GAS = `
vec4 flames(float side) { return side < 0.0 ? ${row(-1)} : ${row(1)}; }
float gas(vec3 p, vec3 n, float side) {
  vec4 z = flames(side) - p.z; float x = side * ${POST_X.toFixed(2)} - p.x, y = ${FLAME_Y.toFixed(2)} - p.y;
  vec4 far = x * x + y * y + z * z, facing = max(n.x * x + n.y * y + n.z * z, 0.0);
  return dot(facing * inversesqrt(far) / (far + 0.3), vec4(1.0));
}`;
