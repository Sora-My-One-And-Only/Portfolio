import { type Material, MeshBasicMaterial, type Vector3 } from 'three';
import { TRUE } from '../shades';

/**
 * 旅の手引きの刷り方。特色 4 版（赤・青・黄・紺）の濃さに分け、濃さを数段にそろえて、紙の色に重ねる。
 * 背景の絵（scripts/make-mario-prints.py）と同じ式。片方だけ変えない
 */
const PAPER = [255, 247, 232], INKS = [[226, 58, 38], [0, 139, 176], [255, 196, 46], [30, 32, 66]], STEPS = 5;
const dense = INKS.map(ink => ink.map(v => -Math.log(Math.max(v / 255, 0.012)))), f = (v: number) => v.toFixed(5), vec = (v: number[]) => `vec${v.length}(${v.map(f).join(', ')})`;
/** 3 つのインクの濃さを、まとめて色へ直す行列（列がインク）と、その逆・ころがし */
const [r, b, y] = dense, M = [...r, ...b, ...y], T = [0, 1, 2].flatMap(i => [r[i], b[i], y[i]]);
const power = (() => { let v = [1, 1, 1], size = 1; for (let n = 0; n < 40; n++) { const m = [0, 1, 2].map(i => r[i] * v[0] + b[i] * v[1] + y[i] * v[2]), w = [r, b, y].map(k => k[0] * m[0] + k[1] * m[1] + k[2] * m[2]); size = Math.hypot(...w); v = w.map(k => k / size); } return 1 / size; })();
const PRINT = `${TRUE}
vec3 printed(vec3 light) {
  vec3 x = max(light, 0.0) * 1.35, c = pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0), vec3(1.0 / 2.2)); c = clamp(mix(vec3(dot(c, vec3(0.30, 0.59, 0.11))), c, 1.22), 0.0, 1.0);
  const mat3 m = mat3(${M.map(f).join(', ')}), t = mat3(${T.map(f).join(', ')}); const vec3 key = ${vec(dense[3])}, paper = ${vec(PAPER.map(v => v / 255))};
  float dark = clamp((0.40 - max(c.r, max(c.g, c.b))) / 0.30, 0.0, 1.0); vec3 d = -log(clamp(c / paper, 0.035, 1.0)) - dark * key * 0.8, k = clamp(inverse(m) * d, 0.0, 1.0);
  for (int i = 0; i < 8; i++) k = clamp(k - t * (m * k - d) * ${f(power)}, 0.0, 1.0);
  vec4 s = vec4(k, dark) * ${STEPS.toFixed(1)}, g = clamp((fract(s) - 0.36) / 0.28, 0.0, 1.0); s = (floor(s) + g * g * (3.0 - 2.0 * g)) / ${STEPS.toFixed(1)};
  return back(paper * exp(-(m * s.xyz + key * s.w)));
}`;
/** 刷られた姿と、本物の姿の間 */
export interface Press {
  /** 紙からの起き上がり：0 で平たい絵、1 で本物（ばねで、行きすぎることもある） */ rise: { value: number };
  /** 本物へ変わり始めた所（世界の座標）と、そこから広がった半径 */ from: { value: Vector3 }; reach: { value: number };
}
const FLAT = '#include <project_vertex>\n{ vec4 flat_ = projectionMatrix * vec4(mvPosition.xy, (mvPosition.z + cameraPosition.z) * pressRise - cameraPosition.z, 1.0); gl_Position = vec4(flat_.xy, gl_Position.z / gl_Position.w * flat_.w, flat_.w); }';
/** 何も描かずに、奥の物だけを隠す面。うしろのページの絵を、箱の口から見せる */
export function pit(press: Press) {
  const one = new MeshBasicMaterial({ colorWrite: false }); one.customProgramCacheKey = () => 'mario-pit';
  one.onBeforeCompile = shader => { shader.uniforms.pressRise = press.rise; shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float pressRise;').replace('#include <project_vertex>', FLAT); }; return one;
}
/** 材料を、刷られた姿にもなれるようにする。もとの材料は変えない。プログラムは、同じ材料どうしで使い回す */
export function pressed<T extends Material>(look: T, press: Press): T {
  const one = look.clone(), first = look.onBeforeCompile, key = look.customProgramCacheKey(), many = (look as unknown as { many?: number }).many;
  one.customProgramCacheKey = () => `${key}-pressed`;
  // 毛のすき間は、透けたまま重ねる（置き換えると、毛先の透けた分が、下の物の濃さまで薄くする）
  if (look.alphaToCoverage) one.transparent = true;
  one.onBeforeCompile = (shader, renderer) => {
    first.call(one, shader, renderer); Object.assign(shader.uniforms, { pressRise: press.rise, pressFrom: press.from, pressReach: press.reach });
    // 奥行きだけを紙へつぶす。光の当たり方は、起き上がった形のまま計算するので、平たくても立体に描かれた絵に見える
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float pressRise;').replace('#include <project_vertex>', FLAT);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 pressFrom; uniform float pressReach;\n${PRINT}`).replace('#include <opaque_fragment>', `{ float d = pressReach - distance(vWorld, pressFrom); if (d < 0.06) { vec3 old = printed(outgoingLight); outgoingLight = mix(old, outgoingLight, smoothstep(0.0, 0.05, d)); outgoingLight = mix(outgoingLight, vec3(3.0, 2.8, 2.4), smoothstep(0.035, 0.0, abs(d - 0.02)) * step(0.02, pressReach)); } }\n#include <opaque_fragment>`);
  };
  return many === undefined ? one : Object.assign(one, { many });
}
