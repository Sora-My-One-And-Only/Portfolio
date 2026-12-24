import { NOISE } from './gl';

/**
 * 穴が 1 点までつぶれたあとの、大爆発の背景。真ん中に宇宙の芯があり、そこから、炎と星雲と、星の爆発の残骸が、外へ流れ出し続ける。
 * 勢いが尽きると、里版の表紙の宇宙（cover/multiverse/space-shader.ts）と同じ、青緑・青紫・赤紫へ冷めて、下で動いている表紙の宇宙に溶け合う。
 * 切り替わった所が見えないよう、暗い所から先に透け、明るい筋は、表紙の宇宙の上に光として残ってから消える。真ん中の光は、最後まで残って、標志になる
 * （手前を飛ぶかけらと星くずは universe-shader.ts）。
 * 星雲と残骸は、宇宙望遠鏡の本物の写真（scripts/make-finale-worlds.py）。
 * 光は 1 回だけ、真っ白にはせず、消えるときはゆっくり。そのあとの芯の明るさは、揺らさない（光に敏感な人のため）。
 */
export const BANG_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D sky, shell;
uniform vec2 middle; uniform float aspect, age, settled, opened;
${NOISE}
// 絵は横長 3:2。画面より少し大きく張る
vec3 cosmos(vec2 p, float zoom) {
  vec2 at = p / zoom / max(1.0, aspect / 1.5);
  return texture(sky, 0.5 + at * vec2(0.6667, 1.0) * 0.94).rgb;
}
void main() {
  vec2 p = uv * vec2(aspect, 1.0) - middle;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  if (age < 0.0) {
    // 息を止めたような暗さの中に、1 点だけが残っている
    float tight = 0.0035 + 0.0015 * smoothstep(-0.5, 0.0, age);
    color = vec4(vec3(1.0, 0.72, 0.5) * exp(-pow(r / tight, 2.0)) + vec3(0.5, 0.1, 0.06) * exp(-r * 46.0) * 0.5, 1.0);
    return;
  }
  float cool = 1.0 - exp(-1.3 * age);
  float rough = fbm(dir * 2.6 + 2.0);
  float front = 2.2 * (1.0 - exp(-1.9 * age)) * (0.75 + 0.5 * rough);
  float inside = smoothstep(front, front * 0.72 - 0.02, r);

  // 流れ出す星雲。はじめは速く、だんだん落ち着くが、止まらない
  float flow = 1.1 * (1.0 - exp(-1.5 * age)) + 0.2 * age;
  float swirl = 0.16 * flow * exp(-r * 0.9);
  vec2 q = mat2(cos(swirl), -sin(swirl), sin(swirl), cos(swirl)) * p;
  vec2 warp = (vec2(noise(q * 4.0 + flow), noise(q * 4.0 - flow + 9.0)) - 0.5) * 0.05;
  vec3 light = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float phase = fract(flow * 0.5 + float(i) * 0.5);
    light += cosmos(q + warp * phase, 1.0 + 0.5 * phase + 1.1 * phase * phase) * (1.0 - abs(phase * 2.0 - 1.0));
  }
  // 明るい所から、外へ光が引きのびる
  vec3 streak = vec3(0.0);
  for (int i = 1; i <= 8; i++) streak += max(cosmos(q * (1.0 - 0.085 * float(i)), 1.25) - 0.42, 0.0) * (1.0 - float(i) / 9.0);
  // 写真のままでは明るくて平らなので、暗がりを深く、色を濃くする
  float gray = dot(light, vec3(0.3, 0.5, 0.2));
  light = max(mix(vec3(gray), light, 1.9), 0.0);
  light = pow(light, vec3(2.7)) * 0.8 + pow(streak, vec3(1.5)) * 0.04;
  // 芯から離れるほど、暗く、青く沈む。温かい真ん中と冷たい外側の差で、奥行きが出る
  light *= mix(vec3(0.72, 0.6, 0.52), vec3(0.2, 0.3, 0.52), smoothstep(0.1, 0.85, r));

  // 星の爆発の残骸。真ん中から、何重にも押し広がる
  vec3 blown = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float beat = age * 0.36 - float(i) / 3.0;
    if (beat < 0.0) continue;
    float phase = fract(beat), turn = (floor(beat) + float(i)) * 2.4 + 0.35 * phase, wide = 0.05 + 2.3 * pow(phase, 1.25);
    vec2 s = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (p + warp * 0.6) / wide;
    if (max(abs(s.x), abs(s.y)) < 1.0) blown += pow(texture(shell, 0.5 + 0.5 * s).rgb, vec3(1.7)) * mix(vec3(4.2, 2.6, 1.4), vec3(2.0, 1.45, 2.2), phase) * smoothstep(0.0, 0.08, phase) * pow(1.0 - phase, 1.3);
  }
  light = light * (1.0 - 0.45 * min(1.0, dot(blown, vec3(0.5)))) + blown;

  // 芯から噴き上がる炎。外へ走りながら、ちぎれて消える
  float climb = log(r + 0.02) * 1.9 - age * 1.7;
  float gas = fbm(vec2(dir.x * 3.1 + dir.y * 1.3, climb) + dir.yx * 2.2);
  float jet = smoothstep(0.5, 0.95, gas + 0.4 * exp(-r * 4.0)) * exp(-r * mix(1.6, 3.4, cool));
  light += mix(vec3(0.85, 0.16, 0.05), vec3(1.0, 0.7, 0.32), jet) * jet * mix(1.0, 0.5, cool);
  // 芯からまっすぐ伸びる光の筋。向きごとに長さが違い、ゆっくり移り変わる
  float ray = fbm(dir * 7.0 + vec2(age * 0.22, 3.0)) * fbm(dir * 19.0 - vec2(2.0, age * 0.3));
  light += mix(vec3(1.0, 0.75, 0.42), vec3(0.6, 0.72, 1.0), smoothstep(0.1, 0.7, r)) * pow(ray * 2.6, 3.0) * exp(-r * 2.8) * 0.4;
  light *= inside;

  // 衝撃の輪。通りすぎる所で、色がずれる
  for (int i = 0; i < 3; i++) light[i] += exp(-pow((r - front * 0.97 - (float(i) - 1.0) * 0.014) / (0.014 + 0.05 * cool), 2.0)) * (1.0 - cool) * (0.4 + 0.8 * rough) * (1.0 - 0.15 * float(i));

  // 爆発の火の玉。内側ほど熱く、外へふくらみながら、赤く冷えて消える
  float burst = smoothstep(0.0, 0.18, age) * exp(-max(age - 0.14, 0.0) * 2.1);
  float heat = burst * (1.35 - 1.25 * r / max(front, 0.02) + 0.9 * (fbm(p * 3.2 - dir * age * 2.4) - 0.5)) * inside;
  light += max(vec3(heat * 1.5, heat * heat * 1.15, heat * heat * heat * 0.62), 0.0);
  // 冷めるにつれて、里版の表紙の宇宙の色へ移る
  float drift = fbm(q * 1.7 + vec2(4.0, age * 0.1));
  float hue = clamp((drift - 0.5) * 3.4 + 0.46, 0.0, 1.0);
  vec3 cold = hue < 0.5 ? mix(vec3(0.05, 0.62, 0.7), vec3(0.28, 0.24, 0.86), hue * 2.0) : mix(vec3(0.28, 0.24, 0.86), vec3(0.86, 0.2, 0.62), hue * 2.0 - 1.0);
  float level = dot(light, vec3(0.36, 0.42, 0.22));
  // 真ん中まで同じ強さで冷ますと、白い円盤に見える
  light = mix(light, level * cold * 2.1, settled * 0.88) * mix(1.0, 0.72 - 0.5 * exp(-r * r * 60.0), settled);

  // 宇宙の芯。冷めても消えず、白く澄んで、標志の大きさまでふくらんでから、標志を残して引いていく
  float calm = smoothstep(0.0, 0.42, opened), stays = 1.0 - smoothstep(0.34, 0.78, opened);
  vec3 heart = mix(vec3(1.0, 0.9, 0.74), vec3(0.86, 0.93, 1.0), settled), halo = mix(vec3(1.0, 0.5, 0.2), vec3(0.32, 0.5, 0.95), settled);
  vec3 core = (heart * exp(-pow(r / mix(0.045, 0.1, calm), 2.0)) * mix(2.4, 0.7, calm) + halo * exp(-r * mix(11.0, 6.0, calm)) * mix(1.1, 0.6, calm)) * stays;

  // 明るい所をつぶさず、なだらかに頭打ちにする
  if (opened <= 0.0) { color = vec4(1.0 - exp(-(light + core) * 1.25), 1.0); return; }
  // 透ける早さは、ガスの濃さで変える。標志のまわりは、光が標志の形にまとまるまで、少し遅らせる
  float slow = 0.36 * drift + 0.3 * exp(-r * r * 9.0) + 0.3 * min(1.0, dot(light, vec3(0.8)));
  float solid = 1.0 - smoothstep(0.0, 0.34, opened - 0.5 * slow);
  float glow = 1.0 - smoothstep(0.16, 0.6, opened - 0.36 * slow);
  color = vec4((1.0 - exp(-light * 1.25)) * glow + (1.0 - exp(-core * 1.25)), solid);
}`;
