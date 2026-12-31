import meteor from '../../assets/textures/rebirth/meteor.webp';
import meteorLight from '../../assets/textures/rebirth/meteor-light.webp';
import stones from '../../assets/textures/rebirth/stones.webp';
import stonesLight from '../../assets/textures/rebirth/stones-light.webp';
import { calm, keepDrawing } from '../stage/egg';
import { cutout } from './cutout';
import { ramp } from './runner';
import { whenIdle } from './sprites';

/**
 * お礼の章の空を覆う隕石と、まわりに浮いて漂う、砕けた岩。形は Blender で作り（scripts/scenes/rebirth_meteor.py）、
 * ふだんの色のほかに、割れ目の熱・下からの光・うしろの炎の照り返しを、別々に撮ってある。
 * だから、絵のままでも、熱が息をするように明滅し、受けとめられると、下から緑に照らされる
 */

/** 絵の中の 1（隕石の半径）が、画面ではどれだけか。絵の幅・下の端・上の端は、rebirth_meteor.py の BODY と CLOUD とそろえる */
export const METEOR = `uniform sampler2D meteorColour, meteorLight, stonesColour, stonesLight;
/** 隕石の絵が届いたか。届くまでは、炎の光だけを見せる */
uniform float landed;

/** 分けて撮った明かりを、重ね合わせる。rock の色には、濃さが掛けてある */
vec3 ablaze(vec3 c, vec4 rock, vec3 light, float flow, float under, float haze) {
  float heat = light.r * flow * (1.0 - 0.72 * under);
  vec3 lit = rock.rgb * mix(vec3(0.88, 0.70, 0.64), vec3(0.60, 0.80, 0.70), under)
    + vec3(1.0, 0.27, 0.045) * heat * 1.20 + vec3(0.80, 0.60, 0.24) * heat * heat * heat
    + mix(vec3(1.0, 0.36, 0.10), vec3(0.20, 0.95, 0.58), under) * light.b * 1.25
    + vec3(0.10, 0.62, 0.40) * light.g * (0.28 + 1.05 * grip);
  // 遠くの大きな物に見えるように、縁へ行くほど、赤い空気でかすませる
  lit = mix(lit, vec3(0.44, 0.085, 0.035) * rock.a, haze * (1.0 - 0.6 * under));
  return mix(c, lit + c * (1.0 - rock.a), doom * landed);
}

/** 空を覆う隕石。割れた岩の谷の底から、赤い熱が漏れる */
vec3 meteor(vec3 c, vec2 p) {
  // 受けとめられると、少し押し戻される
  vec2 at = vec2(0.0, 0.88 + 0.045 * grip) + 0.0035 * stir * sin(clock * vec2(47.0, 39.0)), q = p - at;
  float d = length(q), a = atan(q.y, q.x), outside = max(d - 0.84, 0.0);
  float flame = fbm(vec2(a * 4.0 + 0.3 * sin(clock * 0.2), d * 2.2 - clock * 0.22));
  float under = grip * smoothstep(0.30, -0.65, q.y);
  c += doom * (vec3(1.0, 0.30, 0.08) * exp(-outside * (4.2 - 2.6 * flame)) * 0.85 + vec3(1.0, 0.72, 0.36) * exp(-outside * 22.0) * 0.8) * (1.0 - 0.72 * under);
  c += vec3(0.10, 0.78, 0.46) * under * (exp(-outside * (5.0 - 2.4 * flame)) * 0.75 + exp(-outside * 26.0) * 0.55);
  q /= 0.84;
  float flow = (0.55 + 0.75 * fbm(q * 2.4 + vec2(clock * 0.05, clock * 0.08)) + 0.30 * noise(q * 6.0 - clock * vec2(0.10, 0.35))) * (1.0 + 0.30 * stir);
  vec2 m = turn(0.016 * sin(clock * 0.07)) * q;
  m = vec2(m.x / 2.24 + 0.5, (m.y + 1.12) / 1.40);
  c = ablaze(c, texture(meteorColour, m), texture(meteorLight, m).rgb, flow, under, 0.05 + 0.26 * smoothstep(0.55, 1.05, d / 0.84));
  // 砕けた岩は、かたまりごとに、少しずつ違う動きで漂う
  vec2 s = turn(0.045 * sin(clock * 0.05) + 0.010 * sin(clock * 0.31 + a * 5.0)) * q * (1.0 - 0.014 * sin(clock * 0.23 + a * 3.0) + 0.05 * grip);
  s = vec2(s.x / 2.80 + 0.5, (s.y + 1.40) / 1.68);
  return ablaze(c, texture(stonesColour, s), texture(stonesLight, s).rgb, flow, under, 0.16);
}
`;

let since = 0;
/** 隕石の絵が届いてからの、現れぐあい */
export const landed = () => since ? calm ? 1 : ramp((performance.now() - since) / 1000, 0, 1.4) : 0;

/** お礼の章まで見えない絵なので、景色が見えてから、手のあいたときに読む。それまでは、透けた 1 画素を渡しておく */
export function meteorites(gl: WebGL2RenderingContext) {
  since = 0;
  const kept: Record<string, WebGLTexture> = {};
  const urls = { meteorColour: meteor, meteorLight, stonesColour: stones, stonesLight };
  for (const name of Object.keys(urls)) {
    kept[name] = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, kept[name]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  whenIdle(() => {
    void Promise.all(Object.entries(urls).map(([name, url]) => cutout(gl, url, kept[name]))).then(() => { since = performance.now(); keepDrawing(); }, error => console.warn('Meteor pictures unavailable', error));
  });
  return kept;
}
