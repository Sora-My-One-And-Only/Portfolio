import backLeaves from '../../assets/scenes/last/cloak0.webp';
import midLeaves from '../../assets/scenes/last/cloak1.webp';
import frontLeaves from '../../assets/scenes/last/cloak2.webp';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 奥・中・手前の葉。透明度には、葉ごとの組（3 つ）と、増える順番が入っている（scripts/scenes/last.py の cloak） */
uniform sampler2D back, mid, front;

/** 葉の層を 1 枚読む。g は組の番号、grown は増えた割合、spent は散って消えた割合。rgb は色、a は葉のある所か */
vec4 leaf(sampler2D art, vec2 q, float g, float grown, float spent) {
  vec2 s = q * 0.5 + 0.5;
  if (s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0) return vec4(0.0);
  // 番号は、となりの葉と混ぜずに読む。縁のなめらかさは、混ぜて読んだほうから取る
  float mark = floor(texelFetch(art, ivec2(s * vec2(textureSize(art, 0))), 0).a * 255.0 + 0.5);
  if (mark < 50.0) return vec4(0.0);
  float set = floor((mark - 50.0) / 68.0), order = (mark - 50.0 - set * 68.0) / 66.0;
  if (g >= 0.0 && set != g) return vec4(0.0);
  vec4 c = texture(art, s);
  float born = smoothstep(0.0, 0.07, grown - order);
  // 散るときは、葉ごとにばらばらに消える。まとめて薄くすると、1 枚の板に見える
  born *= 1.0 - smoothstep(0.0, 0.12, spent - fract(mark * 0.618));
  return vec4(c.rgb * (0.55 + 0.45 * born), smoothstep(0.02, 0.19, c.a) * born);
}

void main() {
  ${PLACE}
  // 葉の絵は 16:9。どんな画面でも、余らせて敷く
  float fit = max(aspect / 1.7778, 1.0);
  vec2 q = vec2(p.x / 1.7778, -p.y) / fit;
  // 縦長の画面では、横は真ん中だけを使うので、順番も、画面の端からに見えるよう早める
  float grown = (time - 0.12) / 1.42 * 1.12 + 0.10 * (1.0 - min(1.0, aspect));
  float wind = arrive > 0.0 ? 1.0 : ease(1.2, 2.4, time);

  vec3 c = over(space(p), emblem(p));
  // 葉の下から、宇宙が暗い緑に沈んでいく
  float reach = 1.0 - max(abs(q.x), abs(q.y)) * 0.85;
  float under = smoothstep(-0.05, 0.22, grown - reach);
  c *= 1.0 - 0.45 * ease(0.1, 1.3, time);
  c = mix(c, vec3(0.012, 0.020, 0.010), under);
  float solid = 1.0 - ease(0.0, 0.42, arrive);

  // 風が抜けて、奥から順に、葉が組ごとに吹き飛ぶ。向こうから、日が差しこむ
  float glow = ease(0.0, 0.30, arrive) * (1.0 - ease(0.45, 0.95, arrive)) * exp(-dot(p - vec2(0.3, 0.1), p - vec2(0.3, 0.1)) * 0.8);
  c = mix(c, vec3(1.0, 0.86, 0.58), glow * 0.55);
  solid = max(solid, glow * 0.5);
  for (int k = 0; k < 9; k++) {
    int layer = k / 3;
    float g = float(k - layer * 3), depth = float(layer);
    vec2 at = q;
    if (arrive > 0.0 || wind > 0.0) {
      float seed = float(k) * 2.4;
      float gone = max(0.0, arrive - 0.035 * float(8 - k)) * (1.0 + 0.35 * depth);
      vec2 way = normalize(vec2(0.75 + 0.5 * sin(seed), 0.55 * cos(seed * 1.7) + 0.15));
      // 待っている間も、葉は風に揺れている
      vec2 sway = vec2(sin(time * 1.7 + seed), 0.6 * cos(time * 1.3 + seed)) * 0.0035 * (1.0 + depth) * wind;
      at -= way * gone * gone * (2.6 + 0.7 * mod(float(k) * 1.7, 2.0)) + sway;
      at = turn(gone * gone * 0.9 * sin(seed + 1.0)) * at / (1.0 + gone * gone * (0.4 + 0.5 * depth));
    }
    float spent = arrive * 1.75 - 0.42;
    vec4 one = layer == 0 ? leaf(back, at, g, grown, spent) : layer == 1 ? leaf(mid, at, g, grown - 0.04, spent) : leaf(front, at, g, grown - 0.10, spent);
    if (one.a <= 0.0) continue;
    // 散る葉は、日に透ける
    vec3 tone = one.rgb * (1.0 + (1.6 - 0.5 * depth) * ease(0.0, 0.4, arrive)) + vec3(0.20, 0.17, 0.05) * glow;
    c = mix(c * solid, tone, one.a);
    solid = mix(solid, 1.0, one.a);
    c /= max(solid, 0.001);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

const LAYERS = { back: backLeaves, mid: midLeaves, front: frontLeaves };

/**
 * The Last of Us：標志のある宇宙が、縁から伸びてくるつたの葉に、1 枚ずつ覆われる。
 * 標志も飲みこまれて、画面が葉で埋まると、風が抜けて葉が散り、日の差しこむ向こうに、夏の通りが見える。
 */
export const LAST: Passage = {
  fragment: FRAGMENT, inside: 1.85, soonest: 2.5, opens: 1.9,
  load(gl) {
    return Object.fromEntries(Object.entries(LAYERS).map(([name, url]) => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      // 透明度には番号が入っているので、色に掛けさせない
      void fetch(url).then(answer => answer.blob()).then(blob => createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(image => {
        if (gl.isContextLost()) return;
        // ほかの絵の結びつきを変えないよう、使っていない口で書きこむ
        gl.activeTexture(gl.TEXTURE15);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
        image.close();
      }).catch(error => console.warn('Leaf picture unavailable', error));
      return [name, texture];
    }));
  },
};
