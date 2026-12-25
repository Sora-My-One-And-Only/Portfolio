import door from '../../assets/scenes/rescue/door.webp';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
uniform sampler2D leaf;
/** 扉 1 枚の、高さに対する幅 */
const float SLIM = 0.4465;

/** 左の扉。場所は画面の点、turned は開いた角度（手前が負、奥が正）。xy は扉の絵の場所、z は奥行きの倍率、w は当たったか */
vec4 hung(vec2 p, float wide, float turned) {
  float far = wide * 1.6, c = cos(turned), s = sin(turned);
  float u = (wide + p.x) / (c - p.x * s / far), k = 1.0 + u * s / far;
  float y = p.y * k;
  float on = step(0.0, u) * step(u, wide) * step(0.05, k);
  return vec4(u / wide, y * SLIM / wide + 0.5, k, on);
}

void main() {
  ${PLACE}
  float wide = max(aspect, 0.92) + 0.004;
  // 1. 両わきの、手前から、重い扉が閉まる。閉まりきる瞬間に、画面が小さく揺れる
  float shut = clamp((time - 0.35) / 1.15, 0.0, 1.0);
  float turned = -1.5708 * (1.0 - shut * shut * (2.2 - 1.2 * shut));
  float hit = max(0.0, time - 1.5);
  vec2 jolt = vec2(0.006, 0.014) * sin(hit * vec2(46.0, 61.0)) * exp(-hit * 9.0) * step(1.5, time);
  // 2. 向こうから、扉が 2 度がたつく
  for (float i = 0.0; i < 2.0; i++) {
    float knock = time - 2.0 - i * 0.42;
    if (knock > 0.0) turned += 0.020 * exp(-knock * 11.0) * abs(sin(knock * 34.0));
  }
  // 3. 蹴り開ける。勢いよく開いて、少し跳ね返り、そのまま間を通りぬける
  float kick = 0.0, through = 0.0;
  if (arrive > 0.0) {
    kick = 1.0 - pow(1.0 - min(1.0, arrive * 2.3), 3.0);
    turned = 1.72 * kick - 0.13 * sin(min(1.0, max(0.0, arrive - 0.38) * 3.6) * 3.14159);
    through = ease(0.16, 1.0, arrive);
    jolt = vec2(0.008, 0.012) * sin(arrive * vec2(70.0, 92.0)) * exp(-arrive * 13.0);
  }
  vec2 q = (p + jolt) / (1.0 + 2.6 * through * through);

  vec4 left = hung(q, wide, turned), right = hung(vec2(-q.x, q.y), wide, turned * (1.0 - 0.10 * kick));
  vec4 at = left.w > 0.5 && (right.w < 0.5 || left.z < right.z) ? left : right;
  float closed = 1.0 - ease(0.0, 0.35, abs(turned));

  // 懐中電灯：標志のまわりから、取っ手へ降りてくる
  vec2 aim = mix(hub.xy, vec2(0.05 * sin(time * 1.7), -0.06 + 0.05 * sin(time * 1.1)), ease(1.1, 2.0, time));
  float r = length(p - aim) / 0.92;
  float beam = 0.75 * smoothstep(1.1, 0.25, r) + 0.42 * exp(-r * r * 6.0) + 0.07 * smoothstep(0.10, 0.0, abs(r - 0.86));

  vec3 back = over(space(p), emblem(p));
  // 閉まるにつれて、宇宙は懐中電灯の輪の中だけに残る
  back *= mix(1.0, min(1.0, 0.12 + beam), ease(0.2, 1.1, time));
  vec3 c = back;
  float solid = 1.0;
  if (arrive > 0.0) {
    // 開いた向こうは、はじめは暗く、すぐに見えてくる。蹴った所から、ほこりが舞う
    float dark = 0.94 * (1.0 - ease(0.05, 0.62, arrive));
    float puff = fbm(p * 1.3 + vec2(0.0, -arrive * 1.1)) * 0.7 + fbm(p * 3.1 - vec2(arrive, arrive * 0.6)) * 0.3;
    float dust = smoothstep(0.30, 0.80, puff) * 0.42 * exp(-dot(p, p) * 0.9) * ease(0.02, 0.16, arrive) * (1.0 - ease(0.25, 0.85, arrive));
    solid = 1.0 - (1.0 - dark) * (1.0 - dust);
    c = mix(vec3(0.010, 0.010, 0.012), vec3(0.42, 0.36, 0.29), dust / max(solid, 0.001));
  }
  if (at.w > 0.5 && at.y > 0.0 && at.y < 1.0) {
    vec4 wood = texture(leaf, vec2(at.x, 1.0 - at.y));
    // 動いている間は、光に対する向きで暗くなる
    float lit = (0.10 + 1.25 * beam) * mix(0.42, 1.0, abs(cos(turned))) + 0.55 * kick * at.x;
    vec3 face = wood.rgb * lit * vec3(1.05, 1.0, 0.92);
    // 合わせ目の、細いすき間と、向こうの明かり
    float gap = (1.0 - at.x) * wide;
    face *= 1.0 - 0.75 * exp(-gap * 30.0);
    face += vec3(1.0, 0.62, 0.26) * closed * ease(1.5, 1.9, time) * exp(-gap * 150.0) * (0.7 + 0.2 * sin(p.y * 9.0));
    float gone = 1.0 - ease(0.72, 0.98, arrive);
    c = mix(c * solid, face, wood.a * gone);
    solid = mix(solid, 1.0, wood.a * gone);
    c /= max(solid, 0.001);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/**
 * バイオハザード RE:4：標志のある宇宙が、両わきから閉まる古い木の扉に閉ざされ、懐中電灯の明かりだけになる。
 * 向こうから 2 度がたついたあと、扉が蹴り開けられ、その間を通って、ページへ入る。
 */
export const RESCUE: Passage = {
  fragment: FRAGMENT, inside: 1.75, soonest: 2.9, opens: 1.6,
  load(gl) {
    const leaf = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, leaf);
    // 絵が届くまでは、暗い板にしておく
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([48, 36, 27, 255]));
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    void fetch(door).then(answer => answer.blob()).then(createImageBitmap).then(image => {
      if (gl.isContextLost()) return;
      // ほかの絵の結びつきを変えないよう、使っていない口で書きこむ
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, leaf);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }).catch(error => console.warn('Door picture unavailable', error));
    return { leaf };
  },
};
