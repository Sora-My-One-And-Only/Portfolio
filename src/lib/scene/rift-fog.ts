/**
 * リーグ・オブ・レジェンドの世界の霧：表紙から読み進むと、外から芯へ閉じ、お礼の章で、真ん中から開く。
 * 広場の上に重ねる絵（rift-eggs.ts）も、同じ霧に隠れる。
 * 返すのは、x が霧の濃さ、y が閉じていく縁・z が開いていく縁からの距離、w が、閉じていく穴の中の明るさ（上を通る文字が読めるよう、だんだん暗くする）
 */
export const RIFT_FOG = `
vec4 fog(vec2 p) {
  float into = smoothstep(0.32, 1.26, chapter), won = smoothstep(4.62, 5.0, chapter), reach = aspect + 0.9;
  float shut = length(p - vec2(0.0, -0.34)) - (1.0 - into) * reach, open = length(p) - won * reach * 1.1;
  float room = smoothstep(-0.42, 0.10, shut) * step(0.0005, into) * (1.0 - smoothstep(0.04, -0.30, open) * step(0.0005, won));
  return vec4(room, shut, open, 1.0 - 0.72 * smoothstep(0.35, 0.95, into) * (1.0 - won));
}`;
